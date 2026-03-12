import React, { useState, useEffect, useCallback } from "react";
import { View, Text, TouchableOpacity, Switch, ScrollView, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import IconButton from "components/icon-button";
import { useNavigation, useFocusEffect } from "@react-navigation/native";

// Icons
import BackIcon from "assets/svgs/backArrowIcon.svg";
import ArrowRight from "assets/svgs/arrow-right-icon.svg";
import EyeIcon from "assets/svgs/security-icon.svg";
import MessageIcon from "assets/svgs/dialog-icon.svg";
import RepostIcon from "assets/svgs/upload-icon.svg";
import ShareIcon from "assets/svgs/shareIcon.svg";
import FriendIcon from "assets/svgs/user-friend-icon.svg";
import HiddenIcon from "assets/svgs/eye-closed.svg";
import SaveIcon from "assets/svgs/download-icon.svg";

// API
import { usePrivacySettings, mapAPIToUIValue, PrivacyVisibility } from "services/privacy/use-privacy-settings";
import ScreenHeader from "components/screen-header";
import { getHiddenAuthors } from "services/posts/bookmarks-post";

const StorySettingsScreen = () => {
  const navigation = useNavigation();
  const [hiddenAuthors, setHiddenAuthors] = useState<number>(0);
  const [isLoadingAuthors, setIsLoadingAuthors] = useState<boolean>(false);
  // ✅ API hook
  const { data: privacyData, isLoading, refetch } = usePrivacySettings();

  const fetchHiddenAuthors = async () => {
    try {
      setIsLoadingAuthors(true);
      const response = await getHiddenAuthors();
      if (response.data) {
        setHiddenAuthors(response.data.length);
      } else {
        setHiddenAuthors(0);
      }
    } catch (error) {
      console.error("Error fetching hidden authors:", error);
      setHiddenAuthors(0);
    } finally {
      setIsLoadingAuthors(false);
    }
  };
  useEffect(() => {
    fetchHiddenAuthors()
  }, [])

  // ✅ Local state
  const [storySettings, setStorySettings] = useState<{
    view: PrivacyVisibility;
    reply: PrivacyVisibility;
    repost: PrivacyVisibility;
    share: PrivacyVisibility;
    closeFriends: number;
    hiddenAuthors: number;
    saveToDevice: boolean;
  }>({
    view: "Everyone" as PrivacyVisibility,
    reply: "Everyone" as PrivacyVisibility,
    repost: "Everyone" as PrivacyVisibility,
    share: "Everyone" as PrivacyVisibility,
    closeFriends: 0,
    hiddenAuthors: 0,
    saveToDevice: false,
  });
  

  // ✅ Refetch when screen focuses
  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch])
  );

  // ✅ Update local state when API data changes
 useEffect(() => {
  if (!privacyData?.data) return;

  const api = privacyData.data;

  console.log("HidenUser_____", api.stories_view_privacy_default);

  setStorySettings({
    view: api.stories_view_privacy_default,
    reply: api.stories_reply_privacy_default,
    repost: api.stories_repost_privacy_default,
    share: api.stories_share_privacy_default,
    closeFriends: api.selected_friends?.length || 0,
    hiddenAuthors: hiddenAuthors || 0,
    saveToDevice: api.auto_save_stories_default ?? false,
  });

}, [privacyData]); // 👈 THIS IS THE FIX


  console.log("storySettings.view======", storySettings);

  // ✅ Handlers
  const handleSettingPress = (id: string) => {
    switch (id) {
      case "view":
        navigation.navigate("ViewStory", {
          settingId: "view",
          title: "Who can view my stories",
          currentValue: storySettings.view,
          onValueChange: (newVal: string) =>
            setStorySettings((p) => ({ ...p, view: newVal })),
        });
        break;

      case "reply":
        navigation.navigate("ReplyStory", {
          settingId: "reply",
          title: "Who can reply to my stories",
          currentValue: storySettings.reply,
          onValueChange: (newVal: string) =>
            setStorySettings((p) => ({ ...p, reply: newVal })),
        });
        break;

      case "repost":
        navigation.navigate("RepostStory", {
          settingId: "repost",
          title: "Who can repost my stories",
          currentValue: storySettings.repost,
          onValueChange: (newVal: string) =>
            setStorySettings((p) => ({ ...p, repost: newVal })),
        });
        break;

      case "share":
        navigation.navigate("ShareStory", {
          settingId: "share",
          title: "Who can share my stories",
          currentValue: storySettings.share,
          onValueChange: (newVal: string) =>
            setStorySettings((p) => ({ ...p, share: newVal })),
        });
        break;

      case "closeFriends":
        navigation.navigate('AddSelectedFriends');
        // navigation.navigate("FriendsStory", {
        //   settingId: "closeFriends",
        //   title: "Close friends",
        //   currentValue: storySettings.closeFriends,
        //   onValueChange: (newVal: number) =>
        //     setStorySettings((p) => ({ ...p, closeFriends: newVal })),
        // });
        break;

      case "hiddenAuthors":
        (navigation as any).navigate('MyProfile', {
          screen: 'HiddenAuthors'
        });
        break;

      default:
        break;
    }
  };


  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-[#131420]" edges={["bottom", "left", "right"]}>
        <ScreenHeader title="Stories settings" textStyles="text-xl font-int-bold text-center" />
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#FF6B35" />
          <Text className="text-gray-400 text-base mt-4">Loading story settings...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-[#131420]" edges={["top", "bottom", "left", "right"]}>
      {/* Header */}
      <View className="flex-row items-center justify-between px-4 py-3">
        <IconButton onPress={() => navigation.goBack()} className="w-10 h-10 items-center justify-center">
          <BackIcon width={20} height={20} />
        </IconButton>
        <Text className="text-[20px] font-int-medium text-white">Stories settings</Text>
        <View className="w-10" />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* PRIVACY */}
        <Section title="PRIVACY">
          <SettingItem
            icon={<EyeIcon width={20} height={20} />}
            title="Who can view my stories"
            subtitle={mapAPIToUIValue(storySettings.view)}
            onPress={() => handleSettingPress("view")}
          />
          <Divider />
          <SettingItem
            icon={<MessageIcon width={20} height={20} />}
            title="Who can reply to my stories"
            subtitle={mapAPIToUIValue(storySettings.reply)  }
            onPress={() => handleSettingPress("reply")}
          />
          <Divider />
          <SettingItem
            icon={<RepostIcon width={20} height={20} />}
            title="Who can repost my stories"
            subtitle={mapAPIToUIValue(storySettings.repost)}
            onPress={() => handleSettingPress("repost")}
          />
          <Divider />
          <SettingItem
            icon={<ShareIcon width={20} height={20} />}
            title="Who can share my stories"
            subtitle={mapAPIToUIValue(storySettings.share)}
            onPress={() => handleSettingPress("share")}
          />
        </Section>
        {/* Close Friends */} <View className="mt-3"> <View className="bg-[#1b1f33] mx-4 rounded-xl overflow-hidden border border-[#272b45]">
          <SettingItem
            icon={<FriendIcon width={20} height={20} />}
            title="Close friends"
            subtitle={`${storySettings.closeFriends} people`}
            onPress={() => handleSettingPress("closeFriends")}
          />
        </View> </View>
        {/* MY FEED */}
        <Section title="MY FEED">
          <SettingItem
            icon={<HiddenIcon width={20} height={20} />}
            title="Authors I've hidden"
            subtitle={`${storySettings.hiddenAuthors} authors`}
            onPress={() => handleSettingPress("hiddenAuthors")}
          />
        </Section>

        {/* MORE OPTIONS */}
        <Section title="MORE OPTIONS">
          <SettingItem
            icon={<SaveIcon width={20} height={20} />}
            title="Save to device"
            subtitle="Published stories will be automatically saved to your device."
            toggleValue={storySettings.saveToDevice}
            onToggle={(val) =>
              setStorySettings((p) => ({ ...p, saveToDevice: val }))
            }
          />
        </Section>

        <View className="h-10" />
      </ScrollView>
    </SafeAreaView>
  );
};

/* --- Subcomponents --- */
const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <View className="mt-6">
    <Text className="text-gray-400 text-xs uppercase tracking-wider px-5 mb-2">
      {title}
    </Text>
    <View className="bg-[#1b1f33] mx-4 rounded-xl overflow-hidden border border-[#272b45]">
      {children}
    </View>
  </View>
);

const SettingItem = ({
  icon,
  title,
  subtitle,
  toggleValue,
  onToggle,
  onPress,
}: {
  icon?: React.ReactNode;
  title: string;
  subtitle?: string;
  toggleValue?: boolean;
  onToggle?: (val: boolean) => void;
  onPress?: () => void;
}) => (
  <TouchableOpacity
    activeOpacity={0.8}
    onPress={onPress}
    className="flex-row items-center justify-between px-5 py-4"
  >
    <View className="flex-row items-center flex-1">
      <View className="w-7 items-center justify-center mr-3 opacity-90">{icon}</View>
      <View className="flex-1">
        <Text className="text-white text-base font-medium">{title}</Text>
        {subtitle && (
          <Text className="text-gray-400 text-xs mt-1 leading-4">{subtitle}</Text>
        )}
      </View>
    </View>

    {onToggle ? (
      <Switch
        value={toggleValue}
        onValueChange={onToggle}
        thumbColor={toggleValue ? "#6366f1" : "#ccc"}
        trackColor={{ false: "#3a3d58", true: "#4f46e5" }}
      />
    ) : (
      <ArrowRight width={20} height={20} />
    )}
  </TouchableOpacity>
);

const Divider = () => <View className="h-px bg-[#272b45]" />;

export default StorySettingsScreen;
