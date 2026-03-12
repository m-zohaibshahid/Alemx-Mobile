import React from 'react';
import { View, Dimensions, ScrollView } from 'react-native';
import Skeleton from 'components/skeleton';
import PostSkeleton from '../../navigation/screens/home/skeletons/post-skeleton';

const { width } = Dimensions.get('window');

const ProfileSkeleton = React.memo(() => {
    return (
        <ScrollView className="flex-1 bg-[#131420]" showsVerticalScrollIndicator={false}>
            {/* Wallpaper Skeleton */}
            <Skeleton width={width} height={198} borderRadius={0} style={{ borderBottomLeftRadius: 32, borderBottomRightRadius: 32 }} />

            {/* Avatar Skeleton */}
            <View className="items-center mt-[-50px]">
                <Skeleton width={100} height={100} borderRadius={100} style={{ borderWidth: 4, borderColor: '#131420' }} />
            </View>

            {/* Profile Info Skeleton */}
            <View className="items-center mt-4 px-4">
                <Skeleton width={180} height={28} borderRadius={8} style={{ marginBottom: 8 }} />
                <Skeleton width={120} height={18} borderRadius={8} style={{ marginBottom: 16 }} />
                <Skeleton width={width * 0.8} height={12} borderRadius={4} style={{ marginBottom: 4 }} />
                <Skeleton width={width * 0.6} height={12} borderRadius={4} />
            </View>

            {/* Action Buttons Skeleton */}
            <View className="flex-row items-center justify-center mt-6 px-4" style={{ gap: 12 }}>
                <Skeleton width={130} height={44} borderRadius={11} />
                <Skeleton width={130} height={44} borderRadius={11} />
                <Skeleton width={44} height={44} borderRadius={8} />
            </View>

            {/* Financial Section Skeleton */}
            <View className="flex-row items-center justify-between mt-8 px-6">
                <View className="items-center flex-1">
                    <Skeleton width={80} height={12} borderRadius={4} style={{ marginBottom: 6 }} />
                    <Skeleton width={60} height={18} borderRadius={6} />
                </View>
                <View className="items-center flex-1">
                    <Skeleton width={80} height={12} borderRadius={4} style={{ marginBottom: 6 }} />
                    <Skeleton width={60} height={18} borderRadius={6} />
                </View>
                <View className="items-center flex-1">
                    <Skeleton width={80} height={12} borderRadius={4} style={{ marginBottom: 6 }} />
                    <Skeleton width={60} height={18} borderRadius={6} />
                </View>
            </View>

            {/* Stats Section Skeleton */}
            <View className="flex-row items-center justify-between mt-8 px-4 py-4 bg-gray-800/30 rounded-2xl mx-4">
                {[1, 2, 3, 4].map((i) => (
                    <View key={i} className="items-center flex-1">
                        <Skeleton width={30} height={20} borderRadius={4} style={{ marginBottom: 4 }} />
                        <Skeleton width={50} height={12} borderRadius={4} />
                    </View>
                ))}
            </View>

            {/* Tabs Skeleton */}
            <View className="flex-row items-center justify-around mt-8 px-4 border-b border-gray-10 pb-2">
                <Skeleton width={60} height={32} borderRadius={8} />
                <Skeleton width={60} height={32} borderRadius={8} />
                <Skeleton width={60} height={32} borderRadius={8} />
            </View>

            {/* Post Skeletons */}
            <View className="px-4 mt-4">
                <PostSkeleton />
                <PostSkeleton />
            </View>
        </ScrollView>
    );
});

ProfileSkeleton.displayName = 'ProfileSkeleton';

export default ProfileSkeleton;
