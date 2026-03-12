import React from 'react';
import { View } from 'react-native';

import MyAssetCard from './asset-card';
import { WALLET_ASSETS_DATA } from 'lib/constants/wallet-assets';


function MyWalletAssets() {
  // const renderAsset = useCallback(({ item }: { item: WalletAssetType }) => {
  //   return <MyAssetCard asset={item} />
  // }, []);

  return (
    <>
        {/* <Headline>
          My Assets
        </Headline>
        <TouchableOpacity className='flex-row items-center'>
          <TextPrimary className='mr-1'>
            View all
          </TextPrimary>
          <ArrowRightIcon />
        </TouchableOpacity> */}
        <View className='my-5 mr-5'>
          <MyAssetCard
            asset={WALLET_ASSETS_DATA[0]!}
          />
          {/* <FlashList
            data={WALLET_ASSETS_DATA}
            renderItem={renderAsset}
            estimatedItemSize={176}
            horizontal
            bounces={false}
            showsHorizontalScrollIndicator={false}
          /> */}
        </View>
    </>
  );
}

export default MyWalletAssets;
