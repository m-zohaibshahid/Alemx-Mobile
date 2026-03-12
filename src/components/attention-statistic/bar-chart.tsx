
import React from 'react';
import { View, Dimensions } from 'react-native';
import Svg, { Rect, G, Text as SvgText, Line } from 'react-native-svg';
import TextPrimary from 'components/typography/text-primary';

interface BarChartProps {
    data: { label: string; value: number; active?: boolean }[];
    yAxisLabels: string[];
    height?: number;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CHART_WIDTH = SCREEN_WIDTH - 80;
const CHART_HEIGHT = 250; // Increased to accommodate labels
const BAR_WIDTH = 25;
const MAX_BAR_HEIGHT = 150; // Increased max bar height

const BarChart = ({ data, yAxisLabels, height = CHART_HEIGHT }: BarChartProps) => {
    const maxValue = Math.max(...data.map(d => d.value), 1);
    const containerWidth = SCREEN_WIDTH - 40;
    const paddingLeft = 45; // Adjusted padding
    const chartAreaWidth = containerWidth - paddingLeft - 20;

    // Dynamic bar width: wider for fewer items, thinner for more.
    // We aim to use about 60-70% of available space for bars.
    const maxBarWidthPerItem = chartAreaWidth / data.length;
    const actualBarWidth = Math.min(Math.max(maxBarWidthPerItem * 0.7, 8), 90);

    // Spacing between bars - limited for fewer items
    const idealSpacing = 20;
    const totalBarsWidth = data.length * actualBarWidth;
    let actualSpacing = data.length > 1 ? (chartAreaWidth - totalBarsWidth) / (data.length - 1) : 0;

    // If spacing is too wide (like in 'All' tab with 2 bars), limit it and center the bars
    const maxSpacing = 50;
    let groupTranslateX = paddingLeft;

    if (actualSpacing > maxSpacing) {
        actualSpacing = maxSpacing;
        const usedWidth = totalBarsWidth + (actualSpacing * (data.length - 1));
        groupTranslateX = paddingLeft + (chartAreaWidth - usedWidth) / 2;
    }

    return (
        <View className="mb-2 px-4">
            <View style={{ height, width: containerWidth }}>
                <Svg width={containerWidth} height={height}>
                    {/* Y Axis Labels */}
                    <G>
                        {yAxisLabels.map((label, index) => {
                            // index 0 is at bottom (e.g. $0), last index at top (e.g. $1,500)
                            // Wait, the data has them as ['$1,500', '$1k', '$500', '$0']?
                            // Let's assume the labels list is provided from top to bottom in the array for ease of use,
                            // or we just map them.
                            // To match the screenshot where $0 is bottom:
                            const labelIndex = yAxisLabels.length - 1 - index;
                            const yPos = (labelIndex / (yAxisLabels.length - 1)) * MAX_BAR_HEIGHT;

                            return (
                                <SvgText
                                    key={index}
                                    x={5}
                                    y={MAX_BAR_HEIGHT - yPos + 15}
                                    fill="#9CA3AF"
                                    fontSize="12"
                                    fontFamily="Inter-Regular"
                                    textAnchor="start"
                                >
                                    {label}
                                </SvgText>
                            );
                        })}
                    </G>

                    {/* Bars and X Labels */}
                    <G transform={`translate(${groupTranslateX}, 0)`}>
                        {data.map((item, index) => {
                            const barHeight = (item.value / maxValue) * MAX_BAR_HEIGHT;
                            const xPos = index * (actualBarWidth + actualSpacing);
                            const yPos = MAX_BAR_HEIGHT - barHeight + 10;

                            return (
                                <G key={index}>
                                    <Rect
                                        x={xPos}
                                        y={yPos}
                                        width={actualBarWidth}
                                        height={barHeight}
                                        fill={item.active ? '#FF4D67' : '#2E3246'}
                                        rx={8}
                                    />
                                    {/* X Axis Labels */}
                                    {(data.length <= 12 || index % 5 === 0 || index === data.length - 1) && (
                                        <SvgText
                                            x={xPos + actualBarWidth / 2}
                                            y={MAX_BAR_HEIGHT + 35}
                                            fill="#9CA3AF"
                                            fontSize="11"
                                            fontFamily="Inter-Regular"
                                            textAnchor="middle"
                                        >
                                            {item.label}
                                        </SvgText>
                                    )}
                                </G>
                            );
                        })}
                    </G>
                </Svg>
            </View>
        </View>
    );
};

export default BarChart;
