import React from 'react';
import { View } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import type { RootStackScreenProps } from 'types/navigation';
import ChooseToken from 'components/posts-donates/ChooseToken';

type RouteProps = RootStackScreenProps<'ChooseToken'>;

function ChooseTokenScreen() {
  const route = useRoute<RouteProps['route']>();
  const navigation = useNavigation<RouteProps['navigation']>();
  const { selectedSymbol, onSelect, onCancel } = route.params || {};

  return (
    <View style={{ flex: 1, backgroundColor: 'rgba(19, 20, 32, 1)' }}>
      <ChooseToken
        // @ts-ignore reuse component
        selectedSymbol={selectedSymbol}
        onSelect={(symbol: string) => {
          onSelect?.(symbol);
          navigation.goBack();
        }}
        onCancel={() => {
          onCancel?.();
        }}
      />
    </View>
  );
}

export default ChooseTokenScreen;


