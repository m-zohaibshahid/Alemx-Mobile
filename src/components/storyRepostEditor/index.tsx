import React from 'react';
import { View, Text, Image, ImageBackground } from 'react-native';
import Video from 'react-native-video';
import CameraIcon from 'assets/svgs/camera.svg';
import IconButton from 'components/icon-button';
import CloseIcon from 'assets/svgs/closeTiny.svg';
import { IS_IOS } from 'lib/constants/platform';
import { useNavigation } from '@react-navigation/native';
import PalleteIcon from 'assets/svgs/palette.svg';
import MusicIcon from 'assets/svgs/MusicNote.svg';
import TextIcon from 'assets/svgs/Text.svg';
import StickerSimileIcon from 'assets/svgs/StickerSmile.svg';
import HistoryIconn from 'assets/svgs/History.svg';
import UserIcon from 'assets/svgs/User.svg';
import { ActiveStoryData } from 'components/preview-story';
import RepostIcon from 'assets/svgs/shareIcon.svg'
import { User } from 'types/base/User';


const editButtons = [
    { icon: <PalleteIcon />, onPress: () => console.log('Edit Palette') },
    { icon: <MusicIcon />, onPress: () => console.log('Music button pressed') },
    { icon: <TextIcon />, onPress: () => console.log('Edit Text') },
    { icon: <StickerSimileIcon />, onPress: () => console.log('Edit Sticker') },
    { icon: <HistoryIconn />, onPress: () => console.log('Edit History') },
];

interface StoryRepostPublishProps {
    currentStory: ActiveStoryData;
    storyUser: User;
    handleRepost: () => void
}

const StoryRepostPublish: React.FC<StoryRepostPublishProps> = ({ currentStory, storyUser, handleRepost }) => {
    const navigation = useNavigation();
    const handleToMoveCamera = () => {
        navigation.navigate('AddStory')
    };

    return (
        <View className="relative flex-1">
            <View className="w-full h-[90%] overflow-hidden rounded-24">
                <ImageBackground
                    className="flex-1 justify-center items-center"
                    source={{ uri: currentStory.content.uri }}
                    blurRadius={25}
                >
                    {/* Header */}
                    <View
                        className={`absolute ${IS_IOS ? 'top-8' : 'top-5'} px-4 w-full flex-row justify-between`}
                    >
                        <IconButton onPress={() => navigation.goBack()}>
                            <CloseIcon />
                        </IconButton>

                        <IconButton onPress={handleToMoveCamera}>
                            <View className="flex-row justify-center items-center p-2 h-10 bg-white-alpha rounded-10">
                                <CameraIcon />
                                <Text className="font-int-medium font-medium text-[14px] text-white ml-2">
                                    Use Camera
                                </Text>
                            </View>
                        </IconButton>

                        <View />
                    </View>

                    {/* Foreground card */}

                    <View className="w-[80%] overflow-hidden h-[75%] rounded-20">
                        {currentStory.content.uri.endsWith('.mp4') || currentStory.content.uri.endsWith('.mov') || currentStory.content.uri.endsWith('.avi') ? (
                            <Video
                                source={{ uri: currentStory.content.uri }}
                                style={{ flex: 1 }}
                                resizeMode="cover"
                                paused={true}
                                muted={true}
                            />
                        ) : (
                            <Image source={{ uri: currentStory.content.uri }} className="flex-1" />
                        )}
                    </View>
                    <View className=' w-[80%] flex-row mt-1 items-center'>
                        <RepostIcon width={14} height={14} />
                        <Text className='text-[12px] ml-2 text-white font-int-regular font-normal'>Story: {storyUser?.username}</Text>
                    </View>


                    {/* Editor buttons */}
                    <View className="absolute left-0 bottom-0 w-full h-[100px] flex-row items-center justify-center">
                        {editButtons.map((btn, idx) => (
                            <IconButton
                                key={idx}
                                className="w-13 h-13 rounded-64 bg-[#00000066] justify-center items-center mx-2"
                                onPress={btn.onPress}
                            >
                                {btn.icon}
                            </IconButton>
                        ))}
                    </View>
                </ImageBackground>
            </View>

            {/* Bottom action buttons */}
            <View className="h-[10%] relative flex-row justify-center items-center w-full">
                <View className="flex-row-reverse w-full justify-between items-center px-4">
                    <IconButton onPress={handleRepost} className="bg-red-11 flex-1 mx-2 h-11 rounded-lg justify-center items-center mt-3">
                        <Text className="font-inter text-[15px] font-normal text-lm-primary">
                            Publish
                        </Text>
                    </IconButton>

                    <IconButton className="flex-1 mx-2 h-11 rounded-lg flex-row justify-center items-center mt-3">
                        <UserIcon width={18} height={18} />
                        <Text className="font-inter ml-2 text-[15px] font-normal text-lm-primary">
                            Everyone
                        </Text>
                    </IconButton>
                </View>
            </View>
        </View>
    );
};

export default StoryRepostPublish;
