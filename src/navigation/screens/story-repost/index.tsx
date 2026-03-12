import React, { useEffect, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import StoryRepostPublish from 'components/storyRepostEditor';
import { ActiveStoryData } from 'components/preview-story';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from 'types/navigation';
import { User } from 'types/base/User';
import { useRepostStoryMutation } from 'services/stories/mutations';
import { repostStoryApiProps } from 'types/services/story';
import { showErrorToast, showSuccessToast } from 'lib/utils/toast';
import LoadingModal from 'components/modals/loading';

type StoryRepostProps = NativeStackScreenProps<RootStackParamList, 'StoryRepost'>;
const StoryRepost: React.FC<StoryRepostProps> = (
    {
        route,
        navigation
    }
) => {
    const { activeStory, user } = route.params || { activeStory: undefined };
    const [currentStory, setCurrentStory] = useState<ActiveStoryData>(activeStory)
    const [storyUser, setStoryUser] = useState<User | null>(user)
    const [isLoading, setIsLoading] = useState(false);
    const repostStoryMutation = useRepostStoryMutation();

    console.log("Check user____", user.username)

    useEffect(() => {
        if (activeStory) {
            setCurrentStory(activeStory)
            setStoryUser(user)
        }
    }, [activeStory, user])

    const handleRepost = () => {
        if (!currentStory || !currentStory.content) {
            console.warn("No story available to repost");
            showErrorToast("No story selected");
            return;
        }

        const repostData: repostStoryApiProps = {
            story_id: currentStory.content.story_id,
            repost_caption: currentStory.text || "",
            repost_text_x: 0,
            repost_text_y: 0,
        };

        setIsLoading(true);

        repostStoryMutation.mutate(repostData, {
            onSuccess: (response) => {
                console.log("Repost successfully", response);
                showSuccessToast("Story shared with all selected users!");
                navigation.popToTop();
                setIsLoading(false);
            },
            onError: (error) => {
                console.log("Repost failed", error);
                showErrorToast("Failed to share story. Please try again.");
                navigation.popToTop();
                setIsLoading(false);
            },
        });
    };
    return (
        <SafeAreaView className="flex-1 bg-black-10" edges={['top', 'bottom']}>
            {isLoading && <LoadingModal />}
            <StoryRepostPublish
                currentStory={currentStory}
                storyUser={storyUser}
                handleRepost={handleRepost}
            />
        </SafeAreaView>
    )
}

export default StoryRepost;
