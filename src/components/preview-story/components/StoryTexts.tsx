import React, { memo } from 'react';
import { Text, PanResponder } from 'react-native';
import type { ReelTextsData } from 'types/services/reels';

interface StoryTextsProps {
  texts: ReelTextsData[] | null | undefined;
}

const StoryTexts = memo<StoryTextsProps>(({ texts }) => {
  if (!texts) return null;

  return (
    <>
      {texts.map((text, index) => {
        const panResponder = PanResponder.create({
          onStartShouldSetPanResponder: () => true
        });
        return (
          <Text
            key={index}
            {...panResponder.panHandlers}
            style={{
              left: text.x_align ? `${text.x_align}%` : `${text.x}%`,
              top: text.y_align ? `${text.y_align}%` : `${text.y}%`,
              color: text.color_hex,
              backgroundColor: text.background_hex,
              borderRadius: 8,
              overflow: 'hidden',
              fontSize: text.size,
              fontFamily: text.font_family
            }}
            className='font-inter font-medium text-lm-primary absolute z-10  p-2'>
            {text.text}
          </Text>
        );
      })}
    </>
  );
}, (prevProps, nextProps) => {
  return (
    prevProps.texts?.length === nextProps.texts?.length &&
    JSON.stringify(prevProps.texts) === JSON.stringify(nextProps.texts)
  );
});

StoryTexts.displayName = 'StoryTexts';

export default StoryTexts;

