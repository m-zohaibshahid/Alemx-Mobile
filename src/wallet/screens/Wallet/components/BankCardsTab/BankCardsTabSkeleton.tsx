import React from 'react';
import { View, Dimensions, StyleSheet } from 'react-native';
import Skeleton from 'components/skeleton';
import BankCardSkeleton from './BankCardSkeleton';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH * 0.9;
const CARD_HEIGHT = CARD_WIDTH / 1.6;

const BankCardsTabSkeleton: React.FC = () => {
  return (
    <View style={styles.container}>
      {/* Balance section */}
      <View style={styles.balanceSection}>
        <Skeleton width={80} height={14} borderRadius={8} style={styles.balanceLabel} />
        <Skeleton width={180} height={28} borderRadius={10} />
      </View>

      {/* Card section */}
      <View style={styles.cardWrapper}>
        <BankCardSkeleton width={CARD_WIDTH} height={CARD_HEIGHT} />
      </View>

      {/* Divider */}
      <View style={styles.divider} />

      {/* Action buttons row */}
      <View style={styles.actionsRow}>
        <View style={styles.actionItem}>
          <Skeleton width={24} height={24} borderRadius={12} style={styles.actionIcon} />
          <Skeleton width={60} height={10} borderRadius={6} />
        </View>
        <View style={styles.actionItem}>
          <Skeleton width={24} height={24} borderRadius={12} style={styles.actionIcon} />
          <Skeleton width={60} height={10} borderRadius={6} />
        </View>
        <View style={styles.actionItem}>
          <Skeleton width={24} height={24} borderRadius={12} style={styles.actionIcon} />
          <Skeleton width={60} height={10} borderRadius={6} />
        </View>
      </View>

      {/* Search input */}
      <View style={styles.searchWrapper}>
        <Skeleton width={SCREEN_WIDTH - 40} height={44} borderRadius={22} />
      </View>

      {/* Transaction history label */}
      <View style={styles.txHeader}>
        <Skeleton width={140} height={12} borderRadius={8} />
      </View>

      {/* Transaction rows skeleton */}
      <View style={styles.txList}>
        {[0, 1, 2].map(key => (
          <View key={key} style={styles.txItem}>
            <Skeleton width={40} height={40} borderRadius={20} style={styles.txAvatar} />
            <View style={styles.txTextBlock}>
              <Skeleton width={160} height={12} borderRadius={8} style={styles.txTitle} />
              <Skeleton width={120} height={10} borderRadius={8} />
            </View>
            <Skeleton width={70} height={14} borderRadius={8} />
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingBottom: 30
  },
  balanceSection: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 20
  },
  balanceLabel: {
    marginBottom: 8
  },
  cardWrapper: {
    marginBottom: 24,
    borderRadius: 20,
    overflow: 'hidden',
    alignSelf: 'center',
    width: CARD_WIDTH,
    height: CARD_HEIGHT
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    opacity: 0.5,
    marginHorizontal: 24,
    marginBottom: 16
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 24
  },
  actionItem: {
    alignItems: 'center',
    marginHorizontal: 24
  },
  actionIcon: {
    marginBottom: 6
  },
  searchWrapper: {
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 20
  },
  txHeader: {
    marginBottom: 12,
    paddingHorizontal: 20
  },
  txList: {
    paddingHorizontal: 20
  },
  txItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10
  },
  txAvatar: {
    marginRight: 12
  },
  txTextBlock: {
    flex: 1
  },
  txTitle: {
    marginBottom: 6
  }
});

export default BankCardsTabSkeleton;

