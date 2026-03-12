import React, { memo } from 'react';
import { Text, PanResponder } from 'react-native';
import { ReelTextsData } from 'types/services/reels';

interface ReelsTextOverlayProps {
  texts: ReelTextsData[];
}

const ReelsTextOverlay = memo<ReelsTextOverlayProps>(({ texts }) => {
  if (!texts || texts.length === 0) return null;
  return (
    <>
      {texts.map((text, index) => {
        const panResponder = PanResponder.create({
          onStartShouldSetPanResponder: () => true
        });

        return (
          <Text
            key={text.id || index}
            {...panResponder.panHandlers}
            style={{
              position: 'absolute',
              left: `${text.x_align}%`,
              top: `${text.y_align}%`,
              color: text.color_hex,
              backgroundColor: text.background_hex,
              borderRadius: 8,
              overflow: 'hidden',
              fontSize: text.size,
              fontFamily: text.font_family,
              padding: 8,
              zIndex: 10
            }}
            className="font-inter font-medium text-lm-primary">
            {text.text}
          </Text>
        );
      })}
    </>
  );
});

ReelsTextOverlay.displayName = 'ReelsTextOverlay';

export default ReelsTextOverlay;

