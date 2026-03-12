import React, { RefObject, useCallback, useMemo } from 'react';
import { View, Text, TouchableOpacity, Dimensions } from 'react-native';
import { BottomSheetModal, BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import QRCodeStyled from 'react-native-qrcode-styled';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import useUser from 'store/user';
import UserAvatar from 'components/avatar/user';
import useReferralLink from 'services/user/use-referral-link';
import ShareLinks from 'components/shareLinks';
import { Platform } from 'react-native';
// Icons
import CloseIcon from 'assets/svgs/close.svg';
import { ScrollView } from 'react-native-gesture-handler';

const ProfileQr = ({ sheetRef }: { sheetRef: RefObject<BottomSheetModal> }) => {
  const user = useUser(state => state.user);
  const { data: referralData, isLoading } = useReferralLink({
    user_id: user?.user_id ?? ''
  });
  const profileShareLink = referralData?.data?.url ?? null;
  const insets = useSafeAreaInsets();
  const screenHeight = Dimensions.get('window').height;
  // Use 70% of screen height for comfortable viewing
  const sheetHeight =Platform.OS === 'android' ? screenHeight * 0.8 : screenHeight * 0.7;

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

  if (!profileShareLink || isLoading) return null;

  return (
    <BottomSheetModal
      ref={sheetRef}
      snapPoints={snapPoints}
      backdropComponent={renderBackdrop}
      enablePanDownToClose={true}
      enableDynamicSizing={false}
      // Disable bottom sheet content panning so internal lists/scrollviews
      // (including the horizontal share links) get full control of gestures.
      enableContentPanningGesture={false}
      backgroundStyle={{ backgroundColor: '#151515', borderRadius: 32 }}
      handleComponent={null}
    >
      <View className="flex-1 px-4" style={{ paddingBottom: insets.bottom }}>
        {/* Header with Close Icon */}
        <View className="flex-row items-center justify-between mt-6 mb-2 px-2">
          <TouchableOpacity
            onPress={handleCloseSheet}
            className="w-8 h-8 rounded-full bg-[#2A2B39] items-center justify-center"
          >
            <CloseIcon width={12} height={12} color="white" />
          </TouchableOpacity>
          <Text className="text-white text-[17px] font-semibold">Share profile</Text>
          <View className="w-8" />
        </View>

        {/* QR Section */}
        <View className="items-center mt-2">
          <View className="bg-[#1A1B29] p-9 rounded-[32px] items-center justify-center relative shadow-lg shadow-black/50">
            <View className="bg-white p-2 rounded-[20px] overflow-hidden">
              <QRCodeStyled
                data={profileShareLink}
                style={{ backgroundColor: 'white' }}
                padding={0}
                size={200}
                color="#FF2E63"
                outerEyesOptions={{ topLeft: { borderRadius: 12 }, topRight: { borderRadius: 12 }, bottomLeft: { borderRadius: 12 } }}
                innerEyesOptions={{ borderRadius: 6 }}
              />
            </View>

            {/* Avatar Overlay - kept small so QR stays scannable */}
            <View className="absolute inset-0 items-center justify-center pointer-events-none">
              <View className="p-1 bg-white rounded-full">
                <View className="w-10 h-10 rounded-full overflow-hidden bg-gray-200">
                  <UserAvatar
                    category={user?.category as any}
                    className="w-full h-full"
                    source={{ uri: user?.profile_photo }}
                  />
                </View>
              </View>
            </View>
          </View>

          {/* Text below QR Code */}
          <Text className="text-[#8F9098] text-[15px] text-center mt-6 mb-6 font-medium font-inter">
            Point your camera at{'\n'}the QR code
          </Text>
        </View>

        {/* ShareLinks Component */}
        <ScrollView>
          <View className="flex-1 pb-10">
            <ShareLinks
              referralLink={profileShareLink}
              handleCloseSheet={handleCloseSheet}
              title="" // Suppress duplicate title
            />
          </View>
        </ScrollView>
      </View>
    </BottomSheetModal>
  );
};

export default ProfileQr;
