import React, { useRef, useState, useEffect } from "react";
import { View, Text, TouchableOpacity, Animated } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import FastImage from "react-native-fast-image";
import SaveConfirmation from "components/save-confirmation";
import CloseIcon from "assets/svgs/close.svg";
import SelectIcon from "assets/svgs/slection-icon.svg";
import ShareIcon from "assets/svgs/shareIcon.svg";
import UserIcon from "assets/svgs/User.svg";
import StoryMenu from "components/story-menu"; // ✅ after fixing tsconfig paths
import { StoryStackParamList } from "types/navigation";
import DeleteStoryModal from "components/delete-story";
import IconButton from "components/icon-button";
import { BottomSheetModal } from "@gorhom/bottom-sheet";
import DonateModal from "components/posts-donates/DonateModal";
import useAppConfig from "store/useAppConfig";

const MyPublishScreen: React.FC = () => {
  const navigation = useNavigation<StoryStackParamList>();
  const { configs } = useAppConfig();
  const progressAnim = useRef(new Animated.Value(0)).current;
  const [showStoryMenu, setShowStoryMenu] = useState<boolean>(false);
  const [showSaveConfirmation, setShowSaveConfirmation] = useState<boolean>(false);
  const [deleteStory, setDeleteStory] = useState<boolean>(false);
  const donateSheetRef = useRef<BottomSheetModal>(null);

  const handleDontateSheet = () => {
    console.log("Donate Sheet Opened");
    donateSheetRef.current?.present();
  }
  const handleSelection = () => {
    setShowStoryMenu(!showStoryMenu);
  }
  const handleStatusNavigation = () => {
    console.log("Navigate to Status Story________");
    // Passing the specific hardcoded image URL used in this screen
    navigation.navigate('StatusStory', { 
      storyId: 'mock-story-id',
      imageUrl: "https://images.unsplash.com/photo-1503023345310-bd7c1de61c7d"
    });
  }

  const handleSave = () => {
    // Logic to save story to device
    setShowStoryMenu(false);
    setShowSaveConfirmation(true);
    setTimeout(() => {
      setShowSaveConfirmation(false);
    }, 2000); // Hide confirmation after 2 seconds
  }
  const handleNavigation = () => {
    // Logic to navigate to story settings
    navigation.navigate('StorySetting');
    setShowStoryMenu(false);
  }

  const handleDelete = () => {
    setDeleteStory(true);
    setShowStoryMenu(false);

  }


  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: 1,
      duration: 7000,
      useNativeDriver: false,
    }).start();
  }, [progressAnim]);

  return (
    <SafeAreaView className="flex-1 bg-[#131420]" edges={["top", "bottom"]}>
      <View className="flex-1 relative">
        {/* Background Image */}
        <View className="w-full h-[90%] rounded-20 overflow-hidden">
          <FastImage
            source={{
              uri: "https://images.unsplash.com/photo-1503023345310-bd7c1de61c7d",
            }}
            className="w-full h-full absolute"
            resizeMode={FastImage.resizeMode.cover}
          />
        </View>

        {/* Progress Bar */}
        <View className="flex-row justify-between absolute top-4 left-0 right-0 px-4">
          {[0, 1, 2].map((_, i) => (
            <View
              key={i}
              className="flex-1 h-[2px] bg-gray-700 mx-[2px] rounded-full overflow-hidden"
            >
              <Animated.View
                className="h-full bg-white"
                style={{
                  width:
                    i === 0
                      ? progressAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: ["0%", "100%"],
                      })
                      : "100%",
                  opacity: i === 0 ? 1 : 0.3,
                }}
              />
            </View>
          ))}
        </View>

        {/* Header */}
        <View className="absolute top-10 px-4 w-full flex-row justify-between items-center">
          <View className="flex-row items-center">
            <FastImage
              source={{
                uri: "https://randomuser.me/api/portraits/men/44.jpg",
              }}
              className="w-[18px] h-[18px] rounded-full"
            />
            <View className="ml-2 flex-row items-center">
              <Text className="text-white font-normal text-sm">Your story</Text>
              <Text className="text-gray-400 text-xs mx-2">2 hr</Text>
            </View>
          </View>

          <View className="flex-row items-center space-x-5">
            <TouchableOpacity onPress={handleSelection} className="mx-4">
              <SelectIcon width={20} height={20} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <CloseIcon width={20} height={20} />
            </TouchableOpacity>
          </View>
        </View>
        {/* Story Menu */}
        {
          showStoryMenu && <StoryMenu onSettings={handleNavigation} onSave={handleSave} onDelete={handleDelete} />
        }
        {
          showSaveConfirmation && <SaveConfirmation />
        }
        {
          deleteStory && <DeleteStoryModal setDeleteStory={setDeleteStory} />
        }
        {/* Floating Share Icon */}
        <IconButton className="absolute bottom-28 right-6 rounded-full">
          <ShareIcon width={24} height={24} />
        </IconButton>

        {/* Bottom Action Bar */}
        <View className="flex-row-reverse w-full justify-between items-center">
          <IconButton onPress={handleStatusNavigation} className="bg-black rounded-lg justify-center items-center w-44 h-[44px] mx-5 mt-3">
            <Text className="text-white text-[15px] font-normal">Statistic</Text>
          </IconButton>

          <IconButton onPress={handleDontateSheet} className="rounded-lg flex-row justify-center items-center w-44 h-[44px] mx-5 mt-3">
            <UserIcon width={18} height={18} />
            <Text className="text-white text-[15px] font-normal ml-2">
              Everyone
            </Text>
          </IconButton>
        </View>
      </View>

      <DonateModal
        ref={donateSheetRef}
        recipientName={'hi'}
        recipientUserId={"sdfsf"}
        recipientImage={""}
      />
    </SafeAreaView>
  );
};

export default MyPublishScreen;
