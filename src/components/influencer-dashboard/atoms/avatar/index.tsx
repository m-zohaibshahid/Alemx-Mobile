import React from 'react';
import { View, Image } from 'react-native';

interface AvatarProps {
    uri?: string | null;
    size?: number;
    className?: string;
    width?: number;
    height?: number;
    showBorder?: boolean;
}

function InfluencerAvatar({ uri, width, height, className = '', showBorder = false }: AvatarProps) {

    return (
        <View
            className={`overflow-hidden items-center justify-center ${className}`}
            style={{
                width,
                height,

            }}>
            <Image
                source={uri ? { uri } : undefined}
                className='w-full h-full'
                resizeMode='cover'
                style={{
                    borderRadius: showBorder ? 24 : 10,
                    borderWidth: showBorder ? 2 : 0,
                    borderColor: 'rgba(255, 255, 255, 0.20)'
                }}
            />

        </View>
    );
}

export default InfluencerAvatar;