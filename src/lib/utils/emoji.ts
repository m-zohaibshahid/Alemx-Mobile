import emoji from 'emoji-datasource';

type EmojiObject = {
  unified: string;
};

export const DEFAULT_EMOJI_SIZE = 30;
export const filteredEmojis = emoji.filter(e => !!e.google);
function charFromUtf16(utf16: string) {
  return String.fromCodePoint(...utf16.split('-').map(u => parseInt(u, 16)));
}
    
export function charFromEmojiObj(obj: EmojiObject) {
  return charFromUtf16(obj.unified)
}

