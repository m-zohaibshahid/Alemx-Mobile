import React, { useMemo, useState, memo, useRef, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import Clipboard from '@react-native-clipboard/clipboard';

import { showErrorToast, showSuccessToast } from 'lib/utils/toast';
import usePollVote from 'services/posts/poll-vote';
import usePollVoteStatus from 'services/posts/get-poll-vote-status';
import { PollData, PollOption } from 'types/services/posts';
import { useFetchShareLinkMutation, useReportPostMutation } from 'services/posts/mutations';
import PopoverMenuModal, { PopoverMenuItem } from 'components/popover-menu-modal';
import SharePostActionSheet from 'components/share-post-action-sheet';
import ReportActionSheet from 'components/report-action-sheet';
import { AppToastContext } from 'wallet/common/components/AppToast/context';

// import Checkbox from 'components/Checkbox'; 
import SuccessIcon from 'assets/svgs/success-reels.svg';
import Checkbox from 'components/checkbox';
import PointsIcon from 'assets/svgs/points.svg';
import CopyIcon from 'assets/svgs/copyLinkIcon.svg';
import ShareIcon from 'assets/svgs/share.svg';
import FlagIcon from 'assets/svgs/ReportIcon.svg';

interface PollCardProps {
  poll: PollData;
  postId: string;
  onVoteSuccess?: () => void;
  disabled?: boolean;
}

const PollCard: React.FC<PollCardProps> = ({ poll, postId, onVoteSuccess, disabled = false }) => {
  const [selectedOptions, setSelectedOptions] = useState<number[]>([]);
  const [votingOptionId, setVotingOptionId] = useState<number | null>(null);
  const [isPopoverVisible, setIsPopoverVisible] = useState(false);
  const [isOpenShare, setIsOpenShare] = useState(false);
  const [shareLink, setShareLink] = useState<string>('');
  const { mutateAsync: votePoll, isPending: isLoading } = usePollVote();
  
  // Refs for bottom sheets
  const shareRef = useRef<BottomSheetModal>(null);
  const reportRef = useRef<BottomSheetModal>(null);
  
  // Toast context
  const { show } = React.useContext(AppToastContext);
  
  // Mutations
  const fetchShareLinkMutation = useFetchShareLinkMutation();
  const reportPostMutation = useReportPostMutation();
  
  // Check if user has already voted
  const { data: voteStatus } = usePollVoteStatus(poll.id);
  const hasVoted = voteStatus?.has_voted || false;

  const totalVotes = useMemo(() => poll.total_votes || poll.options.reduce((a, o) => a + (o.vote_count || 0), 0), [poll]);
  const isVotingMode = poll.multiple_choice && (hasVoted ? poll.vote_change : true);

  // Menu handlers
  const handlePopoverMenuPress = useCallback(() => {
    if (disabled) return;
    setIsPopoverVisible(true);
  }, [disabled]);

  const handlePopoverMenuClose = useCallback(() => {
    setIsPopoverVisible(false);
  }, []);

  const handleFetchShareLink = useCallback(async () => {
    try {
      const res = await fetchShareLinkMutation.mutateAsync(postId);
      if (res) {
        setShareLink(res.data.url);
      }
    } catch (e) {
      console.log('Error fetch share link: ' + e);
    }
  }, [postId, fetchShareLinkMutation]);

  const handleOpenShareSheet = useCallback(() => {
    setIsOpenShare(true);
    shareRef.current?.present();
    handleFetchShareLink();
    handlePopoverMenuClose();
  }, [handleFetchShareLink, handlePopoverMenuClose]);

  const handleCopyLink = useCallback(async () => {
    try {
      const res = await fetchShareLinkMutation.mutateAsync(postId);
      if (res?.data?.url) {
        Clipboard.setString(res.data.url);
        show({
          message: 'Link copied to clipboard',
          type: 'success',
          autoHide: true,
          position: 'center',
          textWeight: 'bold',
          textColor: 'white'
        });
      } else {
        show({
          message: 'Failed to generate link',
          type: 'error',
          autoHide: true,
          position: 'center',
          textWeight: 'bold',
          textColor: 'white'
        });
      }
      handlePopoverMenuClose();
    } catch (e) {
      console.log('Error copying link:', e);
      show({
        message: 'Failed to copy link',
        type: 'error',
        autoHide: true,
        position: 'center',
        textWeight: 'bold',
        textColor: 'white'
      });
      handlePopoverMenuClose();
    }
  }, [postId, fetchShareLinkMutation, show, handlePopoverMenuClose]);

  const handleOpenReportSheet = useCallback(() => {
    reportRef.current?.present();
    handlePopoverMenuClose();
  }, [handlePopoverMenuClose]);

  const handleCloseReportSheet = useCallback(() => {
    reportRef.current?.dismiss();
  }, []);

  const handleSendReport = useCallback((reason: string) => {
    if (reason && postId) {
      const data = {
        content_type: 'POST' as const,
        content_id: Number(postId),
        report: reason
      };

      reportPostMutation.mutate(data, {
        onSuccess: () => {
          handleCloseReportSheet();
          show({
            message: 'Report submitted successfully',
            type: 'success',
            autoHide: true,
            position: 'center',
            textWeight: 'bold',
            textColor: 'white'
          });
        }
      });
    }
  }, [postId, reportPostMutation, handleCloseReportSheet, show]);

  // Popover menu items
  const popoverMenuItems: PopoverMenuItem[] = useMemo(() => [
    {
      icon: <ShareIcon width={20} height={20} color='rgba(255, 255, 255, 1)' />,
      text: 'Share',
      textColor: '#FFFFFF',
      onPress: handleOpenShareSheet
    },
    {
      icon: <CopyIcon color='rgba(255, 255, 255, 1)' />,
      text: 'Copy link',
      textColor: '#FFFFFF',
      onPress: handleCopyLink
    },
    {
      icon: <FlagIcon color='#FF8000' />,
      text: 'Report',
      textColor: '#FF8000',
      onPress: handleOpenReportSheet
    }
  ], [handleOpenShareSheet, handleCopyLink, handleOpenReportSheet]);

  // New function to handle voting for multiple choice polls
  const handleMultipleChoiceVote = async () => {
    if (disabled) return;
    if (selectedOptions.length === 0) {
      showErrorToast('Please select at least one option');
      return;
    }

    // Prevent multiple clicks while voting
    if (isLoading) return;

    setVotingOptionId(selectedOptions[0] ?? null); // Use first selected option for loading state

    try {
      const result = await votePoll({
        poll_id: poll.id,
        post_id: postId,
        option_ids: selectedOptions
      });
      
      showSuccessToast('Vote submitted successfully');
      onVoteSuccess?.();
    } catch (error: any) {
      // ... (keep your existing error handling code)
    } finally {
      setVotingOptionId(null);
    }
  };

  const handleOptionSelect = async (optionId: number) => {
    if (disabled) return;
    // Check if user has already voted and vote change is not allowed
    if (hasVoted && !poll.vote_change) {
      showErrorToast('You have already given the vote');
      return;
    }

    // Prevent multiple clicks while voting
    if (isLoading) return;

    let newSelectedOptions: number[];

    if (poll.multiple_choice) {
      // For multiple choice, toggle the option and don't vote immediately
      newSelectedOptions = selectedOptions.includes(optionId)
        ? selectedOptions.filter(id => id !== optionId)
        : [...selectedOptions, optionId];
      setSelectedOptions(newSelectedOptions);
      
      // Don't make API call yet for multiple choice
      return;
    } else {
      // For single choice, select and vote immediately
      newSelectedOptions = [optionId];
    }

    // Update UI immediately
    const previousOptions = selectedOptions;
    setSelectedOptions(newSelectedOptions);
    setVotingOptionId(optionId);



    // Vote immediately with the new selection
    try {
      const result = await votePoll({
        poll_id: poll.id,
        post_id: postId,
        option_ids: newSelectedOptions
      });
      
      showSuccessToast('Vote submitted successfully');
      onVoteSuccess?.();
    } catch (error: any) {
      // Revert selection on error
      setSelectedOptions(previousOptions);
      
      // Check error message to detect if user has already voted
      const errorMessage = error?.response?.data?.message || 
                          error?.response?.data?.error || 
                          error?.message || 
                          '';
      
      const lowerErrorMessage = errorMessage.toLowerCase();
      const statusCode = error?.response?.status;
      
      // Check if error indicates user has already voted
      const hasAlreadyVotedError = 
        lowerErrorMessage.includes('already voted') ||
        lowerErrorMessage.includes('already given') ||
        lowerErrorMessage.includes('has voted') ||
        lowerErrorMessage.includes('vote already') ||
        lowerErrorMessage.includes('cannot vote') ||
        (statusCode === 400 && lowerErrorMessage.length > 0) ||
        statusCode === 403;
      
      // Show appropriate error message
      if (hasAlreadyVotedError && !poll.vote_change) {
        showErrorToast('You have already given the vote');
      } else if (hasAlreadyVotedError && poll.vote_change) {
        showErrorToast('Failed to change vote. Please try again.');
      } else {
        // Show the actual error message from the API, or fallback message
        const displayMessage = errorMessage || 'Failed to submit vote. Please try again.';
        showErrorToast(displayMessage);
      }
    } finally {
      setVotingOptionId(null);
    }
  };

  const getOptionStyle = (option: PollOption) => {
    const isSelected = selectedOptions.includes(option.id);
    const hasVotes = totalVotes > 0;
    const percentage = hasVotes ? option.percentage : 0;
    const isVoting = votingOptionId === option.id && isLoading;

    return {
      container: {
        backgroundColor: '#23263A',
        borderWidth: isSelected ? 1 : 0,
        borderColor: '#404151',
        marginBottom: 8,
        opacity: isVoting ? 0.7 : 1
      },
      progress: {
        width: `${Math.min(Math.max(percentage, 0), 100)}%`,
        backgroundColor: '#3A3F5E'
      }
    };
  };

  return (
    <View className="p-3 bg-[#373952] border border-[#2E3146] rounded-2xl my-1">
      {/* Header with question and menu icon */}
      <View className="flex-row items-center justify-between mb-1">
        <View className="flex-1 items-center justify-center" />
  
        <TouchableOpacity
          onPress={handlePopoverMenuPress}
          className="px-2 py-1"
          disabled={disabled}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <PointsIcon color='rgba(205, 208, 219, 0.5)' />
        </TouchableOpacity>
      </View>
      <View className='flex-1 justify-center items-center'>
      <Text className="text-white text-xl font-semibold text-center flex-1">
          {poll.question}
        </Text>
      </View>

      <View className='mt-3'>
        {poll.options.map(option => {
          const styles = getOptionStyle(option);
          const showPercentage = hasVoted || totalVotes > 0;
          const isVoting = votingOptionId === option.id && isLoading;
          const isSelected = selectedOptions.includes(option.id);
            if (isVotingMode) {
            return (
              <TouchableOpacity
                key={option.id}
                onPress={() => handleOptionSelect(option.id)}
                disabled={isLoading || disabled}
                className="flex-row justify-between items-center rounded-2xl px-4 h-[48px] bg-[#23263A] border border-transparent mb-2"
              >
                <Text className="text-white text-base ml-2" numberOfLines={1}>
                  {option.option_text}
                </Text>
                  <Checkbox 
                  checked={isSelected}
                  borderColor={'#FFFFFF'}
                  checkColor={'#FFFFFF'}
                  onPress={() => handleOptionSelect(option.id)}
                  disabled={disabled}
                />
              </TouchableOpacity>
            );
          }
          return (
            <TouchableOpacity
              key={option.id}
              onPress={() => handleOptionSelect(option.id)}
              disabled={(hasVoted && !poll.vote_change) || isLoading || disabled}
              className="relative overflow-hidden"
            >
              <View
                style={[styles.container]}
                className="rounded-2xl px-4 h-[40px] relative overflow-hidden justify-center"
              >
                <View
                  style={[styles.progress as any]}
                  className="absolute top-0 left-0 h-full opacity-20"
                />
                <View className="flex-row items-center justify-between h-full z-10">
                  <View className="flex-row items-center flex-1 pr-3">
                    {isVoting ? (
                      <View className="mr-2">
                        <ActivityIndicator size="small" color="white" />
                      </View>
                    ) : selectedOptions.includes(option.id) && hasVoted ? (
                      <View className="mr-2">
                        <SuccessIcon width={18} height={18} />
                      </View>
                    ) : null}
                    <Text className="text-white text-base" numberOfLines={1}>
                      {option.option_text}
                    </Text>
                  </View>
                  {showPercentage && (
                    <View className="flex-row items-center">
                      <Text className="text-gray-300 text-sm mr-3">
                        {option.vote_count}
                      </Text>
                      <Text className="text-gray-300 text-sm">
                        {Math.round(option.percentage)}%
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
{/* Vote Button for Multiple Choice */}
      {isVotingMode && (
        <TouchableOpacity
          onPress={handleMultipleChoiceVote}
          disabled={isLoading || selectedOptions.length === 0 || disabled}
          className="mt-4 bg-[#3A3F5E] rounded-2xl h-[40px] items-center justify-center"
        >
          {isLoading ? (
            <ActivityIndicator size="small" color="white" />
          ) : (
            <Text className="text-white text-base font-semibold">Vote</Text>
          )}
        </TouchableOpacity>
      )}

      {/* Total Vote Count - Displayed below options */}
      <View className="mt-4 mb-2 flex-row justify-between items-center">
        <Text className="text-gray-300 text-sm font-medium">
          {totalVotes.toLocaleString()} {totalVotes === 1 ? 'vote' : 'people voted'}
        </Text>
        {poll?.end_time && (
          <Text className="text-gray-400 text-sm">
            Ends {new Date(poll.end_time).toLocaleDateString()}
          </Text>
        )}
      </View>

      {/* Poll Settings */}
      <View className="mt-2 flex-row flex-wrap">
        {poll?.multiple_choice && (
          <Text className="text-gray-400 text-sm mr-4">
            Multiple choice allowed
          </Text>
        )}
        {poll?.vote_change && (
          <Text className="text-gray-400 text-sm mr-4">
            Vote change allowed
          </Text>
        )}
        {poll.anonymous && (
          <Text className="text-gray-400 text-sm">
            Anonymous voting
          </Text>
        )}
      </View>

      {/* Popover Menu Modal */}
      <PopoverMenuModal
        visible={isPopoverVisible}
        onClose={handlePopoverMenuClose}
        items={popoverMenuItems}
        minWidth={180}
        anchor={{ top: 180, right: 40 }}
        backgroundColor="#2F3142E5"
      />

      {/* Share Action Sheet */}
      <SharePostActionSheet
        sheetRef={shareRef as any}
        id={Number(postId)}
        isOpen={isOpenShare}
        isFeed={false}
        photoLink=""
        toggleFeedRepost={() => {}}
        shareId={postId}
        refetch={() => {}}
        customLink={shareLink}
      />

      {/* Report Action Sheet */}
      <ReportActionSheet
        sheetRef={reportRef as any}
        handleSendReport={handleSendReport}
      />
    </View>
  );
};

export default memo(PollCard);