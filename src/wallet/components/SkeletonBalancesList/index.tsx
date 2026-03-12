import Skeleton from 'components/skeleton';
import { FC } from 'react';
import { ScrollView, View } from 'react-native';

export const SkeletonBalancesList: FC<{}> = () => {
  return (
    <ScrollView className='flex-1 pb-5' showsVerticalScrollIndicator={false}>
      {Array.from(
        {
          length: 10
        },
        (_, index) => (
          <View
            className='py-[9px] px-3 rounded-lg border border-[#303240] bg-dm-primary my-[3px] flex-row items-center justify-between'
            key={index}>
            <View className='flex-row items-center'>
              <Skeleton
                width={32}
                height={32}
                borderRadius={100}
                outputRange={['#2f314d', '#3a3c59']}
              />
              <View className='ml-3'>
                <Skeleton
                  width={52}
                  height={14}
                  borderRadius={4}
                  outputRange={['#2f314d', '#3a3c59']}
                  style={{
                    marginBottom: 4
                  }}
                />
                <Skeleton
                  width={32}
                  height={14}
                  borderRadius={4}
                  outputRange={['#2f314d', '#3a3c59']}
                />
              </View>
            </View>
            <View className='items-end'>
              <Skeleton
                width={82}
                height={14}
                borderRadius={4}
                outputRange={['#2f314d', '#3a3c59']}
                style={{
                  marginBottom: 4
                }}
              />
              <Skeleton
                width={62}
                height={14}
                borderRadius={4}
                outputRange={['#2f314d', '#3a3c59']}
              />
            </View>
          </View>
        )
      )}
    </ScrollView>
  );
};
