import React from 'react';
import { AnimatePresence, MotiView } from 'moti';

import { ANIMATE_OPACITY_PROPS } from 'lib/moti-variants';
import TextPrimary from 'components/typography/text-primary';


export type AnswerResultType = 'correct' | 'wrong' | 'timeUp' | 'threeFail';

interface Props {
  result: AnswerResultType;
  attempt: number;
}

function AnswerResult({ result, attempt }: Props) {

  const ANSWER_RESULT_DATA = {
    correct: {
      title: 'This is the correct answer.',
      desc: `You get ${attempt == 1 ? 25 : attempt == 2 ? 20 : 15} alem seconds.`,
    },
    wrong: {
      title: 'Wrong answer.',
      desc: `You have else ${attempt == 2 ? 20 : 15} alem seconds.`,
    },
    timeUp: {
      title: 'Your time is up!',
      desc: attempt == 3 ? 'Try again tomorrow' :  `You have else ${attempt == 2 ? 20 : 15} alem seconds.`,
    },
    threeFail: {
      title: 'Wrong answer.',
      desc: 'Try again tomorrow',
    },
  } as const;

  const answerIsCorrect = result == 'correct';

  return (
    <>
      <AnimatePresence exitBeforeEnter>
        <MotiView
          {...ANIMATE_OPACITY_PROPS}
          className={`w-full rounded py-2.5 ${answerIsCorrect ? 'bg-green' : 'bg-red'}`}
        >
          <TextPrimary className='text-lg leading-6 text-center'>
            {ANSWER_RESULT_DATA[result].title}
          </TextPrimary>
          <TextPrimary className='text-lg leading-6 text-center'>
            {ANSWER_RESULT_DATA[result].desc}
          </TextPrimary>
        </MotiView>
      </AnimatePresence>
    </>
  );
}

export default AnswerResult;
