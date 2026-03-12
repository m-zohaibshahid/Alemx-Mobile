import React from 'react';
import { View } from 'react-native';
import TextPrimary from 'components/typography/text-primary';

interface DataBlockProps {
  title?: string;

  labelOne?: string;
  labelTwo?: string;
  labelThree?: string;

  labelOneValue?: number | string;
  labelTwoValue?: number | string;
  labelThreeValue?: number | string;
}

const DataBlock: React.FC<DataBlockProps> = ({
  title,
  labelOne,
  labelTwo,
  labelThree,
  labelOneValue,
  labelTwoValue,
  labelThreeValue,
}) => {
  const renderValue = (value?: number | string) =>
    typeof value === 'number' ? value.toLocaleString() : value;

  const hasRow1 = labelOne || labelOneValue !== undefined;
  const hasRow2 = labelTwo || labelTwoValue !== undefined;
  const hasRow3 = labelThree || labelThreeValue !== undefined;

  return (
    <View className={title ? 'mb-6' : ''}>

      {title && (
        <TextPrimary className="text-white text-xl font-inter-semibold mb-8">
          {title}
        </TextPrimary>
      )}

      {hasRow1 && (
        <View
          className={`flex-row justify-between items-center ${
            hasRow2 || hasRow3 ? 'mb-5' : ''
          }`}
        >
          {labelOne && (
            <TextPrimary className="text-white text-base font-inter-regular">
              {labelOne}
            </TextPrimary>
          )}
          {labelOneValue !== undefined && (
            <TextPrimary className="text-white text-lg font-inter-semibold">
              {renderValue(labelOneValue)}
            </TextPrimary>
          )}
        </View>
      )}

      {hasRow2 && (
        <View
          className={`flex-row justify-between items-center ${
            hasRow3 ? 'mb-5' : ''
          }`}
        >
          {labelTwo && (
            <TextPrimary className="text-white text-base font-inter-regular">
              {labelTwo}
            </TextPrimary>
          )}
          {labelTwoValue !== undefined && (
            <TextPrimary className="text-white text-lg font-inter-semibold">
              {renderValue(labelTwoValue)}
            </TextPrimary>
          )}
        </View>
      )}

      {hasRow3 && (
        <View className="flex-row justify-between items-center">
          {labelThree && (
            <TextPrimary className="text-white text-base font-inter-regular">
              {labelThree}
            </TextPrimary>
          )}
          {labelThreeValue !== undefined && (
            <TextPrimary className="text-white text-lg font-inter-semibold">
              {renderValue(labelThreeValue)}
            </TextPrimary>
          )}
        </View>
      )}
    </View>
  );
};

export default DataBlock;
