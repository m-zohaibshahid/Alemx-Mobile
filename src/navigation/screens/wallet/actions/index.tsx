import React from 'react';
import { ScrollView, TouchableOpacity } from 'react-native';

import WithdrawButton from './withdraw';
import Caption from 'components/typography/caption';
import { WALLET_ACTION_BUTTONS } from 'lib/constants/wallet-action-buttons';


function WalletActions() {

  return (
    <ScrollView
      horizontal
      bounces={false}
      showsHorizontalScrollIndicator={false}
      className='my-5'
    >
      {WALLET_ACTION_BUTTONS.map(item => {
        const Icon = item.icon;

        return (
          <TouchableOpacity
            key={item.text}
            className='w-20 h-20 items-center justify-center bg-secondary-bg rounded-2xl mr-3'
          >
            <Icon />
            <Caption className='text-txt-dm-primary mt-2'>
              {item.text}
            </Caption>
          </TouchableOpacity>
        )
      })}
      <WithdrawButton />
    </ScrollView>
  );
}

export default WalletActions;
