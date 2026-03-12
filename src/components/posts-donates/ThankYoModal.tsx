import React, { forwardRef, useCallback, useEffect, useMemo } from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet } from 'react-native';
import type { ForwardedRef } from 'react';
import { BottomSheetBackdropProps, BottomSheetModal, BottomSheetView } from '@gorhom/bottom-sheet';
import CloseSvg from 'assets/svgs/close.svg';
import PostStar from 'assets/svgs/post_star.svg';
import { useCrossmintBalances } from 'wallet/useCrossmintWalletApi';
import SheetBackrop from 'components/bottom-sheets/sheet-backdrop';

interface ThankYouSheetProps {
  recipientName?: string;
  amount?: string | number;
  symbol?: string;
  recipientImage?: string | null;
  onClose?: () => void;
  UsdcImage?: any;
}

function ThankYouSheet(
  {
    recipientName = 'User',
    amount = 0,
    symbol = 'USDT',
    recipientImage,
    onClose,
    UsdcImage,
  }: ThankYouSheetProps,
  ref: ForwardedRef<BottomSheetModal>
) {
  const initial = recipientName?.trim()?.[0]?.toUpperCase?.() || 'U';
  const { refetch } = useCrossmintBalances();

  const snapPoints = useMemo(() => ['56%'], []);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => <SheetBackrop {...props} />,
    []
  );

  const handleClose = () => {
    onClose?.();
    refetch();
  };

  return (
    <BottomSheetModal
      ref={ref}
      snapPoints={snapPoints}
      onDismiss={onClose}
      handleComponent={null}
      backgroundStyle={{ backgroundColor: '#131420' }}
      handleIndicatorStyle={{ backgroundColor: '#555' }}
      backdropComponent={renderBackdrop}
    >
      <BottomSheetView style={styles.container}>
        <View style={styles.starTopLeft}>
          <PostStar width={90} height={90} />
        </View>

        <View style={styles.starMiddleLeft}>
          <PostStar width={200} height={200} />
        </View>

        <View style={styles.closeButtonContainer}>
          <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
            <CloseSvg width={18} height={18} />
          </TouchableOpacity>
        </View>

        <View style={styles.starTopRight}>
          <PostStar width={180} height={180} />
        </View>

        <View style={styles.starMiddleRight}>
          <PostStar width={180} height={180} />
        </View>

        <View style={styles.contentContainer}>
          <View style={styles.avatarContainer}>
            {recipientImage ? (
              <Image source={{ uri: recipientImage }} style={styles.avatarImage} />
            ) : (
              <Text style={styles.avatarText}>{initial}</Text>
            )}
          </View>

          {recipientImage && UsdcImage && (
            <View style={styles.UsdcImage}>
              <Image source={UsdcImage} style={{ width: 30, height: 30 }} />
            </View>
          )}

          <Text style={styles.thankYouText}>Thank you!</Text>

          <Text style={styles.donationText}>
            You've donated{"\n"}
            {amount} {symbol} to {recipientName}!
          </Text>

          <View style={styles.starNearAvatar}>
            <PostStar width={80} height={80} />
          </View>
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity onPress={handleClose} style={styles.okayButton}>
            <Text style={styles.okayButtonText}>Okay</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.starBottomRight}>
          <PostStar width={80} height={80} />
        </View>

        <View style={styles.starBottomFarRight}>
          <PostStar width={140} height={140} />
        </View>

        <View style={styles.starBottomLeft}>
          <PostStar width={50} height={50} />
        </View>

        <View style={styles.starBottomLeftSmall}>
          <PostStar width={80} height={80} />
        </View>

        <View style={styles.starBottomLeftFar}>
          <PostStar width={120} height={120} />
        </View>

        <View style={styles.spacer} />
      </BottomSheetView>
    </BottomSheetModal>
  );
}

export default forwardRef(ThankYouSheet);

const styles = StyleSheet.create({
  container: {
    paddingTop: 20,
    backgroundColor: '#131420',
    flex: 1,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
  },
  starTopLeft: {
    position: 'absolute',
    left: 30,
    top: 20,
    opacity: 0.95,
  },
  starMiddleLeft: {
    position: 'absolute',
    left: 0,
    top: 80,
    opacity: 0.95,
  },
  closeButtonContainer: {
    alignItems: 'center',
    marginBottom: 8,
  },
  closeButton: {
    position: 'absolute',
    left: 10,
    top: -6,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  starTopRight: {
    position: 'absolute',
    right: 10,
    top: -40,
    opacity: 0.95,
  },
  starMiddleRight: {
    position: 'absolute',
    right: -40,
    top: 40,
    opacity: 0.95,
  },
  contentContainer: {
    alignItems: 'center',
    marginTop: 60,
  },
  avatarContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 3,
    borderColor: '#FF4D64',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  avatarText: {
    color: 'white',
    fontSize: 40,
    fontWeight: '700',
  },
  thankYouText: {
    color: 'white',
    fontSize: 32,
    fontWeight: '600',
    marginTop: 24,
  },
  donationText: {
    color: 'white',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 10,
  },
  starNearAvatar: {
    position: 'absolute',
    right: -10,
    top: -70,
    opacity: 0.95,
  },
  buttonContainer: {
    paddingHorizontal: 15,
    marginBottom: 40,
  },
  okayButton: {
    width: 280,
    marginTop: 28,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    backgroundColor: '#1F2230',
    alignSelf: 'center',
  },
  okayButtonText: {
    color: 'white',
    fontWeight: '700',
  },
  starBottomRight: {
    position: 'absolute',
    right: 2,
    bottom: 150,
    opacity: 0.95,
  },
  starBottomFarRight: {
    position: 'absolute',
    right: -68,
    bottom: 50,
    opacity: 0.95,
  },
  starBottomLeft: {
    position: 'absolute',
    left: -18,
    bottom: 120,
    opacity: 0.95,
  },
  starBottomLeftSmall: {
    position: 'absolute',
    left: 0,
    bottom: 50,
    opacity: 0.95,
  },
  starBottomLeftFar: {
    position: 'absolute',
    left: -50,
    bottom: -10,
    opacity: 0.95,
  },
  spacer: {
    height: 8,
  },
  UsdcImage: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 6,
    borderColor: '#131420',
    position: 'absolute',
    top: 60,
    right: 150,
    zIndex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#131420'
  },
});
