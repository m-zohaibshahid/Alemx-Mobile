import TextPrimary from "components/typography/text-primary";
import { View } from "react-native";
import { BarChart } from "react-native-gifted-charts";

interface BarItem {
    value: number;
    label: string;
    frontColor: string;
    labelTextStyle: {
        color: string;
        fontSize: number;
    };
}

interface InfluencerBarChartProps {
    marginTop?: number;
    marginBottom?: number;
    barData?: BarItem[] | any;
    activeTab?: string;
    height?: number;
    maxValue?: number;
    frontColor?: string;
    noOfSections?: number;
    yAxisLabelPrefix?: string;
    barWidth?: number;
    spacing?: number;
    initialSpacing?: number;
}

function InfluencerBarChart({
    marginTop,
    marginBottom,
    barData,
    activeTab,
    height = 120,
    maxValue = 100,
    frontColor = 'lightgray',
    noOfSections = 2,
    yAxisLabelPrefix = '$',
    barWidth = 18,
    spacing,
    initialSpacing,
}: InfluencerBarChartProps) {

    const renderTooltip = (item: BarItem) => {
        return (
            <View className="mb-0 -ml-1.5 bg-white/5 px-1.5 py-1 rounded-[10px]">
                <TextPrimary className="text-[#FFF]">{yAxisLabelPrefix}{item.value}</TextPrimary>
            </View>
        );
    }

    return (
        <View className="mt-[10px]" style={{ marginTop, marginBottom }} >
            <BarChart
                barWidth={activeTab === 'month' ? 35 : barWidth}
                noOfSections={noOfSections}
                barBorderRadius={activeTab === 'month' ? 15 : 10}
                frontColor={frontColor}
                data={barData}
                hideRules
                yAxisThickness={0}
                xAxisThickness={0}
                spacing={spacing !== undefined ? spacing : (activeTab === 'month' ? 50 : 8)}
                initialSpacing={initialSpacing !== undefined ? initialSpacing : (activeTab === 'month' ? 20 : 12)}
                height={height}
                maxValue={maxValue}
                yAxisTextStyle={{ color: 'rgba(255, 255, 255, 0.60)', fontSize: 10 }}
                yAxisLabelPrefix={yAxisLabelPrefix}
                renderTooltip={renderTooltip}
                showGradient={false}
                isAnimated
            />
        </View>
    )
}

export default InfluencerBarChart;
