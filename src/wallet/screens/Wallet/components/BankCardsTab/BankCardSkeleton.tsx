import React from 'react';
import { View, Dimensions, StyleSheet } from 'react-native';
import Svg, { Defs, LinearGradient, Stop, Rect } from 'react-native-svg';
import Skeleton from 'components/skeleton';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type BankCardSkeletonProps = {
    width?: number;
    height?: number;
};

export const BankCardSkeleton: React.FC<BankCardSkeletonProps> = ({
    width = SCREEN_WIDTH * 0.9,
    height = (SCREEN_WIDTH * 0.9) / 1.6,
}) => {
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
                {/* Top Row - Logo and Virtual Badge */}
                <View style={styles.topRow}>
                    <Skeleton width={90} height={25} borderRadius={4} />
                    <Skeleton width={70} height={32} borderRadius={18} />
                </View>

                {/* Card Number Section */}
                <View style={styles.cardNumberSection}>
                    <Skeleton width={80} height={8} borderRadius={4} />
                    <View style={styles.cardNumberRow}>
                        <Skeleton width={200} height={20} borderRadius={4} />
                    </View>
                </View>

                {/* Bottom Row - Expiry, CVV, and Visa */}
                <View style={styles.bottomRow}>
                    <View style={styles.detailsContainer}>
                        <View style={styles.detailColumn}>
                            <Skeleton width={60} height={8} borderRadius={4} />
                            <Skeleton width={50} height={14} borderRadius={4} style={{ marginTop: 6 }} />
                        </View>
                        <View style={[styles.detailColumn, styles.cvvColumn]}>
                            <Skeleton width={30} height={8} borderRadius={4} />
                            <Skeleton width={40} height={14} borderRadius={4} style={{ marginTop: 6 }} />
                        </View>
                    </View>
                    <View style={styles.visaContainer}>
                        <Skeleton width={60} height={20} borderRadius={4} />
                    </View>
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
    cardNumberSection: {
        marginTop: 8,
    },
    cardNumberRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 6,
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
    visaContainer: {
        justifyContent: 'flex-end',
        alignItems: 'flex-end',
    },
});

export default BankCardSkeleton;
