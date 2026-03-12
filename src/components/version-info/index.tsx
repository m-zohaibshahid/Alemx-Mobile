import React, { useState, useEffect } from 'react';
import { Text, View } from 'react-native';
import { getVersionString } from 'lib/utils/version';

interface VersionInfoProps {
  className?: string;
}

function VersionInfo({ className = '' }: VersionInfoProps) {
  const [version, setVersion] = useState<string>('');

  useEffect(() => {
    const loadVersion = async () => {
      try {
        const versionString = await getVersionString();
        setVersion(versionString);
      } catch (error) {
        console.error('Error loading version:', error);
        setVersion('v0.0.1 (1) - Unknown');
      }
    };

    loadVersion();
  }, []);

  if (!version) {
    return null;
  }

  return (
    <View className={`${className}`}>
      <View>
        <Text className='text-white text-xs font-medium'>{version}</Text>
      </View>
    </View>
  );
}

export default VersionInfo;
