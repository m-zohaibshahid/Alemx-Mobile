import React from 'react';
import { View, TouchableOpacity, ScrollView } from 'react-native';
import Skeleton from 'components/skeleton';

interface CommentSkeletonProps {
  onPress: () => void;
}

const CommentSkeleton = React.memo(({ onPress }: CommentSkeletonProps) => {
  return (
    <TouchableOpacity 
      className='flex-1 mx-4'
      activeOpacity={1}
      onPress={onPress}>
      <ScrollView className='mt-4'>
        {Array.from(
          { length: 10 },
          (_, index) => (
            <View className='my-4' key={index}>
              <View className='flex-row items-center'>
                <Skeleton width={42} height={42} borderRadius={100} />
                <View className='ml-3'>
                  <Skeleton
                    width={100}
                    height={12}
                    borderRadius={8}
                    style={{ marginBottom: 10 }}
                  />
                  <Skeleton width={75} height={12} borderRadius={8} />
                </View>
              </View>
              <Skeleton
                width={280}
                height={12}
                borderRadius={8}
                style={{
                  marginTop: 16
                }}
              />
            </View>
          )
        )}
      </ScrollView>
    </TouchableOpacity>
  );
});

CommentSkeleton.displayName = 'CommentSkeleton';

export default CommentSkeleton;

