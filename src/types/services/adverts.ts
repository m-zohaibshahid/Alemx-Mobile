import type { Advert } from 'types/base/Advert';
import type { Answer } from 'types/base/Answer';
import type { Question } from 'types/base/Question';
import type { BaseApiResponse } from 'types/common/BaseApiResponse';


export type GetAdvertsResponse = BaseApiResponse<{
  advert: Advert;
  question: Question;
  answers: Answer[];
}>;
