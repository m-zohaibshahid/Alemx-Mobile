import type { WLAnswer } from 'types/base/Answer';
import type { WLQuestion } from 'types/base/Question';


export type WatchAndLearnReqResponse = {
  question: WLQuestion;
  answers: WLAnswer[];
};

export type WatchAndLearnAnswerResponse = {
  attempt: number;
  is_correct: boolean;
  total_earned: number;
};
