import type { BaseEntity } from 'types/common/BaseEntity';
import type { AlemxSymbolType } from 'lib/constants/alemx-symbol';
import type { TransactionType } from 'types/base/TransactionType';

export type EarnedAlem = BaseEntity & {
  amount: number;
  asset_symbol: AlemxSymbolType;
  tx_id: string,
  tx_status: string,
  tx_type: TransactionType;
};
