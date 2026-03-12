import React from 'react';
import Modal from 'react-native-modal';
import { ActivityIndicator, Platform, View } from 'react-native';

import { COLORS } from 'lib/colors';
import { deviceHeight } from 'lib/utils/device-height';
import { IS_IOS } from 'lib/constants/platform';

function LoadingModal() {
  return (
    <Modal
      isVisible
      statusBarTranslucent
      deviceHeight={deviceHeight}
      backdropColor="#040404e1"
      backdropTransitionOutTiming={0}>
      <View className="flex-1 justify-center items-center">
        <ActivityIndicator
          color={COLORS.primary}
          size={IS_IOS ? 'large' : 60}
        />
      </View>
    </Modal>
  );
}

export default LoadingModal;
