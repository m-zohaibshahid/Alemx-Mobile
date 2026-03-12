import React from 'react';

import { View, Text } from 'react-native';
import { PieChart } from 'react-native-gifted-charts';

const generateUniqueColor = (index: number) => {
  const colors = [
    '#00AB6D',
    '#FFC700',
    '#C11B17',
    '#4A90E2',
    '#50E3C2',
    '#D0021B',
    '#8B572A',
    '#9B59B6',
    '#F39C12',
    '#2ECC71',
    '#1ABC9C',
    '#3498DB'
  ];
  return colors[index % colors.length];
};

interface PieChartProps {
  data: { [key: string]: number } | undefined;
}

function PieChartComponent({ data }: PieChartProps) {
  if (!data) return null;

  const pieData = Object.entries(data).map(([title, percent], index) => {
    const displayTitle = title === 'null' ? 'Other' : title;
    return {
      value: percent,
      color: generateUniqueColor(index),
      text: `${percent}%`,
      title: displayTitle
    };
  });

  return (
    <View className='items-center'>
      <PieChart
        data={pieData}
        showText
        textColor='black'
        textSize={11}
        radius={50}
        innerRadius={50}
        strokeWidth={2}
        strokeColor='#20233A'
      />
      <View className='flex-row items-center mt-2 flex-wrap'>
        {pieData.map((item, index) => (
          <View key={index} className='flex-row items-center mt-2'>
            <View
              className={`w-3 h-3 mr-1 rounded-full`}
              style={{
                backgroundColor: item.color
              }}
            />
            <Text className='font-inter font-normal text-[11px] text-lm-primary mr-2'>
              {item.title}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

export default PieChartComponent;
