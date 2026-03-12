import React, { memo } from 'react';
import { FlatList, TouchableOpacity, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { SafeAreaView } from 'react-native-safe-area-context';
import type { Category, CategoryListScreenProps } from 'types/report';
import ScreenHeader from 'components/screen-header';

const CategoryItem = memo(({
  item,
  onPress
}: {
  item: Category;
  onPress: () => void;
}) => (
  <TouchableOpacity
    className="bg-[#1E1E2A] p-4 rounded-xl mb-3"
    onPress={onPress}
  >
    <Text className="text-white text-lg font-semibold">{item.title}</Text>
    <Text className="text-gray-400 text-sm">{item.description}</Text>
  </TouchableOpacity>
));

CategoryItem?.displayName = 'CategoryItem';

const CategoryListScreen = ({
  categories,
  screenTitle,
  onSelectCategory,
  navigationRoute = "ReportDetail"
}: CategoryListScreenProps) => {
  const navigation = useNavigation<any>();

  const handleCategoryPress = (category: Category) => {
    if (onSelectCategory) {
      onSelectCategory(category);
    } else {
      navigation.navigate(navigationRoute, { category });
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#0F0F1A]" edges={['top']}>
      <ScreenHeader title={screenTitle} />
      <View className="flex-1 px-4">
        <FlatList
          data={categories}
          keyExtractor={(item, index) => item?.id?.toString() ?? `category-${index}`}
          renderItem={({ item }) => (
            <CategoryItem item={item} onPress={() => handleCategoryPress(item)} />
          )}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingVertical: 16 }}
          removeClippedSubviews
          initialNumToRender={8}
          maxToRenderPerBatch={8}
          windowSize={10}
          getItemLayout={(_, index) => ({
            length: 80,
            offset: 80 * index,
            index,
          })}
        />
      </View>
    </SafeAreaView>
  );
};

export default memo(CategoryListScreen);
