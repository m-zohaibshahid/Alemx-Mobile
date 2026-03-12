import React, { memo } from 'react';
import { View, PanResponder } from 'react-native';
import FastImage from 'react-native-fast-image';
import { ReelStickersData } from 'types/services/reels';

interface ReelsStickersOverlayProps {
  stickers: ReelStickersData[];
}

const ReelsStickersOverlay = memo<ReelsStickersOverlayProps>(({ stickers }) => {
  if (!stickers || stickers.length === 0) return null;
  return (
    <>
      {stickers.map((sticker, index) => {
        const panResponder = PanResponder.create({
          onStartShouldSetPanResponder: () => true
        });

        return (
          <View
            key={sticker.id || index}
            {...panResponder.panHandlers}
            style={{
              position: 'absolute',
              left: `${sticker.x_align}%`,
              top: `${sticker.y_align}%`,
              width: sticker.width,
              height: sticker.height,
              zIndex: 1
            }}>
            <FastImage
              style={{ width: '100%', height: '100%' }}
              source={{ uri: sticker.sticker_url }}
              resizeMode={FastImage.resizeMode.cover}
            />
          </View>
        );
      })}
    </>
  );
});

ReelsStickersOverlay.displayName = 'ReelsStickersOverlay';

export default ReelsStickersOverlay;

