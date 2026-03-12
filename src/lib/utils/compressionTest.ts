import { compressImage, compressVideo, smartCompress, shouldCompress, getOptimalSettings } from './compression';

/**
 * Test compression functionality
 */
export const testCompression = async () => {
  try {
    console.log('🧪 Testing compression system...');
    
    // Test shouldCompress function
    const testUri = 'file://test.jpg';
    const compressionCheck = await shouldCompress(testUri, 5);
    console.log('📊 Compression check:', compressionCheck);
    
    // Test optimal settings
    const imageSettings = getOptimalSettings(10 * 1024 * 1024, 'image/jpeg');
    console.log('📊 Image settings:', imageSettings);
    
    const videoSettings = getOptimalSettings(50 * 1024 * 1024, 'video/mp4');
    console.log('📊 Video settings:', videoSettings);
    
    console.log('✅ Compression system test completed successfully');
    return true;
  } catch (error) {
    console.error('❌ Compression system test failed:', error);
    return false;
  }
};

export default testCompression;
