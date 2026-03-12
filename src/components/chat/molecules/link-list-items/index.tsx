import { Avatar } from "components/chat/atoms/avatar";
import TextPrimary from "components/typography/text-primary";
import TextSecondary from "components/typography/text-secondary";
import { COLORS } from "lib/colors";
import { StyleSheet, TouchableOpacity, View, Linking, Alert } from "react-native";
import SelectedIcon from 'assets/svgs/selected-icon.svg';
import UnSelectedIcon from 'assets/svgs/un-selected-icon.svg';
export interface VoiceChat {
  id: string;
  name: string;
  avatar?: string;
  duration?: string;
  timestamp?: string;
  voiceUrl?: string;
  links?: any;
  title?: string;
  url?: string;
}

interface VoiceListProps {
  chat: VoiceChat;
  isSelectionMode?: boolean;
  isSelected?: any;
  onToggleSelect?: any;

}

const LinkListItems: React.FC<VoiceListProps> = ({
  chat,
  isSelectionMode,
  isSelected,
  onToggleSelect,
}) => {

  return (
    <View style={styles.container}>
      <View style={styles.leftContainer}>
        {isSelectionMode && (
          <TouchableOpacity
            onPress={() => onToggleSelect && onToggleSelect(chat)}
          >
            {isSelected ? (
              <SelectedIcon width={26} height={26} />
            ) : (
              <UnSelectedIcon width={26} height={26} />
            )}
          </TouchableOpacity>
        )}

        <View style={styles.leftSection}>
          <TouchableOpacity
            style={styles.imageContainer}
            activeOpacity={0.5}
          >
            {chat.avatar ? (
              <Avatar
                uri={chat.avatar}
                size={32}
                className='mr-3 relative'
              />
            ) : (
              <View style={styles.placeholder} />
            )}
          </TouchableOpacity>
          <View style={styles.textContainer}>
            <TextPrimary className='text-sm text-white'>
              {chat?.links?.[0]?.title}
            </TextPrimary>
            <TouchableOpacity
              onPress={async () => {
                const url = chat?.links?.[0]?.url;
                if (url) {
                  const supported = await Linking.canOpenURL(url);
                  if (supported) {
                    Linking.openURL(url);
                  } else {
                    Alert.alert('Link not supported', url);
                  }
                }
              }}
              activeOpacity={0.7}
            >
              <TextSecondary style={styles.linkUrl} numberOfLines={1} ellipsizeMode="tail">
                {chat?.links?.[0]?.url}
              </TextSecondary>
            </TouchableOpacity>
            <TextSecondary style={styles.secondaryText}>
              {chat.name}
            </TextSecondary>
          </View>
        </View>
      </View>

      <View style={{ alignItems: 'flex-end', justifyContent: 'flex-start', minWidth: 60 }}>
        <TextSecondary style={styles.secondaryText}>
          {chat.timestamp}
        </TextSecondary>
      </View>
    </View>
  );
};

export default LinkListItems;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: COLORS.black90,
  },
  imageContainer: {
    position: 'relative',
    marginTop:-40,
  },
  leftContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
    flexDirection: 'column',
    minWidth: 0,
    maxWidth: 240, // adjust as needed for your layout
  },
  primaryText: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: COLORS.white,
  },
  secondaryText: {
    fontSize: 14,
  },
  reelIcon: {
    position: 'absolute',
    left: 10,
    top: 10,
  },
  placeholder: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.gray40,
    marginRight: 12,
  },
  linkUrl: {
    fontFamily: 'Inter-Regular',
    fontSize: 13,
    color: '#4A9EFF',
    includeFontPadding: false,
    marginBottom: 4
  },
});
