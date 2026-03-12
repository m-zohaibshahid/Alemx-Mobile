import React, { RefObject, useCallback, useMemo } from 'react';
import { View, Text, TouchableOpacity, Dimensions, ScrollView, Platform } from 'react-native';
import { BottomSheetModal, BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Clipboard from '@react-native-clipboard/clipboard';

import useUser from 'store/user';
import UserAvatar from 'components/avatar/user';
import ShareLinks from 'components/shareLinks';
import { showCopiedToast } from 'lib/utils/toast';
import useReferralLink from 'services/user/use-referral-link';

// Icons
import CloseIcon from 'assets/svgs/close.svg';
import LinkIcon from 'assets/svgs/copyLinkIcon.svg';

function ProfileReferralSheet({
  sheetRef
}: {
  sheetRef: RefObject<BottomSheetModal>;
}) {
  const user = useUser(state => state.user);
  const { data: referralData, isLoading } = useReferralLink();
  const referralLink = referralData?.data?.url;

  // Extract referral code from URL (last part after /)
  // Example: "https://alemx.app.link/50byPNyE9Yb" -> "50byPNyE9Yb"
  const referralCode = useMemo(() => {
    if (!referralLink) return '';
    const parts = referralLink.split('/');
    return parts[parts.length - 1] || '';
  }, [referralLink]);
  const insets = useSafeAreaInsets();
  const screenHeight = Dimensions.get('window').height;
  // Use 70% of screen height for comfortable viewing
  const sheetHeight = Platform.OS === 'android' ? screenHeight * 0.8 : screenHeight * 0.7;

  const snapPoints = useMemo(() => [sheetHeight], [sheetHeight]);

  const handleCloseSheet = useCallback(() => {
    sheetRef.current?.dismiss();
  }, []);

  const renderBackdrop = useCallback(
    (props: any) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.8}
        pressBehavior="close"
      />
    ),
    []
  );

  const handleCopyCode = useCallback(() => {
    if (!referralCode) {
      return;
    }
    Clipboard.setString(referralCode);
    showCopiedToast();
  }, [referralCode]);

  if (!referralLink || isLoading) return null;

  return (
    <BottomSheetModal
      ref={sheetRef}
      snapPoints={snapPoints}
      backdropComponent={renderBackdrop}
      enablePanDownToClose={true}
      enableDynamicSizing={false}
      enableContentPanningGesture={false}
      backgroundStyle={{ backgroundColor: '#151515', borderRadius: 32 }}
      handleComponent={null}
    >
      <View className="flex-1 px-4" style={{ paddingBottom: insets.bottom }}>
        <ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 24) + 24 }}
        >
          {/* Header with Close Icon */}
          <View className="flex-row items-center justify-between mt-6 mb-8 px-2">
            <TouchableOpacity
              onPress={handleCloseSheet}
              className="w-8 h-8 rounded-full bg-[#2A2B39] items-center justify-center"
            >
              <CloseIcon width={12} height={12} color="white" />
            </TouchableOpacity>
            <Text className="text-white text-[17px] font-semibold">Share referral code</Text>
            <View className="w-8" />
          </View>

          {/* Card Section */}
          <View className="items-center mt-4">
            {/* Avatar - same circle as My Profile (category border, no pink ring) */}
            <View className="w-[96px] h-[96px] mb-6">
              <UserAvatar
                category={user?.category as any}
                className="w-full h-full"
                source={{ uri: user?.profile_photo }}
              />
            </View>

            <Text className="text-[#8F9098] text-[15px] mb-2 font-inter">
              Referral code:
            </Text>

            <Text className="text-white text-[32px] font-bold mb-8 font-inter tracking-wider">
              {referralCode}
            </Text>

            <TouchableOpacity
              onPress={handleCopyCode}
              activeOpacity={0.8}
              className="bg-[#2A2B39] px-8 py-4 rounded-full mb-10 flex-row items-center justify-center min-w-[160px]"
              disabled={!referralCode}
              style={{ opacity: referralCode ? 1 : 0.5 }}
            >
              <LinkIcon width={18} height={18} color="white" />
              <Text className="text-white text-[15px] font-semibold ml-2">Copy code</Text>
            </TouchableOpacity>
          </View>

          {/* Share Buttons - extra padding so row is not cut off */}
          <View className="pb-6">
            <ShareLinks
              referralLink={referralLink}
              handleCloseSheet={handleCloseSheet}
              title=""
            />
          </View>
        </ScrollView>
      </View>
    </BottomSheetModal>
  );
}

export default ProfileReferralSheet;
