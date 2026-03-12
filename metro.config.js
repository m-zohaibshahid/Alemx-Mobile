// Use Expo's metro config as a base (helps with Expo packages). Preserve nativewind and svg
// transformer settings.
const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');
const path = require('path');

const config = getDefaultConfig(__dirname);

// Ensure svg transformer + sourceExts/assetExts adjustments remain
config.transformer = config.transformer || {};
config.transformer.babelTransformerPath = require.resolve('react-native-svg-transformer');

config.resolver = config.resolver || {};
config.resolver.assetExts = (config.resolver.assetExts || []).filter(ext => ext !== 'svg');
config.resolver.sourceExts = [...(config.resolver.sourceExts || []), 'svg'];

module.exports = withNativeWind(config, {
  input: './global.css',
  configPath: path.resolve(__dirname, 'tailwind.config.js')
});
