export type Answer = {
  option: string;
  id: number;
  question_id: number;
};

export type WLAnswer = {
  answer_id : number
  answer_text : string;
  is_correct : true;
  question_id : number;
};
