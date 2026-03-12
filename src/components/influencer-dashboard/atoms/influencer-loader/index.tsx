import React from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';

interface LoaderProps {
  color?: string;
  size?: 'small' | 'large' | number;
  background?: string;
}

const Loader: React.FC<LoaderProps> = ({ color = 'red', size = 'large', background = 'rgba(0,0,0,0.5)' }) => {
  return (
    <View style={[styles.container, { backgroundColor: background }]}>
      <ActivityIndicator color={color} size={size} />
    </View>
  );
};

export default Loader;

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
