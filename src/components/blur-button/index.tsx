import { ReactNode } from 'react';
import { View } from 'react-native';
import { BlurView } from '@react-native-community/blur';

import { IS_IOS } from 'lib/constants/platform';

import IconButton from 'components/icon-button';

interface BlurButtonProps {
  icon: ReactNode;
  handleClick: () => void;
  width: number;
  height: number;
  borderRadius: number;
}

function BlurButton({
  icon,
  handleClick,
  width,
  height,
  borderRadius
}: BlurButtonProps) {
  //   return !IS_IOS ? (
  //     <BlurView
  //       blurType='light'
  //       blurAmount={10}
  //       style={{
  //         borderRadius: borderRadius,
  //         justifyContent: 'center',
  //         alignItems: 'center',
  //         borderWidth: 1,
  //         borderColor: 'rgba(255, 255, 255, 0.05)'
  //       }}>
  //       <IconButton
  //         onPress={handleClick}
  //         style={{
  //           width: width,
  //           height: height
  //         }}>
  //         {icon}
  //       </IconButton>
  //     </BlurView>
  //   ) : (
  //     <View className='bg-[#6a6f7d] rounded-full border border-gray-10'>
  //       <IconButton
  //         onPress={handleClick}
  //         style={{
  //           width: width,
  //           height: height
  //         }}>
  //         {icon}
  //       </IconButton>
  //     </View>
  //   );

  return (
    <View className='overflow-hidden rounded-full'>
      <BlurView
        blurType='light'
        blurAmount={10}
        style={{
          borderRadius: borderRadius,
          justifyContent: 'center',
          alignItems: 'center',
          borderWidth: 1,
          borderColor: 'rgba(255, 255, 255, 0.05)'
        }}>
        <IconButton
          onPress={handleClick}
          style={{
            width: width,
            height: height
          }}>
          {icon}
        </IconButton>
      </BlurView>
    </View>
  );
}

export default BlurButton;
