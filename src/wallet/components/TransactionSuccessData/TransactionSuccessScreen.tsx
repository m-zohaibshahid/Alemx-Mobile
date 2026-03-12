import React, { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ToastAndroid, Platform } from 'react-native';
import Clipboard from '@react-native-clipboard/clipboard';
import CopyIcon from 'assets/svgs/copy.svg';
import { useNavigation } from '@react-navigation/native';
import BackArrow from 'assets/svgs/close.svg';
import { WalletRoute } from 'wallet/navigation/constants';
import ShareIcon from 'assets/svgs/shareIcon.svg';
import Divider from 'components/influencer-dashboard/atoms/divider';
import ViewShot from 'react-native-view-shot';
import Share from 'react-native-share';
import { useCrossmintBalances } from 'wallet/useCrossmintWalletApi';

const SuccessIcon = () => (
  <View style={styles.iconContainer}>
    <View style={styles.iconOuterCircle}>
      <View style={styles.iconCircle}>
        <Text style={styles.iconCheck}>✓</Text>
      </View>
    </View>
  </View>
);

type TransactionSuccessScreenProps = {
  amount?: string;
  recipient?: string;
  recipientId?: string;
  orderId?: string;
  paymentMethod?: string;
  paidWith?: string;
  walletAddress?: string;
  source?: 'WithdrawDetails' | 'TransferDetails';
  onSendAnother?: () => void;
};

const TransactionSuccessScreen = ({
  amount = '250 USDT',
  recipient = 'Ahamd Palestine (Ahmed Khries)',
  recipientId = '475400034',
  orderId = '416426614060834816',
  paymentMethod = 'On-chain Transfer',
  paidWith = '250 USDT',
  walletAddress,
  source = 'TransferDetails',
  onSendAnother,
}: TransactionSuccessScreenProps) => {
  const navigation = useNavigation();
  const viewShotRef = useRef(null);
  const { refetch } = useCrossmintBalances();

  useEffect(() => {
    refetch();
  }, [refetch]);

  const handleShareReceipt = async () => {
    try {
      const uri = await viewShotRef.current?.capture?.({ format: 'png', quality: 0.9 });
      console.log('Screenshot URI:', uri);
      if (!uri) throw new Error('Screenshot failed');
      await Share.open({
        url: uri,
        type: 'image/png',
        failOnCancel: false,
      });
    } catch (error) {
      console.log('Share error:', error);
      if (Platform.OS === 'android') {
        ToastAndroid.show('Failed to share receipt', ToastAndroid.SHORT);
      }
    }
  };

  const handleNavigation = () => {
    if (source === 'WithdrawDetails') {
      navigation.navigate('BottomTabs', {
        screen: 'WalletStack',
        params: { screen: WalletRoute.Withdraw },
      });
    } else {
      navigation.navigate('BottomTabs', {
        screen: 'WalletStack',
        params: { screen: WalletRoute.TransferUser },
      });
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <TouchableOpacity
        style={styles.shareButtonTopLeft}
        onPress={handleShareReceipt}
        activeOpacity={0.7}
      >
        <ShareIcon width={28} height={28} />
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.navigate('BottomTabs', {
          screen: 'WalletStack',
          params: { screen: WalletRoute.Wallet }
        })}
        activeOpacity={0.7}
      >
        <BackArrow width={28} height={28} />
      </TouchableOpacity>
      <ViewShot ref={viewShotRef} style={{ flex: 1 }} options={{ format: 'png', quality: 0.9 }}>
        <View style={styles.container}>
          <SuccessIcon />
          {source === 'WithdrawDetails' ? (
            <>
              <Text style={styles.amount}>Withdraw Completed</Text>
              <Text style={styles.amount}>{paidWith.toUpperCase()}</Text>
              <Text style={styles.recipientNote}>
                The recipient can check the balance in their wallet
              </Text>
              <Divider marginTop={4} />
              <View style={styles.infoBox}>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Wallet Address:</Text>
                  <Text style={styles.walletAddress}>
                    {walletAddress
                      ? `${walletAddress.slice(0, 6)}************${walletAddress.slice(-4)}`
                      : '-'}
                  </Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Paid With</Text>
                  <Text style={styles.infoValue}>{paidWith}</Text>
                </View>
              </View>
            </>
          ) : (
            <>
              <Text style={styles.successText}>Payment Successful</Text>
              <Text style={styles.amount}>{paidWith}</Text>
              <Text style={styles.recipientNote}>
                The recipient can check the balance in their wallet
              </Text>
              <Divider marginTop={4} />
              <View style={styles.infoBox}>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>To</Text>
                  <Text style={styles.infoValue}>{recipient}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Payment Method</Text>
                  <Text style={styles.infoValue}>{paymentMethod?.toUpperCase() || '-'}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Paid With</Text>
                  <Text style={styles.infoValue}>{paidWith}</Text>
                </View>
              </View>
            </>
          )}
          <Divider marginTop={4} />
          <TouchableOpacity style={styles.button} onPress={handleNavigation} activeOpacity={0.7}>
            <Text style={styles.buttonText}>Send Another Transaction</Text>
          </TouchableOpacity>
        </View>
      </ViewShot>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#181A2A',
    alignItems: 'center',
    padding: 24,
    justifyContent: 'flex-start',
    paddingTop: 160,
  },
  shareButtonTopLeft: {
    position: 'absolute',
    top: 60,
    left: 25,
    zIndex: 10,
    padding: 6,
  },
  backButton: {
    position: 'absolute',
    top: 60,
    right: 25,
    zIndex: 10,
    padding: 6,
  },
  iconContainer: {
    marginBottom: 24,
  },
  iconOuterCircle: {
    width: 95,
    height: 95,
    borderRadius: 47.5,
    borderWidth: 2,
    borderColor: '#23b451',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#23b451ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCheck: {
    color: '#fff',
    fontSize: 48,
    fontWeight: 'bold',
  },
  successText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '600',
    marginBottom: 8,
  },
  amount: {
    color: '#fff',
    fontSize: 30,
    fontWeight: 'bold',
    marginBottom: 8,
    marginTop: 4,
  },
  recipientNote: {
    color: '#aeafb7ff',
    fontSize: 14,
    marginBottom: 24,
    textAlign: 'center',
    marginTop: 6,
  },
  infoBox: {
    width: '100%',
    backgroundColor: '#181A2A',
    borderRadius: 16,
    paddingVertical: 20,
    marginBottom: 32,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
    marginBottom: 4,
  },
  infoLabel: {
    color: '#A0A3B1',
    fontSize: 15,
  },
  infoValue: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '500',
  },
  walletAddress: {
    width: 250,
    color: '#fff',
    fontSize: 15,
    fontWeight: '500',
    textAlign: 'right',
  },
  infoSubValue: {
    color: '#A0A3B1',
    fontSize: 13,
    marginBottom: 12,
    textAlign: 'right',
  },
  promoBox: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 10,
    padding: 12,
    marginTop: 16,
    alignItems: 'center',
  },
  promoText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '500',
  },
  button: {
    backgroundColor: '#D6334E',
    borderRadius: 8,
    paddingVertical: 16,
    paddingHorizontal: 32,
    alignItems: 'center',
    width: '100%',
    marginTop: 32,
  },
  buttonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: 'bold',
  },
  shareButton: {
    backgroundColor: '#D6334E',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    width: '100%',
    marginTop: 16,
  },
  shareButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shareIcon: {
    marginRight: 10,
  },
  shareButtonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: 'bold',
  },
});

export default TransactionSuccessScreen;
