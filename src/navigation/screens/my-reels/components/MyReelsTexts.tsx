import React, { memo } from 'react';
import { Text } from 'react-native';
import { PanResponder } from 'react-native';
import { ReelTextsData } from 'types/services/reels';

type Props = {
  texts: ReelTextsData[];
};

const MyReelsTextsComponent: React.FC<Props> = ({ texts }) => {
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
              left: `${text.x_align}%`,
              top: `${text.y_align}%`,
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
};

export const MyReelsTexts = memo(MyReelsTextsComponent);

