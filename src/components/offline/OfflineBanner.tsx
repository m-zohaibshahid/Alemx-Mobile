import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Animated, Platform, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import NetInfo from '@react-native-community/netinfo';
import CloseIcon from 'assets/svgs/close.svg';

interface Props {
  isVisible: boolean; // true means offline
}

const OfflineBanner: React.FC<Props> = ({ isVisible }) => {
  const { bottom } = useSafeAreaInsets();
  const translateY = useRef(new Animated.Value(250)).current;
  
  const [showBanner, setShowBanner] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [hasReportedOnline, setHasReportedOnline] = useState(!isVisible);

  useEffect(() => {
    if (isVisible) {
      // Offline transition
      setHasReportedOnline(false);
      setShowBanner(true);
      Animated.spring(translateY, {
        toValue: 0,
        useNativeDriver: true,
        friction: 8,
        tension: 50,
      }).start();
    } else {
      // Possible reconnect
      setHasReportedOnline(true);
      
      // If the banner was already showing, keep it for a confirmation moment
      if (showBanner) {
        const timer = setTimeout(() => {
          Animated.timing(translateY, {
            toValue: 250,
            duration: 400,
            useNativeDriver: true,
          }).start(() => setShowBanner(false));
        }, 3000);
        return () => clearTimeout(timer);
      }
    }
  }, [isVisible]);

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    try {
      const state = await NetInfo.fetch();
      if (state.isConnected) {
        setHasReportedOnline(true);
        Animated.timing(translateY, {
          toValue: 250,
          duration: 400,
          useNativeDriver: true,
        }).start(() => setShowBanner(false));
      }
    } catch (e) {
      console.warn('[OfflineBanner] Refresh failed:', e);
    } finally {
      setIsRefreshing(false);
    }
  };

  if (!showBanner) return null;

  return (
    <Animated.View 
      style={[
        styles.container, 
        { 
          bottom: bottom + 16,
          transform: [{ translateY }]
        }
      ]}
    >
      <View 
        style={[
          styles.content, 
          hasReportedOnline && styles.contentOnline
        ]}
      >
        <View 
          style={[
            styles.indicator, 
            hasReportedOnline && styles.indicatorOnline
          ]} 
        />
        <View className="flex-1 mr-2">
          <Text style={styles.text} numberOfLines={1}>
            {!hasReportedOnline 
              ? "You're offline. Check connection." 
              : "Back online! Connection restored."}
          </Text>
        </View>

        {!hasReportedOnline && (
          <TouchableOpacity 
            onPress={handleManualRefresh} 
            disabled={isRefreshing}
            className="bg-white/10 px-2.5 py-1.5 rounded-lg mr-2"
          >
            {isRefreshing ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text className="text-white text-xs font-bold uppercase tracking-wider">Retry</Text>
            )}
          </TouchableOpacity>
        )}

        <TouchableOpacity 
          onPress={() => setShowBanner(false)}
          className="p-1 opacity-60"
        >
          <CloseIcon width={12} height={12} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 12,
    right: 12,
    zIndex: 999999,
  },
  content: {
    backgroundColor: '#1C1C1E',
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 10,
  },
  contentOnline: {
    borderColor: 'rgba(52, 199, 89, 0.4)',
    backgroundColor: '#1E2B23',
  },
  indicator: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FF453A',
    marginRight: 12,
  },
  indicatorOnline: {
    backgroundColor: '#32D74B',
  },
  text: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: -0.2,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Inter-Medium',
  },
});

export default OfflineBanner;
