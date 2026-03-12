import type { BaseEntity } from 'types/common/BaseEntity';

export type Question = BaseEntity & {
  id: number;
  question: string;
};

export type WLQuestion = {
  question_id: number;
  question_image_url: string;
  question_text: string;
};
