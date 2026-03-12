import React, { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, Image, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import EyeIcon from "assets/svgs/security-icon.svg";
import MessageIcon from "assets/svgs/message-icon.svg";
import ShareIcon from "assets/svgs/shareIcon.svg";
import HeartIcon from "assets/svgs/heart.svg";
import BackArrow from "assets/svgs/arrow-left.svg";
import MenueIcon from "assets/svgs/list-heart-icon.svg";
import { useStoryAnalytics } from "services/stories/analytics";
import { ErrorToast } from "react-native-toast-message";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import StyledFastImage from "components/styled/fast-image";
import { getOneStory } from "services/stories/get-one-story";
import StyledVideo from "components/styled/video";
import { isVideo } from "lib/utils/is-video";

export type RootStackParamList = {
  StoryStatsScreen: { storyId: string; imageUrl?: string; isVideo?: boolean };
};

export type StoryStatsScreenProps = NativeStackScreenProps<
  RootStackParamList,
  "StoryStatsScreen"
>;

type FilterType = 'ALL_TIME' | 'THIS_MONTH' | 'THIS_WEEK' | 'TODAY';

const StoryStatsScreen = ({ route }: StoryStatsScreenProps) => {
  const storyId: string | undefined = route?.params?.storyId;
  const imageUrl: string | undefined = route?.params?.imageUrl;
  const isVideoParam: boolean | undefined = route?.params?.isVideo;
  const navigation = useNavigation();
  const [selectedFilter, setSelectedFilter] = useState<FilterType>('THIS_WEEK');
  const [storyMedia, setStoryMedia] = useState<string | null>(imageUrl || null);

  useEffect(() => {
    const fetchStoryMedia = async () => {
      if (storyMedia) return; // Already have image

      if (!storyId) {
        // Fallback if no ID and no URL
        setStoryMedia(null);
        return;
      }

      try {
        const res = await getOneStory(storyId);
        if (res?.success && res.data) {
          const mediaUrl = 
            res.data.story_images?.[0]?.images?.image_url ||
            res.data.story_image || 
            res.data.image ||
            res.data.thumbnail ||
            res.data.shared_reel?.cover_url ||
            res.data.shared_reel?.content_url ||
            res.data.shared_post?.media?.[0]?.url || 
            res.data.content?.content?.uri || 
            res.data.content?.uri || 
            res.data.media_url || 
            res.data.url;
          
          if (mediaUrl) {
             setStoryMedia(mediaUrl);
          } 
        }
      } catch (e) {
        console.log('>>>>>>>>>>>>>>>>>>>error',e)
      }
    };
    fetchStoryMedia();
  }, [storyId, storyMedia]);

  const { data, isLoading, isError } = useStoryAnalytics(storyId!, selectedFilter);

  const stats = [
    { 
    icon: <EyeIcon width={20} height={20} />,
    label: "Views",
    value: data?.data?.total_views ?? 0
   },
    { icon: <HeartIcon width={20} height={20} />, 
    label: "Likes",
    value: data?.data?.total_likes ?? 0 },
    { icon: <MessageIcon width={20} height={20} />, 
    label: "Replies",
    value: data?.data?.total_comments ?? 0 },
    { icon: <ShareIcon width={20} height={20} />, 
    label: "Reposts",
    value: data?.data?.total_shares ?? 0 },
  ];
console.log('>>>>>>>>>>>>>>>>>>>imageurl',imageUrl)
  const filters: { label: string; value: FilterType }[] = [
    { label: 'ALL TIME', value: 'ALL_TIME' },
    { label: 'THIS MONTH', value: 'THIS_MONTH' },
    { label: 'THIS WEEK', value: 'THIS_WEEK' },
    { label: 'TODAY', value: 'TODAY' },
  ];

  const handleBack = () => navigation.goBack();
  const handleStoryStatus = () => {
    if (storyId) navigation.navigate("StoryStats" as any, { storyId });
  };

  return (
    <SafeAreaView className="flex-1 bg-[#0B0E1A] relative px-5 pt-2">
      {isError && <ErrorToast />}

      {/* Header */}
      <View className="flex-row justify-between items-center mb-4">
        <TouchableOpacity className="w-6 h-6" onPress={handleBack}>
          <BackArrow />
        </TouchableOpacity>
        <Text className="text-white text-lg font-semibold">Story stats</Text>
        <TouchableOpacity onPress={handleStoryStatus}>
          <MenueIcon />
        </TouchableOpacity>
      </View>

      {/* Background Image */}
      <Image
        source={require("assets/images/back-shaddow.png")}
        className="absolute -z-10 border-white-alpha rounded-24 w-full h-[500px]"
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 }}
      >
        {/* Story Preview */}
        <View className="items-center my-6 relative">
          {storyMedia && (isVideoParam !== undefined ? isVideoParam : isVideo(storyMedia)) ? (
            <View className="border border-white-alpha rounded-[30px] w-[134px] h-[240px] mb-14 overflow-hidden">
              <StyledVideo
                source={{ uri: storyMedia }}
                className="w-full h-full"
                resizeMode="cover"
                repeat
                muted
                controls={false}
                paused={true}
              />
            </View>
          ) : storyMedia ? (
            <StyledFastImage
              source={{ uri: storyMedia }}
              className="border border-white-alpha rounded-24 w-[134px] h-[240px] mb-14"
            />
          ) : (
            <View className="border border-white-alpha rounded-24 w-[134px] h-[240px] mb-14 bg-slate-800 items-center justify-center">
              <Text className="text-slate-400 text-xs">No Image...</Text>
            </View>
          )}
        </View>

        {/* Filter Buttons */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="mb-6"
          contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}
        >
          {filters.map((filter) => (
            <TouchableOpacity
              key={filter.value}
              onPress={() => setSelectedFilter(filter.value)}
              className={`px-4 py-2 rounded-lg ${
                selectedFilter === filter.value
                  ? 'bg-blue-600'
                  : 'bg-slate-800'
              }`}
            >
              <Text
                className={`text-sm font-medium ${
                  selectedFilter === filter.value
                    ? 'text-white'
                    : 'text-slate-400'
                }`}
              >
                {filter.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Stats Grid */}
        <View className="flex-row flex-wrap justify-between mb-10">
          {stats.map((item, index) => (
            <View
              key={index}
              className="w-[48%] h-[150px] rounded-24 justify-between bg-slate-900/80 p-4 mb-4"
            >
              <View className="w-10 h-10 bg-[#1C1D30] rounded-full items-center justify-center border border-white/10 mb-6">
                {item.icon}
              </View>
              <View>
                <Text className="text-slate-400 text-sm mb-1">{item.label}</Text>
                <Text className="text-white text-2xl font-bold">
                  {isLoading ? '...' : item.value.toLocaleString()}
                </Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default StoryStatsScreen;
