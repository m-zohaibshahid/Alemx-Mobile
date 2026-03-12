import React, { memo, Fragment } from 'react';
import { View, Text } from 'react-native';
import ProfileHeader from './ProfileHeader';
import ProfileHeaderActions from './ProfileHeaderActions';
import ProfileActions from './ProfileActions';
import ProfileFinancialData from './ProfileFinancialData';
import ProfileStats from './ProfileStats';
import ProfileTabs from './ProfileTabs';
import PrivateProfileMessage from './PrivateProfileMessage';
import ProfileScreenAvatar from 'components/profile-screen-avatar';
import Title from 'components/typography/title';
import TextPrimary from 'components/typography/text-primary';
import StarFullIcon from 'assets/svgs/star.svg';

interface ProfileHeaderContainerProps {
  // Header props
  wallpaper?: string | null;
  profilePhoto?: string | null;
  username?: string | null;
  nickname?: string | null;
  description?: string | null;
  category?: any;
  // isStar?: boolean;
  totalStars?: number;
  onBackPress: () => void;
  onAvatarPress: () => void;

  // Header actions
  isOwner: boolean;
  isFollowing: boolean;
  blockedBy?: boolean;
  isPrivate?: boolean;
  onMenuPress: () => void;
  onNotificationPress: () => void;

  // Actions
  userId: string;
  messageText: string;
  isMessageNotAllowed: boolean;

  // Financial data
  isFinancialDataLoading: boolean;
  showTotalEarned?: boolean;
  isPeriorityMessage?: boolean;
  showBalance?: boolean;
  showLastMonthProfit?: boolean;
  allTimeProfit?: string | number | null;
  balanceUsd?: string | number | null;
  monthlyEarning?: string | number | null;
  formatTwoDecimals: (value?: string | number | null) => string;

  // Stats
  totalPosts?: number;
  followers?: number;
  followings?: number;
  totalLikes?: number;
  onStatsFollowersPress: () => void;
  onStatsFollowingsPress: () => void;
  onStatsPostsPress?: () => void;

  // Tabs
  selectedTabId: number;
  onTabPress: (tabId: number) => void;
  handleOpenSafetyTip: () => void;
}

const ProfileHeaderContainer = memo<ProfileHeaderContainerProps>(({
  wallpaper,
  profilePhoto,
  username,
  nickname,
  description,
  category,
  // isStar,
  totalStars,
  onBackPress,
  onAvatarPress,
  isOwner,
  isFollowing,
  blockedBy,
  isPrivate,
  onMenuPress,
  onNotificationPress,
  userId,
  messageText,
  isMessageNotAllowed,
  isFinancialDataLoading,
  showTotalEarned,
  showBalance,
  showLastMonthProfit,
  allTimeProfit,
  balanceUsd,
  monthlyEarning,
  formatTwoDecimals,
  totalPosts,
  followers,
  followings,
  totalLikes,
  onStatsFollowersPress,
  onStatsFollowingsPress,
  isPeriorityMessage,
  onStatsPostsPress,
  selectedTabId,
  onTabPress,
  handleOpenSafetyTip,
}) => {

  return (
    <View>
      <ProfileHeader
        wallpaper={wallpaper || undefined}
        onBackPress={onBackPress}
      />
      <View className='flex-row items-center justify-between pl-[12px] pr-[16px] py-[16px] absolute top-10 left-0 right-0'>
        <View />
        <ProfileHeaderActions
          isOwner={isOwner}
          isFollowing={isFollowing}
          blockedBy={blockedBy}
          isPrivate={isPrivate}
          onMenuPress={onMenuPress}
          onNotificationPress={onNotificationPress}
        />
      </View>
      <View className='mt-[-60px] rounded-tl-[50px] bg-[#131420] rounded-tr-[50px]'>
        <ProfileScreenAvatar
          onPress={onAvatarPress}
          category={category}
          imageUrl={profilePhoto || undefined}
          className={`border-4 rounded-full mt-[-50px] ${category === 'GRAY' ? 'border-gray-400' :
            category === 'GREEN' ? 'border-green-500' :
              category === 'RED' ? 'border-red-500' :
                category === 'PURPLE' ? 'border-purple-500' : 'border-gray-400'
            }`}
        />
        <View className='flex-row gap-2 items-center justify-center'>
          <View>
            <Title className='text-2xl text-center mt-10'>
              {username}
            </Title>
          </View>
       
        {(totalStars || 0) > 0 && (
          <View
            style={{
              width: 60,
              height: 24,
              borderRadius: 17,
              borderWidth: 1,
              borderColor: 'rgba(246, 181, 30, 0.5)',
              backgroundColor: 'rgba(246, 181, 30, 0.05)',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 4,
              marginLeft: 8,
          
            }}
            className=' top-5'
          >
            <StarFullIcon
              color="rgba(246, 181, 30, 1)"
              width={11.67}
              height={11.67}
            />
            <Text
              style={{
                fontFamily: 'Inter',
                fontWeight: '500',
                fontSize: 13,
                lineHeight: 18.2,
                textAlign: 'center',
                color: 'rgba(246, 181, 30, 1)',
              }}
            >
              {totalStars}
            </Text>
          </View>
        )}
        </View>
        <TextPrimary className='text-center text-[#FFFFFFCC] text-[15px] font-normal font-int-regular mb-1'>
          @{nickname}
        </TextPrimary>
        {description && (
          <Text className='font-int-medium text-xs text-center text-gray-5 mt-1 px-4'>
            {description}
          </Text>
        )}
        {!isOwner && !blockedBy && (
          <Fragment>
            <ProfileActions
              userId={userId}
              username={username ?? ''}
              nickname={nickname}
              profilePhoto={profilePhoto}
              isFollowing={isFollowing}
              isMessageNotAllowed={isMessageNotAllowed}
              isPrivate={isPrivate ?? false}
              messageText={messageText}
              isPeriorityMessage={isPeriorityMessage}
              handleOpenSafetyTip={handleOpenSafetyTip}
            />
            {isFinancialDataLoading ? (
              <ProfileFinancialData
                isLoading={true}
                showTotalEarned={!!showTotalEarned}
                showBalance={!!showBalance}
                showLastMonthProfit={!!showLastMonthProfit}
                allTimeProfit={allTimeProfit}
                balanceUsd={balanceUsd}
                monthlyEarning={monthlyEarning}
                formatTwoDecimals={formatTwoDecimals}
              />
            ) : (
              <ProfileFinancialData
                isLoading={false}
                showTotalEarned={!!showTotalEarned}
                showBalance={!!showBalance}
                showLastMonthProfit={!!showLastMonthProfit}
                allTimeProfit={allTimeProfit}
                balanceUsd={balanceUsd}
                monthlyEarning={monthlyEarning}
                formatTwoDecimals={formatTwoDecimals}
              />
            )}
          </Fragment>
        )}
        {!blockedBy && (
          <ProfileStats
            totalPosts={totalPosts}
            followers={followers}
            followings={followings}
            totalLikes={totalLikes}
            onFollowersPress={onStatsFollowersPress}
            onFollowingsPress={onStatsFollowingsPress}
            onPostsPress={onStatsPostsPress}
          />
        )}
        {!isPrivate && !blockedBy ? (
          <ProfileTabs
            selectedTabId={selectedTabId}
            onTabPress={onTabPress}
          />
        ) : (
          <PrivateProfileMessage
            username={username || undefined}
            blockedBy={blockedBy}
            isPrivate={!!isPrivate}
          />
        )}
      </View>
    </View>
  );
});

ProfileHeaderContainer.displayName = 'ProfileHeaderContainer';

export default ProfileHeaderContainer;

