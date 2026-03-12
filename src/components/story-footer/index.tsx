import { Text, TextInput, View } from 'react-native'
import React, { useRef, useState } from 'react'
import IconButton from 'components/icon-button'

// icon
import MessageIcon from 'assets/svgs/comment-icon.svg';
import MessageSendIcon from 'assets/svgs/comment-send-icon.svg';
import UserIcon from 'assets/svgs/User.svg';
import EmojiIcon from 'assets/svgs/emoji-icon.svg';
import { StoriesType } from 'react-native-story-view';
import useUser from 'store/user';

interface StoryFooterProps {
    userStories: StoriesType | undefined
}

const StoryFooter = (
    { userStories }: StoryFooterProps
) => {
    const [textComment, setTextComment] = useState('');
    const hasText = textComment.trim().length > 0;
    const handleChangeText = (text: string) => setTextComment(text);
    const commentRef = useRef<TextInput>(null);
    const ownerUser = useUser(state => state.user);

    return (
        <View className="flex-row border border-white items-center px-3 py-2">
            {/* Input Box */}
            <View className="flex-row flex-1 items-center bg-[#181A2A] rounded-full px-4 h-[48px] border border-[#3A3A43]">
                <TextInput
                    value={textComment}
                    onChangeText={handleChangeText}
                    ref={commentRef}
                    multiline={true}
                    numberOfLines={4}
                    textAlignVertical='top'
                    placeholder="Write a message..."
                    placeholderTextColor="#FFFFFF80"
                    className="flex-1 text-white text-[16px]"
                />
                <IconButton className="ml-2">
                    <EmojiIcon
                    />
                </IconButton>
            </View>
            {/* Send Button */}
            <IconButton
                //  onPress={handleCreateComment}
                className={`w-[38px] ml-3 h-[38px] rounded-full ${hasText ? 'bg-[#B52A41]' : 'bg-[#181A2A]'}  justify-center items-center `}>
                {hasText ? <MessageSendIcon /> : <MessageIcon />}
            </IconButton>

            {/* Bottom Action Bar */}
            {userStories?.id === ownerUser?.id &&
                <View className="flex-row-reverse w-full justify-between items-center px-4">
                    <IconButton
                        // onPress={handleStatusNavigation}
                        className="bg-black flex-1 mx-2 rounded-lg justify-center items-center h-11">
                        <Text className="text-white text-[15px] font-normal">Statistic</Text>
                    </IconButton>

                    <IconButton
                        // onPress={handlePrivacyFun}
                        className="flex-1 mx-2 rounded-lg flex-row justify-center items-center h-11 ">
                        <UserIcon width={18} height={18} />
                        <Text className="text-white text-[15px] font-normal ml-2">Everyone</Text>
                    </IconButton>
                </View>
            }
        </View>
    )
}

export default StoryFooter

