import React, { useState, useEffect, useRef, useMemo } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { useNavigation } from "@react-navigation/native";
import CloseIcoe from "assets/svgs/close.svg";
import EyeIconn from "assets/svgs/security-icon.svg";
import UsersIcon from "assets/svgs/user-group-icon.svg";
import UserFriendIcon from "assets/svgs/user-friend-icon.svg";
import PlusIcon from "assets/svgs/plus.svg";
import StyledSheetModal from "components/styled/bottom-sheet";
import StyledSheetView from "components/styled/bootom-view";
import { BottomSheetModal } from "@gorhom/bottom-sheet";
import IconButton from "components/icon-button";
import { useRefectchStoryPrivacy, useUpdateStoryPrivacySettings } from "services/stories/get-story-privacy-settings";
interface StoryPrivacyModalProps {
    ref: React.RefObject<BottomSheetModal | null>;
    storyId: string;
    onApply?: () => void;
    onDismiss?: () => void;
    isSheetOpen: boolean;
    setSelectedPrivacyOption?: (option: "everyone" | "followers" | "close" | "selected" | "nobody" | "Add people") => void;
    isrelease?: boolean;
}

const privacyToAPI = {
    everyone: "EVERYONE",
    followers: "FOLLOWERS",
    close: "CLOSE_FRIENDS",
    selected: "SELECTED_FRIENDS",
    nobody: "NOBODY",
    "Add people": "SELECTED_FRIENDS", 
};

const apiToPrivacy = {
    EVERYONE: "everyone",
    FOLLOWERS: "followers",
    CLOSE_FRIENDS: "close",
    SELECTED_FRIENDS: "selected",
    NOBODY: "nobody",
};

export default function StoryPrivacyModal({
    ref,
    storyId,
    onApply,
    onDismiss,
    isSheetOpen,
    setSelectedPrivacyOption,
    isrelease
}: StoryPrivacyModalProps) {
    const navigation = useNavigation<any>();
    
    // Use ref to track if we've already fetched to prevent infinite loops
    const hasFetchedRef = useRef(false);
    const prevIsSheetOpenRef = useRef(false);
    
    // Only enable query when sheet opens (not on every state change)
    const shouldEnableQuery = useMemo(() => {
      const isOpening = isSheetOpen && !prevIsSheetOpenRef.current;
      prevIsSheetOpenRef.current = isSheetOpen;
      
      if (isOpening && !hasFetchedRef.current && !!storyId) {
        hasFetchedRef.current = true;
        return true;
      }
      
      // Reset fetch flag when sheet closes
      if (!isSheetOpen) {
        hasFetchedRef.current = false;
      }
      
      // Only refetch if sheet is open and we haven't fetched yet
      return isSheetOpen && !hasFetchedRef.current && !!storyId;
    }, [isSheetOpen, storyId]);
    
    const { data, refetchStoryPrivacySettings } = useRefectchStoryPrivacy(storyId, shouldEnableQuery);

    const [selected, setSelected] =
        useState<"everyone" | "followers" | "close" | "selected" | "nobody" | "Add people">(
            "everyone"
        );
    
    /* ---------------- LOAD INITIAL API DATA ---------------- */
    useEffect(() => {
        if (data?.data?.view_privacy) {
            const mapped =
                apiToPrivacy[data.data.view_privacy as keyof typeof apiToPrivacy];
            if (mapped) {
            setSelected(mapped as any);
                // Also update parent component's state when data loads
                if (setSelectedPrivacyOption) {
                    setSelectedPrivacyOption(mapped as any);
                }
            }
        }
    }, [data, setSelectedPrivacyOption]);

    const updatePrivacy = useUpdateStoryPrivacySettings(storyId);

    const handleAddPeopleClick = () => {
        ref?.current?.dismiss();
        
        // Navigate to Add People screen for blocking users from viewing story
        navigation.navigate('addPeople', {
            settingId: 'storiesView',
            settingTitle: "Don't show story to",
            mode: 'PRIVACY_BLOCKED_USERS_SETTING'
        });
    };

    const handleSave = () => {
        if (!isrelease) {
            setSelectedPrivacyOption?.(selected);
             ref?.current?.dismiss();
              onApply?.();
        } else {
            const payload = {
                privacy_settings: {
                    view_privacy: privacyToAPI[selected],
                    reply_privacy: privacyToAPI[selected],
                    repost_privacy: privacyToAPI[selected],
                    share_privacy: privacyToAPI[selected],
                    use_global_privacy: true,
                },
            };
            
            updatePrivacy.mutate(
                payload,
                {
                    onSuccess: async (response) => {
                        // Refetch to get updated data
                        await refetchStoryPrivacySettings();
                        // Update the UI state with the new privacy option (use the selected value)
                        // Map the selected value to the format expected by the button
                        const privacyValue = selected === "close" ? "close friends" : selected;
                        setSelectedPrivacyOption?.(selected);
                        ref?.current?.dismiss();
                        onApply?.();
                    },
                    onError: (error) => {
                        console.error('Privacy update failed:', error);
                    }
                }
            );
        }
    };

    return (
        <StyledSheetModal ref={ref} index={0} handleComponent={null} onDismiss={onDismiss}>
            <StyledSheetView className="bg-[#131420] rounded-16 px-6 pt-6 pb-12">
                {/* HEADER */}
                <View className="flex-row items-center justify-center mb-5 relative">
                    <IconButton
                        onPress={() => ref?.current?.dismiss()}
                        className="w-8 h-8 rounded-full bg-[#1A1A1E] justify-center items-center absolute top-0 left-0"
                    >
                        <CloseIcoe />
                    </IconButton>

                    <View className="items-center">
                        <Text className="text-white text-[20px] font-int-medium">
                            Privacy
                        </Text>
                        <Text className="text-gray-400 text-sm mt-1 text-center">
                            Choose who can see your story
                        </Text>
                    </View>
                </View>

                {/* OPTIONS - Main Privacy Options */}
                <View className="space-y-3">
                    {[
                        { key: "everyone", label: "Everyone", icon: <EyeIconn /> },
                        { key: "followers", label: "Followers", icon: <UsersIcon /> },
                        {
                            key: "close",
                            label: "Close friends",
                            sub: "",
                            icon: <UserFriendIcon />,
                        },
                    ].map((item) => (
                        <TouchableOpacity
                            key={item.key}
                            onPress={() => setSelected(item.key as any)}
                            className="flex-row justify-between items-center my-2"
                        >
                            <View className="flex-row items-center">
                                <Text className="text-white text-lg mx-3">{item.icon}</Text>
                                <View>
                                    <Text className="text-white text-base font-medium">
                                        {item.label}
                                    </Text>
                                    {item.sub && (
                                        <Text className="text-gray-400 text-sm mt-0.5">
                                            {item.sub}
                                        </Text>
                                    )}
                                </View>
                            </View>

                            <View
                                className={`w-5 h-5 rounded-full border-2 justify-center items-center ${selected === item.key
                                    ? "border-[#E44555]"
                                    : "border-gray-600"
                                    }`}
                            >
                                {selected === item.key && (
                                    <View className="w-3 h-3 bg-[#E44555] rounded-full" />
                                )}
                            </View>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Show "Add people" option for both published stories (isrelease) and new stories (publishing) */}
                <View className="w-full h-[1px] bg-gray-800 my-5" />
                <Text className="text-gray-400 text-sm font-int-medium mb-4">
                    DON'T SHOW TO
                </Text>

                <TouchableOpacity
                    onPress={handleAddPeopleClick}
                    className="flex-row items-center justify-between py-3"
                >
                    <View className="flex-row items-center">
                        <View className="w-8 h-8 rounded-full bg-[#1A1A1E] justify-center items-center mr-3">
                            <PlusIcon width={18} height={18} />
                        </View>
                        <Text className="text-white text-base font-medium">
                            Add people
                        </Text>
                    </View>
                </TouchableOpacity>

                {/* SAVE BUTTON */}
                <TouchableOpacity
                    onPress={handleSave}
                    disabled={updatePrivacy.isPending}
                    className="w-full mt-8 h-12 bg-[#E44555] rounded-xl justify-center items-center"
                >
                    <Text className="text-white text-base font-int-medium">
                        {updatePrivacy.isPending ? "Saving..." : "Apply"}
                    </Text>
                </TouchableOpacity>
            </StyledSheetView>
        </StyledSheetModal>
    );
}
