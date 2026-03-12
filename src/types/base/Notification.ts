import type { BaseEntity } from 'types/common/BaseEntity';

export type NotificationType = BaseEntity & {
  id: string;
  body: string;
  raw_body: string;
  title: string;
  url: string;
  nickname: string;
  read: boolean;
  profile_photo: string;
  logo?: string | null;
  created: number;
  updated: number;
  category_name?: string | null;
  subtype_name?: string | null;
};
