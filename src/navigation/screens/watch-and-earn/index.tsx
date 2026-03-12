import React, {
  useState,
  useEffect,
  useCallback,
} from 'react';
import {
  View,
  ScrollView,
  BackHandler,
  TouchableOpacity,
} from 'react-native';
import {
  CommonActions,
  useFocusEffect,
} from '@react-navigation/native';
import { MotiView } from 'moti';
import FastImage from 'react-native-fast-image';
import { PieChart } from 'react-native-gifted-charts';
import { SafeAreaView } from 'react-native-safe-area-context';
// import { CFR } from '@yeomessaging/yeo-react-native-cfr-sdk/src';

import {
  // ALEMX_REWARD_LABEL,
  ALEMX_POINT_SYMBOL,
} from 'lib/constants/alemx-symbol';
import { COLORS } from 'lib/colors';
import Button from 'components/button';
import Avatar from 'components/avatar';
import AnswerResult, { AnswerResultType } from './answer-result';
import IconButton from 'components/icon-button';
import { showErrorToast } from 'lib/utils/toast';
import Caption from 'components/typography/caption';
import BaseSkeleton from 'components/base-skeleton';
import LoadingModal from 'components/modals/loading';
import StyledFastImage from 'components/styled/fast-image';
// import useSendPoints from 'services/wallet/use-send-points';
import TextPrimary from 'components/typography/text-primary';
import useWalletBalance from 'services/wallet/use-wallet-balance';
import useSendAnswer from 'services/watch-and-learn/use-send-answer';
import useTodayQuestions from 'services/watch-and-learn/use-today-questions';
import type { RootStackScreenProps } from 'types/navigation';
// import FaceIDIcon from 'assets/svgs/face-id.svg';
import CloseIcon from 'assets/svgs/close.svg';
import ErrorBigIcon from 'assets/svgs/error-big.svg';
import ArrowIcon from 'assets/svgs/backArrowIcon.svg';
import CheckIcon from 'assets/svgs/check-small.svg';


const RED = '#D32121';
const RED_DISABLED = '#150303';
const GREEN = '#0D1503';
const GREEN_DISABLED = '#7ED321';
const EMERALD = '#34d399'
 

function WatchAndEarnScreen({ navigation }: RootStackScreenProps<'WatchAndEarn'>) {
  const { data: wlData, isLoading, isError } = useTodayQuestions();
  const { mutate: sendAnswer, isPending } = useSendAnswer();

  // const { mutate: sendPoints } = useSendPoints();
  const { refetch: refetchBalance } = useWalletBalance({
    asset_symbol: ALEMX_POINT_SYMBOL,
  });

  // const [imagePress, setImagePress] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  // const [tokenGenerated, setTokenGenerated] = useState(false);

  // const [faceDetected, setFaceDetected] = useState(false);
  // const [faceIsMatching, setFaceIsMatching] = useState(false);

  const [attempt, setAttempt] = useState(1)
  const [answerResult, setAnswerResult] = useState<AnswerResultType | null>(null);
  const [showAnswerResult, setShowAnswerResult] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>([]);
  const [intervalSeconds, setIntervalSeconds] = useState(25);
  const [threeFail, setThreeFail] = useState(false);
  const [finished, setFinished] = useState(false);

  const [pieData, setPieData] = useState([
    {
      value: 0,
      color: GREEN_DISABLED,
    },
    {
      value: 100,
      color: EMERALD,
    },
  ]);

  const pieValue = pieData?.[0]?.value!;
  // const pieCanProgress = !imagePress && faceDetected && faceIsMatching;

  function handleGoBack() { 
    const canGoBack = navigation.canGoBack();

    if (canGoBack) {
      navigation.goBack();
    } else {
      handleBackToHome();
    }
  }

  function handleBackToHome() {
    navigation.dispatch(
      CommonActions.reset({
        index: 1,
        routes: [
          {
            name: 'BottomTabs',
            state: {
              index: 0,
              routes: [
                {
                  name: 'HomeStack',
                  state: {
                    index: 0,
                    routes: [
                      { name: 'Home' },
                    ],
                  },
                },
              ],
            },
          },
        ],
      })
    );
  }

  // function handleStartShouldSetResponder() {
  //   return true;
  // }

  // function handleResponderGrant() {
  //   setImagePress(true);
  // }

  // function handleResponderRelease() {
  //   setImagePress(false);
  // }

  // function handleResponderTerminate() {
  //   setImagePress(false);
  // }

  // function handleFaceDetected(distance: number) {
  //   console.log(distance)
  // }

  // function getEnrollmentStatus(status: string) {
  //   console.log('Enrollment Status:', status);
  // }

  // function handleFacesDetected(faces: string) {
  //   if (faces === 'No Faces Detected' && faceDetected) {
  //     setFaceDetected(false);
  //   }

  //   if (faces === 'Face Detected' && !faceDetected) {
  //     setFaceDetected(true);
  //   }
  // }

  // function getSimilarityMatch(similarity: string) {
  //   if (similarity === 'Face not a match' && faceIsMatching) {
  //     setFaceIsMatching(false)
  //   }

  //   if (similarity === 'Face a match' && !faceIsMatching) {
  //     setFaceIsMatching(true)
  //   }
  // }

  // function handleSurveyAnswer() {
  //   if (!selectedAnswer) return;

  //   sendAnswer({
  //     option_id: selectedAnswer,
  //     question_id: advert?.data.question.id!,
  //   }, {
  //     onSuccess: () => {
  //       Toast.show({
  //         type: 'success',
  //         text1: 'Answer successfully sent',
  //       });

  //       navigation.goBack();
  //     },
  //     onError: () => {
  //       showErrorToast('Can not send the answer right now');

  //       navigation.goBack();
  //     },
  //   });
  // }

  function handleSendAnswer(answer_id: number) {
    sendAnswer({
      answer_id,
      question_id: wlData?.question.question_id!,
    }, {
      onSuccess: ({ is_correct }) => {
        setSelectedAnswers(pre => [...pre, answer_id]);

        if (!is_correct) {
          if (attempt == 3) {
            setThreeFail(true);
            setAnswerResult('threeFail');
            setFinished(true);
          } else {
            setAnswerResult('wrong');
          }

          setAttempt(pre => pre + 1);
        }

        if (is_correct) {
          setAnswerResult('correct');
          setFinished(true);
          refetchBalance();
        }
        
        setShowAnswerResult(true);
      },
      onError: () => {
        showErrorToast('Can not send the answer right now');
      },
    });
  }

  useEffect(() => {
    if (intervalSeconds != 0 || finished || showAnswerResult || !!answerResult || threeFail) return;

    setShowAnswerResult(true);

    sendAnswer({
      answer_id: null,
      question_id: wlData?.question.question_id!,
    }, {
      onSuccess: () => {
        if (attempt == 3) {
          setThreeFail(true);
          setFinished(true);
        } else {
          setAttempt(pre => pre + 1);
        }

        setAnswerResult('timeUp');
      },
      onError: () => {
        showErrorToast('Can not send the answer right now');
      },
    });
  }, [intervalSeconds, attempt, finished, showAnswerResult, threeFail]);

  useEffect(() => {
    if (!imageLoaded || intervalSeconds == 0 || isError || showAnswerResult || threeFail || finished) return;

    const interval = setInterval(() => {
      setIntervalSeconds(pre => pre - 1);
    }, 1000)

    return () => clearInterval(interval);
  }, [imageLoaded, intervalSeconds, isError, showAnswerResult, finished]);

  useEffect(() => {
    if (pieValue === 100 || !imageLoaded || isError || !!answerResult || showAnswerResult || threeFail || finished || attempt == 4) return;

    const interval = setInterval(() => {
      const newValue = pieValue + 0.5;

      setPieData([
        {
          value: newValue,
          color: EMERALD,
        },
        {
          value: 100 - newValue,
          color: GREEN,
        },
      ]);
    }, attempt == 1 ? 100 : attempt == 2 ? 80 : 52);

    return () => clearInterval(interval);
  }, [pieData, imageLoaded, isError, attempt, answerResult, showAnswerResult, threeFail, finished, attempt]);

  useEffect(() => {
    if (!answerResult) return;

    setShowAnswerResult(true);

    setPieData([
      {
        value: 0,
        color: answerResult == 'correct' ? GREEN_DISABLED : RED,
      },
      {
        value: 100,
        color: answerResult == 'correct' ? EMERALD : RED,
      },
    ]);

    const timeout = setTimeout(() => {
      setShowAnswerResult(false);

      if (attempt == 2 || attempt == 3){
        setIntervalSeconds(attempt == 2 ? 20 : 15);
      }

      if (answerResult == 'correct' || threeFail) {
        handleGoBack();
      }

      setAnswerResult(null);
    }, 5000);

    return () => clearTimeout(timeout);
  }, [answerResult, attempt, threeFail]);

  // useEffect(() => {
  //   if (pieValue === 70) {
  //     sendPoints(undefined, {
  //       onSuccess: () => {
  //         setTokenGenerated(true);
  //         refetchBalance();
  //       },
  //       onError: (err) => {
  //         // @ts-ignore
  //         const errorMessage = err?.response?.data?.error;

  //         navigation.goBack();
  //         showErrorToast(errorMessage ?? 'Can not get airdrop now');
  //       },
  //     });
  //   }
  // }, [pieValue]);

  // useEffect(() => {
  //   if (!imageLoaded) return;

  //   if (!pieCanProgress) {
  //     setPieData([
  //       {
  //         value: pieData[0]?.value!,
  //         color: RED,
  //       },
  //       {
  //         value: pieData[1]?.value!,
  //         color: RED_DISABLED,
  //       },
  //     ]);
  //   }
  // }, [imageLoaded, pieCanProgress]);

  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        const canGoBack = navigation.canGoBack();
        if (canGoBack) {
          return false;
        } else {
          handleBackToHome();
          return true;
        }
      };

      const subscription = BackHandler.addEventListener(
        'hardwareBackPress',
        onBackPress
      );

      return () => subscription.remove();
    }, [navigation])
  );

  return (
    <SafeAreaView className='flex-1'>
      {isPending && <LoadingModal />}
      {/* <View className='w-[1px] h-[1px] absolute top-0 left-0'>
        <CFR
          // onFaceDetected={handleFaceDetected}
          onFacesDetected={handleFacesDetected} 
          enrollmentStatus={getEnrollmentStatus} 
          similarityMatch={getSimilarityMatch} 
          similarityStatus={true}
          similairtyThreshold={0.08}
        />
      </View> */}
      <ScrollView
        bounces={false}
        className='flex-1'
        showsVerticalScrollIndicator={false}
      >
        {!isLoading && isError && (
          <View className='flex-1 h-full m-10 mt-40 items-center justify-center'>
            <ErrorBigIcon />
            <TextPrimary className='text-center my-5'>
              Sorry, Advert doesn't exist right now, please check again later.
            </TextPrimary>
            <Button onPress={handleGoBack}>
              Back
            </Button>
          </View>
        )}
        {!isError && (
          <View className='flex-row px-5 mt-2 mb-4'>
            <IconButton onPress={handleGoBack} className='mr-3'>
              <ArrowIcon />
            </IconButton>
            {isLoading && (
              <BaseSkeleton
                radius={50}
                width={46}
                height={46}
              />
            )}
            {!isLoading && wlData && !isError && (
              <>
                <Avatar
                  className='w-[44px] h-[44px]'
                  source={require('assets/images/logo-token.jpeg')}
                />
                <TextPrimary
                  numberOfLines={1}
                  className='flex-1 font-int-semibold pl-2 top-2'
                >
                  Alemx
                </TextPrimary>
                <View className='items-center mr-2'>
                  <PieChart
                    donut
                    isAnimated
                    innerRadius={19}
                    radius={23}
                    backgroundColor={COLORS.primaryBg}
                    data={pieData}
                    showTextBackground
                    centerLabelComponent={() => {
                      return (
                        <View className='items-center'>
                          <TextPrimary className={`text-xs leading-3 text-emerald-400 ${(threeFail || (!!answerResult && answerResult != 'correct')) && 'text-red'}`}>
                           {threeFail ? '0' : intervalSeconds}
                          </TextPrimary>
                          <TextPrimary
                            className={`text-[11px] leading-3 text-emerald-400 ${(threeFail || (!!answerResult && answerResult != 'correct')) && 'text-red'}`}
                          >
                            sec
                          </TextPrimary>
                        </View>
                      )
                    }}
                    animationDuration={100}
                  />
                  {/* {tokenGenerated && pieValue === 100 && (
                    <View className='relative w-[44px] h-full rounded-full overflow-hidden'>
                      <StyledFastImage
                        className='w-full h-full overflow-hidden'
                        source={require('assets/images/logo-token.jpeg')}
                      />
                    </View>
                  )} */}
                </View>
              </>
            )}
          </View>
        )}
        {isLoading && (
          <View className='w-full h-[390px] relative'>
            <BaseSkeleton
              width='100%'
              height='100%'
            />
            <View className='absolute top-0 left-0 bottom-0 right-0 items-center justify-center'>
              <TextPrimary className='text-red font-int-bold'>
                Ad Loading...
              </TextPrimary>
            </View>
          </View>
        )}
        {!isLoading && wlData && !isError && (
          // <View
          //   className='w-full h-[390px] relative'
          //   onStartShouldSetResponder={handleStartShouldSetResponder}
          //   onResponderGrant={handleResponderGrant}
          //   onResponderRelease={handleResponderRelease}
          //   onResponderTerminate={handleResponderTerminate}
          // >
            <MotiView
              className='w-full h-[390px] relative'
              from={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <StyledFastImage
                className='w-full h-full'
                resizeMode={FastImage.resizeMode.cover}
                onLoadEnd={() => setImageLoaded(true)}
                source={{ uri: wlData?.question.question_image_url }}
              />
              {!!answerResult && answerResult == 'correct' && (
                <View className='px-5 absolute top-5 w-full'>
                  <AnswerResult
                    result='correct'
                    attempt={attempt}
                  />
                </View>
              )}
            </MotiView>
          // </View>
        )}
        {(!isLoading && wlData?.question && wlData.answers) && (
          <View className='flex-1 mt-5 mx-5'>
            <View className='bg-red p-2 items-center justify-center rounded-lg'>
              <TextPrimary className='text-center font-int-semibold'>
                {wlData?.question.question_text}
              </TextPrimary>
            </View>
            <View className='my-5 mx-3'>
              {wlData.answers.map(({ answer_id, answer_text, is_correct }) => {
                const selected = selectedAnswers.includes(answer_id);
                const selectedColor = is_correct ? EMERALD : RED;

                return (
                  <TouchableOpacity
                    key={answer_id}
                    disabled={selected || isPending || attempt == 4 || threeFail || showAnswerResult || finished || !!answerResult}
                    onPress={() => handleSendAnswer(answer_id)}
                    className={`flex-row items-center mb-4 ${(attempt == 4 || threeFail) ? 'opacity-50' : 'opacity-100'}`}
                  >
                    <View
                      className='w-5 h-5 rounded-full bg-white border-2 items-center justify-center'
                      style={{ borderColor: selected ? selectedColor : COLORS.white }}
                    >
                      {selected && (
                        is_correct ? (
                          <CheckIcon fill='#34d399' />
                        ) : (
                          <CloseIcon fill={RED} width={14} height={14} />
                        )
                      )}
                    </View>
                    <Caption
                      className='text-sm flex-1 mx-3'
                      style={{ color: selected ? selectedColor : COLORS.white }}
                    >
                      {answer_text}
                    </Caption>
                  </TouchableOpacity>
                )
              })}
              {!!answerResult && answerResult != 'correct' && showAnswerResult && (
                <View className='absolute top-5 w-full'>
                  <AnswerResult
                    attempt={attempt}
                    result={answerResult}
                  />
                </View>
              )}
            </View>
            {/* <View className='flex-row flex-1 items-center space-x-3 mb-5'>
              <Button
                size='small'
                className='w-[33%]'
                variant='secondary'
                onPress={handleGoBack}
                disabled={pieValue < 100}
              >
                Cancel
              </Button>
              <Button
                size='small'
                className='flex-1'
                onPress={handleSurveyAnswer}
                disabled={pieValue < 100 || !selectedAnswer}
              >
                Send and Get +5 seconds
              </Button>
            </View> */}
         </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

export default WatchAndEarnScreen;
