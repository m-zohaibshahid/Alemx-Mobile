import React from 'react';
import { Pressable, PressableProps } from 'react-native';

import Caption from 'components/typography/caption';
import Headline from 'components/typography/headline';


interface Props extends PressableProps {
  info: string;
  title: string;
}

function ProfileInfoItem({ info, title, className, ...rest }: Props) {
  return (
    <Pressable
      className={`flex-1 items-center ${className}`}
      {...rest}
    >
      <Headline variant='semibold' className='mb-1'>
        {info}
      </Headline>
      <Caption>
        {title}
      </Caption>
    </Pressable>
  );
}

export default ProfileInfoItem;
