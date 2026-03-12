import {
  AccountValueButtonsId,
  AccountValueButtonsList,
} from '@app/wallet/screens/Wallet/components/AccountValue/types';
import { AppIcon } from '@app/wallet/common/components';
import { WalletRoute } from '@app/wallet/navigation/constants';
import BuyCryptoIcon from 'assets/svgs/wallet/buy_crypto.svg';
import ExchangeIcon from 'assets/svgs/Exchange copy.svg';
import BuyIcon from 'assets/svgs/Buy.svg';

export const accountValueButtonsList: AccountValueButtonsList[] = [
  {
    Button: ({ color }) => <AppIcon name="ArrowDown" color={color} />,
    title: 'Receive',
    route: WalletRoute.Deposit,
    id: AccountValueButtonsId.Deposit,
  },
  {
    Button: ({ color }) => <AppIcon name="ExternalLink" color={color} />,
    title: 'Send',
    route: WalletRoute.Withdraw,
    id: AccountValueButtonsId.Withdraw,
  },
  // {
  //   Button: ({ color }) => <BuyCryptoIcon color={color} />,
  //   title: 'Buy',
  //   route: WalletRoute.SellDetails,
  //   id: AccountValueButtonsId.Buy,
  // },
  {
    Button: ({ color }) => <BuyIcon width={24} height={24} color={color} />,
    title: 'Buy',
    route: WalletRoute.DepositDetails,
    id: AccountValueButtonsId.Swap,
  },
  {
    Button: ({ color }) => <ExchangeIcon width={24} height={24} color={color} />,
    title: 'Exchange',
    route: WalletRoute.DepositDetails,
    id: AccountValueButtonsId.Swap,
  },
  // {
  //   Button: ({ color }) => <AppIcon name="SvgSell" color={color} />,
  //   title: 'Sell',
  //   route: WalletRoute.SellDetails,
  //   id: AccountValueButtonsId.SellDetails,
  // },
  {
    Button: ({ color }) => <AppIcon name="List" color={color} />,
    title: 'History',
    route: WalletRoute.History,
    id: AccountValueButtonsId.History,
  },
];
