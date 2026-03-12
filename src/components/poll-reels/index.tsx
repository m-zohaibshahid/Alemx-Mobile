import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { View, Text, Image, TouchableOpacity, ActivityIndicator } from 'react-native';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import ActionSheet from 'components/bottom-sheets/action-sheet';
import PointsIcon from 'assets/svgs/points.svg';

type DropDownReelsType = {
  title: string;
  svg?: React.ReactElement;
  onPress: () => void;
  customColor?: string;
};

import CheckIcon from 'assets/svgs/check-red.svg';
import useRefetchFeedReels, {
  fetchPollById,
  usePollVote
} from 'services/reels/get-feed-reels';
import ReelsDropDown from 'components/reels-dropdown';
import ShareIcon from 'assets/svgs/share-reels.svg';
import ClipIcon from 'assets/svgs/clip-reels.svg';
import ReportIcon from 'assets/svgs/report-reels.svg';
import { showSuccessToast, showWarningToast } from 'lib/utils/toast';

interface PollAnswer {
  id: number;
  answer: string;
}

interface Poll {
  id: number;
  question: string;
  answers: PollAnswer[];
  anonymous: boolean;
  multiple_choice: boolean;
  vote_change: boolean;
  end_time: string | null;
  is_answered: boolean;
  total_answers: number;
  answers_percents: Record<string, number> | null;
  user_answers: { id: number; answer: string }[] | null;
  status: string;
}

interface PollReelsProps {
  sheetRef: React.RefObject<BottomSheetModal> | null;
  activeItem: any;
  dataPoll?: any;
  setDataPoll?: (data: any) => void;
  onPollUpdate?: (updatedPoll: any) => void;
  onDismiss?: () => void;
  isMyReels?: boolean;
}

/** Extract poll object from API response (handles { data: poll }, { data: { poll } }, or poll at top level) */
function extractPollPayload(r: any): Poll | null {
  if (!r || typeof r !== 'object') return null;
  if (Array.isArray(r?.answers) && r?.question != null) return r as Poll;
  if (r?.data && typeof r.data === 'object' && Array.isArray(r.data?.answers)) return r.data as Poll;
  if (r?.data?.poll && Array.isArray(r.data.poll?.answers)) return r.data.poll as Poll;
  if (r?.poll && Array.isArray(r.poll?.answers)) return r.poll as Poll;
  return null;
}

function PollReels({
  sheetRef,
  activeItem,
  dataPoll: initialDataPoll,
  isMyReels = false,
  setDataPoll: _setDataPoll,
  onPollUpdate,
  onDismiss
}: PollReelsProps) {
  const [isOpenMenu, setIsOpenMenu] = useState(false);
  const [dataPoll, setDataPoll] = useState<Poll | null>(initialDataPoll || null);
  const [localSelectedId, setLocalSelectedId] = useState<number | null>(null);
  const [serverTotalAnswers, setServerTotalAnswers] = useState<number | null>(null);

  // Keep internal poll state in sync with parent (e.g. My Reels passes poll via props)
  useEffect(() => {
    if (initialDataPoll) {
      setDataPoll(initialDataPoll);
    } else if (activeItem?.poll) {
      setDataPoll(activeItem.poll);
    }
  }, [initialDataPoll, activeItem?.poll]);

  // When opening from My Reels (or when poll looks incomplete), fetch full poll so we have total_answers, user_answers, answers_percents
  useEffect(() => {
    const current = initialDataPoll || activeItem?.poll;
    const pollId = current?.id;
    if (!pollId || typeof pollId !== 'number') return;
    const needsRefresh =
      isMyReels ||
      (current?.is_answered && (!current?.user_answers?.length || (current?.total_answers ?? 0) === 0));
    if (!needsRefresh) return;

    let cancelled = false;
    fetchPollById(pollId)
      .then((res) => {
        if (cancelled) return;
        const extracted = extractPollPayload(res);
        if (extracted) {
          setDataPoll(extracted);
          const ta = extracted.total_answers;
          if (ta != null && !Number.isNaN(Number(ta)) && Number(ta) >= 0) {
            setServerTotalAnswers(Number(ta));
          }
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [initialDataPoll?.id, activeItem?.poll?.id, isMyReels]);

  // Use dataPoll if available, otherwise fallback to activeItem.poll
  const poll = useMemo(
    () => dataPoll || activeItem?.poll,
    [dataPoll, activeItem]
  );

  const sortTypes: DropDownReelsType[] = [
    {
      title: 'Share',
      svg: <ShareIcon width={20} height={20} />,
      onPress: () => {
        setIsOpenMenu(false);
      }
    },
    {
      title: 'Copy link',
      svg: <ClipIcon width={20} height={20} />,
      onPress: () => {
        setIsOpenMenu(false);
      }
    },
    {
      title: 'Report',
      svg: <ReportIcon width={20} height={20} color='#ff8000' />,
      customColor: 'text-[#ff8000]',
      onPress: () => {
        setIsOpenMenu(false);
      }
    }
  ];

  const { refetch } = useRefetchFeedReels();
  const pollVoteMutation = usePollVote();

  const pollAnswers = useMemo(() => {
    if (!poll || !Array.isArray(poll.answers)) return [];
    return poll.answers;
  }, [poll]);

  const pollUsers = (() => {
    try {
      if (!poll) return [];

      if (dataPoll?.answers && Object.keys(dataPoll.answers).length > 0) {
        const users = Object.values(dataPoll.answers).flat();
        return users;
      }

      if (poll.user_answers && poll.user_answers.length > 0) {
        const mockUsers = poll.user_answers.map(
          (answer: any, index: number) => ({
            id: index + 1,
            profile_photo:
              'https://via.placeholder.com/32x32/666666/FFFFFF?text=U'
          })
        );
        return mockUsers;
      }

      return [];
    } catch (error) {
      return [];
    }
  })();

  const handleVote = async (pollId: number, answerId: number) => {
    console.log('handleVote: Clicked pollId:', pollId, 'answerId:', answerId);
    if (!poll) return;
    // If already answered and no vote change allowed, don't proceed
    if (poll.is_answered && !poll.vote_change) {
      showWarningToast('You have already voted');
      return;
    }

    try {
      // Immediate visual feedback
      setLocalSelectedId(answerId);

      const updatedPollFromServer = await pollVoteMutation.mutateAsync({
        pollId,
        answerId
      });

      console.log('handleVote: Mutation success. Updated poll:', updatedPollFromServer);

      const updatedPoll = extractPollPayload(updatedPollFromServer) || updatedPollFromServer;
      onPollUpdate?.(updatedPoll);

      showSuccessToast('Vote submitted successfully');

      setDataPoll(updatedPoll);
      const ta = updatedPoll?.total_answers;
      if (ta != null && !Number.isNaN(Number(ta)) && Number(ta) >= 0) {
        setServerTotalAnswers(Number(ta));
      }
      refetch();
    } catch (error: any) {
      console.log('Error poll:', error);
      setLocalSelectedId(null); // Revert feedback on error

      // If server says already answered, sync the UI
      if (error?.message?.includes('UserAlreadyAnswered')) {
        showWarningToast('You have already voted');
        try {
          const refreshed = await fetchPollById(pollId);
          const extracted = extractPollPayload(refreshed);
          if (extracted) {
            setDataPoll(extracted);
            onPollUpdate?.(extracted);
          }
        } catch (e) {
          console.log('Error refreshing poll after UserAlreadyAnswered:', e);
        }
      } else {
        showWarningToast(error?.message || 'Failed to submit vote');
      }
    } finally {
      setTimeout(() => {
        sheetRef?.current?.dismiss();
      }, 2000);
    }
  };

  const getVotePercentage = (answerId: number) => {
    try {
      if (!poll) return 0;
      if (
        typeof poll.answers_percents === 'object' &&
        poll.answers_percents !== null
      ) {
        const percents = poll.answers_percents as Record<string, number>;
        const pct = percents[String(answerId)] ?? percents[answerId as any];
        if (typeof pct === 'number' && !Number.isNaN(pct)) return pct;
      }

      if (poll.user_answers && poll.user_answers.length > 0 && (poll.total_answers ?? 0) > 0) {
        const totalVotes = poll.total_answers || poll.user_answers.length;
        const answerVotes = poll.user_answers.filter(
          (answer: any) => answer.id === answerId
        ).length;
        return totalVotes > 0 ? (answerVotes / totalVotes) * 100 : 0;
      }

      return 0;
    } catch (error) {
      console.log('Error in getVotePercentage:', error);
      return 0;
    }
  };

  const getVoteCount = (answerId: number) => {
    try {
      if (!poll) return 0;
      const percentage = getVotePercentage(answerId);
      const totalVotes = poll.total_answers || 0;
      return Math.round((percentage / 100) * totalVotes);
    } catch (error) {
      console.log('Error in getVoteCount:', error);
      return 0;
    }
  };

  const isAnswerSelected = (answerId: number) => {
    if (!poll?.user_answers?.length) return false;
    const id = Number(answerId);
    return poll.user_answers.some(
      (answer: any) => Number(answer.id) === id
    );
  };

  // Total answered: prefer server value, then poll.total_answers, then user_answers length
  const totalVotes = useMemo(() => {
    if (serverTotalAnswers != null && serverTotalAnswers >= 0) return serverTotalAnswers;
    const n = poll?.total_answers;
    if (n != null && !Number.isNaN(Number(n))) {
      const v = Number(n);
      if (v >= 0) return v;
    }
    if (Array.isArray(poll?.user_answers) && poll.user_answers.length > 0) {
      return poll.user_answers.length;
    }
    return 0;
  }, [serverTotalAnswers, poll?.total_answers, poll?.user_answers]);
  return (
    <ActionSheet
      ref={sheetRef}
      height={600}
      bg='rgba(19, 20, 32, 1)'
      btnClose
      onSheetClose={onDismiss}
      title='Poll'>
      {!poll || pollAnswers.length === 0 ? (
        <View className='p-10 items-center justify-center'>
          <ActivityIndicator color='#FF0000' size='large' />
          <Text className='text-white mt-4 font-inter text-center'>Loading poll data...</Text>
        </View>
      ) : (
        <View className='mt-3'>
          <View className='p-4 rounded-3xl bg-slate-900'>
            <View className='flex-row items-center justify-end mb-4 w-full'>
              <TouchableOpacity
                activeOpacity={0.7}
                className='p-2'
                onPress={() => setIsOpenMenu(prev => !prev)}>
                <PointsIcon width={20} height={20} />
              </TouchableOpacity>
            </View>

            <Text className='font-inter font-semibold text-[18px] text-lm-primary mb-6 text-center leading-6'>
              {poll.question}
            </Text>

            <View className='gap-4'>
              {pollAnswers.map((answer: PollAnswer) => {
                const percentage = getVotePercentage(answer.id);
                const isSelected = isAnswerSelected(answer.id);
                const isHighlighted = isSelected || answer.id === localSelectedId;
                const isDisabled = poll.is_answered && !poll.vote_change;
                const showUserAnswerBorder = poll.is_answered && isSelected;

                return (
                  <TouchableOpacity
                    key={answer.id}
                    disabled={isDisabled}
                    activeOpacity={isDisabled ? 1 : 0.1}
                    className={`relative overflow-hidden rounded-2xl border bg-dm-primary ${
                      showUserAnswerBorder ? 'border-2 border-red-500' : isHighlighted ? 'border-red-8' : 'border-gray-2'
                    }`}
                    onPress={() => handleVote(poll.id, answer.id)}>
                    {poll.is_answered && (
                      <View
                        className='absolute left-0 top-0 bottom-0 bg-red-8 opacity-20 z-[-1]'
                        style={{ width: `${percentage}%` }}
                      />
                    )}

                    <View className='flex-row items-center justify-between p-4 min-h-[56px]'>
                      <Text
                        className={`font-inter font-medium text-[16px] flex-1 mr-4 ${
                          isHighlighted ? 'text-lm-primary' : 'text-gray-22'
                        }`}>
                        {answer.answer}
                      </Text>
                      {poll.is_answered && (
                        <Text className='font-inter text-[14px] text-gray-22'>
                          {percentage.toFixed(0)}%
                        </Text>
                      )}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View className='mt-6 pt-4 border-t border-gray-2'>
              <View className='flex-row items-center justify-center'>
                {pollUsers.length > 0 ? (
                  <>
                    <View
                      className={`flex-row -space-x-2 ${
                        pollUsers.length === 2 ? 'mr-4' : 'mr-6'
                      } relative`}>
                      {pollUsers.slice(0, 3).map((user: any, index: number) => (
                        <Image
                          key={`user-${user.id || index}`}
                          source={{ uri: user.profile_photo }}
                          className={`w-[16px] h-[16px] rounded-full border-2 border-dm-primary ${
                            index === 1 && 'z-2 absolute left-[10px]'
                          }
                          ${index === 2 && 'z-2 absolute left-[20px]'}
                          `}
                        />
                      ))}
                    </View>
                    <Text className='font-inter font-normal text-[14px] text-gray-22'>
                      {totalVotes} {totalVotes === 1 ? 'person' : 'people'} voted
                    </Text>
                  </>
                ) : (
                  <Text className='font-inter font-normal text-[14px] text-gray-22'>
                    {totalVotes} {totalVotes === 1 ? 'person' : 'people'} voted
                  </Text>
                )}
              </View>
            </View>
          </View>
        </View>
      )}
      {isOpenMenu && (
        <View className='absolute w-[264px] top-[120px] right-[46px]'>
          <ReelsDropDown data={sortTypes} blurType='light' />
        </View>
      )}
    </ActionSheet>
  );
}

export default PollReels;
