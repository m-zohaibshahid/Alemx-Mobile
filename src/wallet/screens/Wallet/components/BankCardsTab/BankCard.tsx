import React, { FC } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Svg, { Defs, LinearGradient, Stop, Rect } from 'react-native-svg';
import VisaIcon from 'assets/svgs/visa.svg';
import CopyIcon from 'assets/svgs/copy.svg';
import AlemxLogo from 'assets/svgs/logo.svg';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type BankCardProps = {
  cardNumber: string;
  expiryDate: string;
  cvv: string;
  isVirtual?: boolean;
  hideDetails?: boolean;
  width?: number;
  height?: number;
  userName?: string;
  brand?: string;
};

export const BankCard: FC<BankCardProps> = ({
  cardNumber,
  expiryDate,
  cvv,
  isVirtual = true,
  hideDetails = false,
  width = SCREEN_WIDTH * 0.9,
  height = (SCREEN_WIDTH * 0.9) / 1.6,
  userName = 'Card Holder',
}) => {
  const maskedCardNumber = hideDetails
    ? '•••• •••• •••• ••••'
    : cardNumber;
  const maskedCvv = hideDetails ? '•••' : cvv;
  const maskedExpiry = hideDetails ? '••/••' : expiryDate;

  return (
    <View style={[styles.cardContainer, { width, height }]}>
      <Svg style={StyleSheet.absoluteFill} width={width} height={height}>
        <Defs>
          <LinearGradient id="cardGradient" x1="0%" y1="100%" x2="100%" y2="0%">
            <Stop offset="0%" stopColor="#0D0D1A" />
            <Stop offset="20%" stopColor="#141428" />
            <Stop offset="40%" stopColor="#2A1428" />
            <Stop offset="60%" stopColor="#4A1428" />
            <Stop offset="80%" stopColor="#7A1428" />
            <Stop offset="100%" stopColor="#901428" />
          </LinearGradient>
        </Defs>
        <Rect
          x="0"
          y="0"
          width={width}
          height={height}
          rx={14}
          ry={14}
          fill="url(#cardGradient)"
        />
        <Rect
          x="0.5"
          y="0.5"
          width={width - 1}
          height={height - 1}
          rx={14}
          ry={14}
          fill="none"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth="1"
        />
      </Svg>
      <View style={styles.cardContent}>
        <View style={styles.topRow}>
          <AlemxLogo width={90} height={25} />
          {isVirtual && (
            <View style={styles.virtualBadge}>
              <Text style={styles.virtualText}>Virtual</Text>
            </View>
          )}
        </View>
        {hideDetails ? (
          <View style={styles.userNameSection}>
            <Text style={styles.userNameText}>{userName}</Text>
          </View>
        ) : (
          <>
            <View style={styles.cardNumberSection}>
              <Text style={styles.labelText}>CARD NUMBER</Text>
              <View style={styles.cardNumberRow}>
                <Text style={styles.cardNumberText}>{cardNumber}</Text>
                <View style={{ paddingLeft: 10 }}>
                  <CopyIcon width={18} height={18} stroke="rgba(255, 255, 255, 0.5)" />
                </View>
              </View>
            </View>
            <View style={styles.bottomRow}>
              <View style={styles.detailsContainer}>
                <View style={styles.detailColumn}>
                  <Text style={styles.labelText}>EXPIRY DATE</Text>
                  <View style={styles.detailValueRow}>
                    <Text style={styles.detailValueText}>{expiryDate}</Text>
                  </View>
                </View>
                <View style={[styles.detailColumn, styles.cvvColumn]}>
                  <Text style={styles.labelText}>CVV</Text>
                  <View style={styles.detailValueRow}>
                    <Text style={styles.detailValueText}>{cvv}</Text>
                    <CopyIcon width={16} height={16} stroke="rgba(255, 255, 255, 0.5)" />
                  </View>
                </View>
              </View>
            </View>
          </>
        )}
        {/* Visa icon always visible */}
        <View style={styles.visaContainerAbsolute}>
          <VisaIcon width={60} height={20} />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.5,
    shadowRadius: 24,
    elevation: 15,
  },
  cardContent: {
    flex: 1,
    padding: 22,
    paddingTop: 20,
    paddingBottom: 20,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  virtualBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  virtualText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
    letterSpacing: 0.3,
  },
  cardNumberSection: {
    marginTop: 8,
  },
  labelText: {
    color: 'rgba(255, 255, 255, 0.4)',
    fontSize: 8,
    fontWeight: '600',
    letterSpacing: 1.5,
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  cardNumberRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardNumberText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '500',
    letterSpacing: 2,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  detailsContainer: {
    flexDirection: 'row',
  },
  detailColumn: {
    marginRight: 32,
  },
  cvvColumn: {
    marginRight: 0,
  },
  detailValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  detailValueText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
    letterSpacing: 1,
  },
  visaContainer: {
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
  },
  visaContainerAbsolute: {
    position: 'absolute',
    bottom: 20,
    right: 22,
  },
  userNameSection: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'flex-start',
    paddingBottom: 20,
  },
  userNameText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 1,
    textAlign: 'left',
  },
});

export default BankCard;
