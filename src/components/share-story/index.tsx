import React, { useState } from "react";
import { View, Text, TouchableOpacity, } from "react-native";
import CloseIcoe from "assets/svgs/close.svg";
import EyeIconn from 'assets/svgs/security-icon.svg'
import UsersIcon from 'assets/svgs/user-group-icon.svg';
import UserFriendIcon from 'assets/svgs/user-friend-icon.svg';
import StyledSheetModal from "components/styled/bottom-sheet";
import StyledSheetView from "components/styled/bootom-view";
import { BottomSheetModal } from "@gorhom/bottom-sheet";
import { useNavigation } from "@react-navigation/native";

interface shareBottomSheetProps {
  ref: React.RefObject<BottomSheetModal | null>;
  onPressPublish?: () => void;
}

function ShareBottomSheet({ ref, onPressPublish }: shareBottomSheetProps) {
  const navigation = useNavigation();
  const [selected, setSelected] = useState("everyone");
  const handleAddPeopleClick = () => {
    ref?.current?.dismiss();

    navigation.navigate('addPeople', {
      settingId: 'storiesView',
      settingTitle: "Don't show story to",
      mode: 'PRIVACY_BLOCKED_USERS_SETTING'
    });
  };

  return (
    <>
      <StyledSheetModal
        ref={ref}
        index={0}
        handleComponent={null}
      >
        <StyledSheetView className='bg-[#101014] rounded-16 px-6 pt-6 pb-12'>
          {/* Close Button */}
          <View className="flex-row justify-between items-center mb-5">
            <TouchableOpacity onPress={ref?.current?.dismiss} className="w-8 h-8 rounded-full bg-[#1A1A1E] justify-center items-center">
              <CloseIcoe />
            </TouchableOpacity>
            <Text className="absolute left-1/2 -translate-x-1/2 text-white text-[20px] font-int-medium">
              Share with
            </Text>
          </View>
          {/* Share Options */}
          <View className="space-y-5 ">
            {[
              { key: "everyone", label: "Everyone", icon: <EyeIconn /> },
              { key: "followers", label: "Followers", icon: <UsersIcon /> },
              { key: "close", label: "Close friends", sub: "6 people", icon: <UserFriendIcon /> },
            ].map((item) => (
              <TouchableOpacity
                key={item.key}
                onPress={() => setSelected(item.key)}
                className="flex-row justify-between items-center my-3"
              >
                <View className="flex-row items-center ">
                  {/* Text placeholder for icon */}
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

                {/* Radio Indicator */}
                <View
                  className={`w-5 h-5 rounded-full border-2 justify-center items-center ${selected === item.key ? "border-[#E44555]" : "border-gray-600"
                    }`}
                >
                  {selected === item.key && (
                    <View className="w-3 h-3 bg-[#E44555] rounded-full" />
                  )}
                </View>
              </TouchableOpacity>
            ))}
          </View>

          {/* Divider */}
          <View className="border-t border-[#1E1E22] my-6" />

          {/* Don’t show to */}
          <View className="space-y-2">
            <Text className="text-lm-secondary text-sm font-int-regular">DON’T SHOW TO</Text>
            <TouchableOpacity onPress={handleAddPeopleClick} className="flex-row items-center space-x-2 mt-1" >
              <Text className="text-white text-lg mx-3 ">＋</Text>
              <Text className="text-white text-base font-int-regular">Add people</Text>
            </TouchableOpacity>
          </View>

          {/* Publish Button */}
          <TouchableOpacity onPress={() => {
            ref?.current?.dismiss();
            onPressPublish()

          }} className="bg-[#C94555] mt-8 py-3.5 rounded-2xl">
            <Text className="text-white text-center font-semibold text-base">
              Publish
            </Text>
          </TouchableOpacity>
        </StyledSheetView>
      </StyledSheetModal>
    </>
  );
}

export default ShareBottomSheet;
