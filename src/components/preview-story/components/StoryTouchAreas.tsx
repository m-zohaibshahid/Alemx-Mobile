import React, { memo } from 'react';
import { View, TouchableWithoutFeedback, Dimensions } from 'react-native';

interface StoryTouchAreasProps {
  reel: any;
  onTapLeft: () => void;
  onTapRight: () => void;
  onPressIn: () => void;
  onPressOut: () => void;
  getTouchAreaHeight: () => string;
}

const StoryTouchAreas = memo<StoryTouchAreasProps>(({
  reel,
  onTapLeft,
  onTapRight,
  onPressIn,
  onPressOut,
  getTouchAreaHeight
}) => {
  if (reel) return null;

  const screenHeight = Dimensions.get('window').height;
  const screenWidth = Dimensions.get('window').width;
  
  // Exclude top area where header and menu are (around 90px-250px from top, right side)
  // Menu is at top-[90px] right-5, width 240px, so exclude top-right area
  const topExclusionHeight = 250; // Exclude top 250px for header and menu
  const menuRightExclusion = 250; // Exclude right 250px where menu appears (right-5 to right-245)
  
  // Exclude bottom area where publish/privacy buttons are (around 80-100px from bottom)
  const bottomExclusionHeight = 120; // Exclude bottom 120px for buttons
  const buttonAreaTop = screenHeight - 320;
  const buttonAreaBottom = screenHeight - bottomExclusionHeight;
  
  // Buttons are centered, exclude center 80% of width to be safe
  const buttonAreaLeftPercent = 0.1; // 10% from left
  const buttonAreaRightPercent = 0.9; // 90% from left (80% width)

  return (
    <>
      {/* Left touch area - split into 3 parts to exclude button area */}
      <View
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '50%',
          height: screenHeight,
          zIndex: 1,
        }}
        pointerEvents="box-none"
      >
        {/* Top part - above buttons (excluding header/menu area) */}
        <TouchableWithoutFeedback
          onPress={onTapLeft}
          onPressIn={onPressIn}
          onPressOut={onPressOut}>
          <View
            style={{
              position: 'absolute',
              top: topExclusionHeight,
              left: 0,
              width: '100%',
              height: buttonAreaTop - topExclusionHeight,
            }}
            pointerEvents="auto"
          />
        </TouchableWithoutFeedback>
        
        {/* Bottom part - below buttons */}
        <TouchableWithoutFeedback
          onPress={onTapLeft}
          onPressIn={onPressIn}
          onPressOut={onPressOut}>
          <View
            style={{
              position: 'absolute',
              top: buttonAreaBottom,
              left: 0,
              width: '100%',
              height: screenHeight - buttonAreaBottom,
            }}
            pointerEvents="auto"
          />
        </TouchableWithoutFeedback>
        
        {/* Left edge of button area - still touchable for story navigation */}
        <TouchableWithoutFeedback
          onPress={onTapLeft}
          onPressIn={onPressIn}
          onPressOut={onPressOut}>
          <View
            style={{
              position: 'absolute',
              top: buttonAreaTop,
              left: 0,
              width: `${buttonAreaLeftPercent * 100}%`,
              height: buttonAreaBottom - buttonAreaTop,
            }}
            pointerEvents="auto"
          />
        </TouchableWithoutFeedback>
      </View>

      {/* Right touch area - split into 3 parts to exclude button area */}
      <View
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          width: '50%',
          height: screenHeight,
          zIndex: 1,
        }}
        pointerEvents="box-none"
      >
        {/* Top part - above buttons (excluding header/menu area) */}
        <TouchableWithoutFeedback
          onPress={onTapRight}
          onPressIn={onPressIn}
          onPressOut={onPressOut}>
          <View
            style={{
              position: 'absolute',
              top: topExclusionHeight,
              right: 0,
              width: '100%',
              height: buttonAreaTop - topExclusionHeight,
            }}
            pointerEvents="auto"
          />
        </TouchableWithoutFeedback>
        
        {/* Exclude menu area in top-right (90px-250px from top, right 250px) */}
        <View
          style={{
            position: 'absolute',
            top: 90,
            right: 0,
            width: menuRightExclusion,
            height: 250 - 90,
            pointerEvents: 'none',
            zIndex: 0,
          }}
        />
        
        {/* Bottom part - below buttons */}
        <TouchableWithoutFeedback
          onPress={onTapRight}
          onPressIn={onPressIn}
          onPressOut={onPressOut}>
          <View
            style={{
              position: 'absolute',
              top: buttonAreaBottom,
              right: 0,
              width: '100%',
              height: screenHeight - buttonAreaBottom,
            }}
            pointerEvents="auto"
          />
        </TouchableWithoutFeedback>
        
        {/* Right edge of button area - still touchable for story navigation */}
        <TouchableWithoutFeedback
          onPress={onTapRight}
          onPressIn={onPressIn}
          onPressOut={onPressOut}>
          <View
            style={{
              position: 'absolute',
              top: buttonAreaTop,
              right: 0,
              width: `${(1 - buttonAreaRightPercent) * 100}%`,
              height: buttonAreaBottom - buttonAreaTop,
            }}
            pointerEvents="auto"
          />
        </TouchableWithoutFeedback>
      </View>
    </>
  );
}, (prevProps, nextProps) => {
  return (
    prevProps.reel === nextProps.reel
  );
});

StoryTouchAreas.displayName = 'StoryTouchAreas';

export default StoryTouchAreas;

