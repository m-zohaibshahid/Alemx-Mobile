import React, { useEffect, useRef } from 'react';
import { StyleSheet, Dimensions, } from 'react-native';
import { Indicator, MultiStoryContainer, MultiStoryRef, StoriesType, TransitionMode } from 'react-native-story-view'; // adjust import if different
import StoryHeader from 'components/story-header';
import StoryFooter from 'components/story-footer';
import { IS_IOS } from 'lib/constants/platform';

const { width, height } = Dimensions.get('window');

interface Props {
    isStoryViewVisible: boolean;
    stories: StoriesType[]; // your StoriesType[]
    userStoryIndex: number;
    onComplete: () => void;

}

const FullScreenStories: React.FC<Props> = ({
    isStoryViewVisible,
    stories,
    userStoryIndex,
    onComplete,
}) => {
    const multiStoryRef = useRef<MultiStoryRef>(null);

    useEffect(() => {
        multiStoryRef.current?.pause();
    }, [])



    const handleFollow = () => {
        console.log("Follow Funtion")
    }

    return (
        <MultiStoryContainer
            extended
            visible={isStoryViewVisible}
            onComplete={onComplete}
            stories={stories}
            transitionMode={TransitionMode.Cube}
            userStoryIndex={userStoryIndex}
            viewedStories={[]}
            renderHeaderComponent={
                ({ userStories }) => (
                    <StoryHeader
                        userStories={userStories}
                        onClose={onComplete}
                        onFollow={handleFollow}
                    />
                )
            }
            renderFooterComponent={
                ({ userStories }) => (
                    <StoryFooter userStories={userStories} />
                )
            }
            renderIndicatorComponent={() => <Indicator />}
            style={styles.storyWrapper}
            imageStyle={styles.storyMedia}
            barStyle={{
                barHeight: 4
            }}
        />
    );
};

const styles = StyleSheet.create({
    storyWrapper: {
        flex: 1,
        width: width,
        height: height,
        backgroundColor: '#000',
        justifyContent: 'center',
        alignItems: 'center',
    },
    storyMedia: {
        width: '100%',
        height: IS_IOS ? '96%' : '90%',
        borderRadius: 16
    },


});

export default FullScreenStories;
