import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import TickIcon from 'assets/svgs/TickMark.svg';
import Button from 'components/button';

interface UserAsset {
  id: number;
  symbol: string;
  amount: string;
  usdValue: string;
  icon: string;
}

interface AssetsScreenProps {
  userAssets: UserAsset[];
  isWaiverChecked: boolean;
  onToggleWaiver: () => void;
  onFinalDelete: () => void;
}

const AssetsScreen: React.FC<AssetsScreenProps> = ({ 
  userAssets, 
  isWaiverChecked, 
  onToggleWaiver, 
  onFinalDelete 
}) => {
  return (
    <View className="flex-1 px-5 pt-8">
      <Text className="text-white text-lg font-semibold mb-6">
        You have the following assets:
      </Text>
      
      {/* Scrollable Assets List */}
      <ScrollView 
        className="flex-1" 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: 10, paddingBottom: 20 }}
      >
        {userAssets.length > 0 ? (
          userAssets.map((asset) => (
            <View 
              key={asset.id} 
              className="bg-gray-800 rounded-2xl px-4 py-4 flex-row items-center justify-between mb-3 w-full"
            >
              <View className="flex-row items-center">
                <View className={`w-10 h-10 rounded-full items-center justify-center mr-3 ${
                  asset.symbol === 'BTC' ? 'bg-orange-500' : 
                  asset.symbol === 'USDT' ? 'bg-teal-500' : 
                  'bg-blue-500'
                }`}>
                  <Text className="text-white text-lg font-bold">{asset.icon}</Text>
                </View>
                <View>
                  <Text className="text-white text-base font-medium">
                    {asset.amount} {asset.symbol}
                  </Text>
                </View>
              </View>
              <Text className="text-white text-base font-medium">
                ~${asset.usdValue.replace('.', ',')}
              </Text>
            </View>
          ))
        ) : (
          <View className="flex-1 items-center justify-center py-20">
            <Text className="text-gray-400 text-lg font-medium">
              No assets found
            </Text>
            <Text className="text-gray-500 text-sm mt-2 text-center">
              You don't have any assets in your account
            </Text>
          </View>
        )}
      </ScrollView>
      
      {/* Fixed bottom section with checkbox + button */}
      <View className="bg-[#191B2A] px-0 py-4 border-gray-700">
        {/* Waiver Checkbox */}
        <View className="flex-row items-start mb-4">
          <TouchableOpacity 
            onPress={onToggleWaiver} 
            activeOpacity={0.8}
            className={`w-5 h-5 rounded-[6px] mr-3 mt-1 items-center justify-center border ${
              isWaiverChecked ? 'bg-[#E63855] border-red-500' : 'border-gray-400'
            }`}
          >
            {isWaiverChecked && (
              <TickIcon width={12} height={12} />
            )}
          </TouchableOpacity>
          <Text className="text-gray-300 flex-1 leading-5 font-[13px] ">
            I waive all rights to any remaining funds and release Binance from any claims, now or in the future, arising from closing my account and any loss of balance.
          </Text>
        </View>
        
        {/* Delete Account Button */}
        <Button 
          onPress={onFinalDelete} 
          variant={isWaiverChecked ? "primary" : "secondary"}
          size="medium"
          className={`rounded-xl ${isWaiverChecked ? 'bg-orange-600' : 'bg-gray-800'}`}
          disabled={!isWaiverChecked}
        >
          Delete account
        </Button>
      </View>
    </View>
  );
};

export default AssetsScreen;
