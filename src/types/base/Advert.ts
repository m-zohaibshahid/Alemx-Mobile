import type { BaseEntity } from 'types/common/BaseEntity';

export type Advert = BaseEntity & {
  ad_id: string;
  title: string;
  url: string;
};
