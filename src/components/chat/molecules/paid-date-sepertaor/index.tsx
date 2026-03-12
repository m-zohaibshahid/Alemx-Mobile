import React from 'react';
import { View } from 'react-native';
import TextPrimary from 'components/typography/text-primary';

interface SeparatorProps {
    leftText: string;
    rightText?: string;
}

export function PaidDateSeperator({ leftText, rightText }: SeparatorProps) {
    const hasBothTexts = Boolean(rightText);

    return (
        <View
            className={`
        flex-row items-center justify-center gap-1.5
        px-3 py-1 rounded-full bg-white/5 backdrop-blur-[30px]
        ${hasBothTexts ? 'w-[186px]' : 'w-[130px]'}
      `}
        >
            <TextPrimary className="text-xs font-inter font-regular text-white text-center">
                {leftText}
            </TextPrimary>

            {hasBothTexts && (
                <>
                    <TextPrimary className="text-white text-center">•</TextPrimary>
                    <TextPrimary className="text-xs font-inter font-regular text-white text-center">
                        {rightText}
                    </TextPrimary>
                </>
            )}
        </View>
    );
}
