import React from 'react';
import { View } from 'react-native';
import Svg, { Path, G } from 'react-native-svg';
import TextPrimary from 'components/typography/text-primary';

interface DonutChartProps {
    data: { value: number; color: string; text?: string }[];
    totalAmount: number;
    label?: string;
}

const RADIUS = 130;
const STROKE_WIDTH = 25; // Thickness of the ring
const OUTER_RADIUS = RADIUS;
const PATH_RADIUS = RADIUS - STROKE_WIDTH / 2; // Center of the stroke

const DonutChart = ({ data, totalAmount, label = 'Total earned' }: DonutChartProps) => {
    const totalValue = data.reduce((acc, cur) => acc + cur.value, 0);
    const gapAngle = 18; // Degrees of gap between segments
    const center = RADIUS;

    let currentAngle = -110; // Starting angle to match design

    const createArc = (startAngle: number, sweepAngle: number, color: string) => {
        // Adjust sweep for gap (subtract gap, but ensure min length)
        const drawAngle = sweepAngle - gapAngle;

        if (drawAngle <= 0) return null;

        const endAngle = startAngle + drawAngle;

        const startIdx = polarToCartesian(center, center, PATH_RADIUS, endAngle);
        const endIdx = polarToCartesian(center, center, PATH_RADIUS, startAngle);

        const largeArcFlag = drawAngle <= 180 ? '0' : '1';

        const d = [
            'M', startIdx.x, startIdx.y,
            'A', PATH_RADIUS, PATH_RADIUS, 0, largeArcFlag, 0, endIdx.x, endIdx.y
        ].join(' ');

        return (
            <Path
                key={startAngle}
                d={d}
                stroke={color}
                strokeWidth={STROKE_WIDTH}
                fill="none"
                strokeLinecap="round"
            />
        );
    };

    return (
        <View className='items-center justify-center my-6'>
            <View style={{ width: RADIUS * 2, height: RADIUS * 2 }}>
                <Svg width={RADIUS * 2} height={RADIUS * 2}>
                    <G rotation={0} origin={`${center}, ${center}`}>
                        {data.map((item) => {
                            const sweepAngle = (item.value / totalValue) * 360;
                            const arc = createArc(currentAngle, sweepAngle, item.color);
                            currentAngle += sweepAngle;
                            return arc;
                        })}
                    </G>
                </Svg>

                {/* Center Text Overlay */}
                <View className='absolute inset-0 items-center justify-center '>
                    <TextPrimary className='text-gray-400 text-sm font-inter-regular mb-1'>
                        {label}
                    </TextPrimary>
                    <TextPrimary className='text-white text-[28px] font-bold pt-4'>
                        ${totalAmount.toLocaleString()}
                    </TextPrimary>
                </View>
            </View>
        </View>
    );
};

// Helper: Polar to Cartesian
function polarToCartesian(centerX: number, centerY: number, radius: number, angleInDegrees: number) {
    var angleInRadians = (angleInDegrees - 90) * Math.PI / 180.0;

    return {
        x: centerX + (radius * Math.cos(angleInRadians)),
        y: centerY + (radius * Math.sin(angleInRadians))
    };
}

export default DonutChart;
