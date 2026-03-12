import React from "react";
import { View, Text, StyleSheet, Image } from "react-native";
import { BlurView } from "@react-native-community/blur";
import CheckIcon from "assets/svgs/TickMark.svg";

const SaveConfirmation = () => {
  return (
    <View style={styles.container}>
      {/* <BlurView blurType="light" blurAmount={15} style={styles.blur}> */}
      {/* <View style={styles.content}>
        <Image source={require("assets/images/tick-icon.png")} style={{ width: 48, height: 48 }} />
        <CheckIcon width={24} height={18} />
        <Text style={styles.text}>Saved to device{"\n"}gallery</Text>
      </View> */}
      <Image className="w-full h-full" source={require("assets/images/story-conf.png")} />
      {/* </BlurView> */}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: [{ translateX: -85 }, { translateY: -80 }],
    width: 170,
    height: 160,
    overflow: "hidden",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  blur: {
    flex: 1,
    width: "100%",
    height: "100%",
    borderRadius: 24,
    justifyContent: "flex-end",
    alignItems: "flex-end",
  },
  content: {
    alignItems: "center",
    justifyContent: "flex-end",
  },
  text: {
    color: "white",
    fontSize: 16,
    fontFamily: "Inter-Medium",
    textAlign: "center",
    marginTop: 10,
    lineHeight: 22,
  },
});

export default SaveConfirmation;
