import React from 'react';
import { TouchableOpacity, TouchableOpacityProps, View } from 'react-native';

import Caption from 'components/typography/caption';
import PlusIcon from 'assets/svgs/plus.svg';
import CheckIcon from 'assets/svgs/check-small.svg';


interface Props extends TouchableOpacityProps {
  isFollowing: boolean;
}

function FollowButton({ isFollowing, className, ...rest }: Props) {
  return (
    <TouchableOpacity
      className={`
        h-9 rounded-xl items-center justify-center px-3
        ${!isFollowing && 'bg-dm-secondary'}
        ${className}
      `}
      {...rest}
    >
      <View className='flex-row items-center'>
        {isFollowing ? <CheckIcon /> : <PlusIcon />}
        <Caption
          className={`ml-1 top-[1px] ${isFollowing ? 'text-txt-dm-tertiary' : 'text-txt-dm-primary'}`}
        >
          {isFollowing ? 'Following' : 'Follow'}
        </Caption>
      </View>
    </TouchableOpacity>
  );
}

export default FollowButton;
