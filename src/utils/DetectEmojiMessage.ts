import emojiRegex from "emoji-regex";
import { Platform } from "react-native";

export const detectEmojiMessage = (message: string) => {
  const regex = emojiRegex();

  const emojis = message.match(regex) || [];
  const textWithoutEmoji = message.replace(regex, "").trim();

  const isOnlyEmoji = emojis.length > 0 && textWithoutEmoji.length === 0;

  return {
      isOnlyEmoji,
    emojis,
  };
};


export const getEmojiFontSize = (count:number)=>{
    if(count === 1) return Platform.OS === 'ios' ? 52 : 44
    if(count === 2) return Platform.OS === 'ios' ? 48 : 40
    if(count === 3) return Platform.OS === 'ios' ? 44 : 36
    return 28
   }