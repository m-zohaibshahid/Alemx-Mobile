import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import DownloadIcon from 'assets/svgs/download-icon.svg';
import SettingIcon from 'assets/svgs/settings-minimalistic.svg';
import DeleteIcon from 'assets/svgs/delete-icon.svg';
import BellIcon from 'assets/svgs/bell_icon.svg';
import HideIcon from 'assets/svgs/hideAuthorIcon.svg'; // placeholder icon for hide author's stories
import NotInterestedIcon from 'assets/svgs/dislike-icon.svg'; // placeholder
import ReportIcon from 'assets/svgs/report-icon.svg'; // placeholder

interface StoryMenuProps {
  onTurnOnNotification?: () => void;
  onSave?: () => void;
  onHideAuthor?: () => void;
  onSettings?: () => void;
  onNotInterested?: () => void;
  onReport?: () => void;
  onDelete?: () => void;
  interaction?: boolean;
}

const StoryMenu: React.FC<StoryMenuProps> = ({
  onTurnOnNotification,
  onSave,
  onHideAuthor,
  onSettings,
  onNotInterested,
  onReport,
  onDelete,
  interaction
}) => {
  const renderButton = (
    onPress: () => void | undefined,
    Icon: React.ElementType,
    text: string,
    textColor: string = "#ffffff",
    borderBottom: boolean = true
  ) => (
    <TouchableOpacity
      className={`flex-row justify-between items-center py-[14px] px-4 ${borderBottom ? "border-b border-white/10" : ""}`}
      onPress={(e) => {
        e?.stopPropagation?.();
        onPress?.();
      }}
      activeOpacity={0.7}
      style={{ zIndex: 3001, elevation: 3001 }}
      pointerEvents="auto"
    >
      <View className="flex-row items-center space-x-2" pointerEvents="none">
        <Icon />
        <Text className={`text-[15px] mx-3 font-medium`} style={{ color: textColor }}>
          {text}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View 
      className="bg-[#2F3142E5] rounded-2xl py-2 w-[240px] self-center overflow-hidden absolute top-[90px] right-5"
      style={{ zIndex: 3000, elevation: 3000 }}
      pointerEvents="box-none"
    >
      {interaction && renderButton(onTurnOnNotification!, BellIcon, "Turn on notifications")}
      {renderButton(onSave!, DownloadIcon, "Save to device")}
      {interaction && renderButton(onHideAuthor!, HideIcon, "Hide author's stories")}
      {renderButton(onSettings!, SettingIcon, "Settings")}
      {interaction && renderButton(onNotInterested!, NotInterestedIcon, "I'm not interested")}
      {interaction && renderButton(onReport!, ReportIcon, "Report")}
      {!interaction && renderButton(onDelete!, DeleteIcon, "Delete story", "#FF7A00", false)} {/* Delete button colored, no border */}
    </View>
  );
};

export default StoryMenu;
