import { Dimensions, StyleSheet } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
export const MAX_BUBBLE_WIDTH = SCREEN_WIDTH * 0.75;
/** Max height for single media so very tall images don't overflow; bubble still expands vertically with media. */
export const MAX_SINGLE_MEDIA_HEIGHT = Math.min(SCREEN_HEIGHT * 0.5, 400);

export const styles = StyleSheet.create({
  container: {
    paddingVertical: 4,
    flexDirection: 'row',
    position: 'relative',
    alignItems: 'flex-end',
  },
  sentContainer: {
    justifyContent: 'flex-end',
    paddingHorizontal: 12,
  },
  receivedContainer: {
    justifyContent: 'flex-start',
    paddingHorizontal: 12,
  },
  highlightOverlay: {
    position: 'absolute',
    top: -4,
    left: 0,
    right: 0,
    bottom: -4,
    backgroundColor: '#FFFFFF',
    borderRadius: 4,
    zIndex: 0,
  },
  avatarContainer: {
    marginRight: 8,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  avatarPlaceholder: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
  bubbleWrapper: {
    maxWidth: MAX_BUBBLE_WIDTH,
    position: 'relative',
  },
  bubble: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  sentBubble: {
    backgroundColor: '#27283F',
    borderWidth: 3,
    borderColor: '#27283F',
  },
  receivedBubble: {
    backgroundColor: '#151623',
    borderWidth: 3,
    borderColor: '#151623',
  },
  sentArrow: {
    position: 'absolute',
    bottom: 0,
    right: -5,
    width: 15,
    height: 10,
  },
  receivedArrow: {
    position: 'absolute',
    bottom: 0,
    left: -5,
    width: 15,
    height: 10,
  },
  senderName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
    paddingHorizontal: 12,
    paddingTop: 8,
  },
  singleMediaContainer: {
    width: '100%',
    height: 244,
    aspectRatio: 1,
    borderRadius: 14,
    overflow: 'hidden',
  },
  singleMedia: {
    width: '100%',
    height: 244,
  },
  twoMediaContainer: {
    flexDirection: 'row',
    width: MAX_BUBBLE_WIDTH - 2,
    height: 280,
    gap: 3,
  },
  twoMediaItem: {
    flex: 1,
    overflow: 'hidden',
  },
  twoMediaItemLeft: {
    borderTopLeftRadius: 14,
    borderBottomLeftRadius: 14,
  },
  twoMediaItemRight: {
    borderTopRightRadius: 14,
    borderBottomRightRadius: 14,
  },
  twoMediaImage: {
    width: '100%',
    height: 280,
  },
  threeMediaContainer: {
    flexDirection: 'row',
    width: MAX_BUBBLE_WIDTH,
    height: 280,
    gap: 2,
  },
  threeMediaLarge: {
    flex: 1,
    borderTopLeftRadius: 14,
    borderBottomLeftRadius: 14,
    overflow: 'hidden',
  },
  threeMediaLargeImage: {
    width: '100%',
    height: 280,
  },
  threeMediaSmallColumn: {
    flex: 1,
    gap: 2,
  },
  threeMediaSmall: {
    flex: 1,
    overflow: 'hidden',
  },
  threeMediaSmallTop: {
    borderTopRightRadius: 14,
  },
  threeMediaSmallBottom: {
    borderBottomRightRadius: 14,
  },
  threeMediaSmallImage: {
    width: '100%',
    height: 280,
  },
  playButtonOverlay: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -24 }, { translateY: -24 }],
  },
  playButtonOverlaySmall: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -16 }, { translateY: -16 }],
  },
  /** Pill in top-left for video: duration (e.g. "0:38") + mute icon */
  durationPill: {
    position: 'absolute' as const,
    top: 8,
    left: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    opacity: 0.5,
    backgroundColor: '#00000033',
  },
  durationText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
  },
  remainingCountOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  remainingCountText: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '700',
  },
  timestampOverlay: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: '#00000033',
    borderRadius: 28,
    paddingHorizontal: 8,
    paddingVertical: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },
  timestampText: {
    color: '#FFFFFF',
    fontSize: 11,
  },
  editedText: {
    color: '#FFFFFF',
    fontSize: 10,
    marginRight: 4,
  },
  statusIcon: {
    marginLeft: 4,
  },
  uploadIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 6,
  },
  uploadProgressText: {
    color: '#FFFFFF',
    fontSize: 10,
    marginLeft: 4,
  },
  captionContainer: {
    paddingHorizontal: 6,
    paddingVertical: 8,
  },
  captionText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontFamily: 'Inter',
    fontWeight: '400',
  },
  reactionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 8,
    paddingBottom: 8,
    gap: 4,
    position: 'absolute',
    bottom: -18,
    left: 4,
    right: 0,
  },
  reactionGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF1A',
    borderRadius: 12,
    paddingHorizontal: 6,
    paddingVertical: 2,
    gap: 4,
  },
  reactionEmoji: {
    fontSize: 12,
    marginRight: 2,
  },
  reactionAvatarWrap: {
    marginLeft: -2,
  },
  reactionCount: {
    fontSize: 10,
    color: '#FFFFFF99',
    marginLeft: 2,
  },
});
