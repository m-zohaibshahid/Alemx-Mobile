import { useEffect, useRef, useState } from 'react';
import {
    Animated,
    Keyboard,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    ScrollView
} from 'react-native';
import { RootStackScreenProps } from 'types/navigation';
import { ReelCreateData } from '../add-reel';
import CancelCaptionReel from 'components/cancel-caption-reel';
import { SafeAreaView } from 'react-native-safe-area-context';
import IconButton from 'components/icon-button';
import ArrowLeftIcon from 'assets/svgs/arrow-left.svg';
import TextPrimary from 'components/typography/text-primary';

function CaptionReelScreen({
    route,
    navigation
}: RootStackScreenProps<'CaptionReel'>) {
    const { reel, setReel } = route.params;

    const [keyboardHeight] = useState(new Animated.Value(0));
    const [tempCaption, setTempCaption] = useState('');
    const [isVisibleNotice, setIsVisibleNotice] = useState(false);
    const captionInputRef = useRef<TextInput>(null);
    const hasCaption = Boolean(tempCaption && tempCaption.length > 0);
    const activeCaption = tempCaption || '';

    function handleSaveCaption() {
        setReel((prev: ReelCreateData) => ({ ...prev, caption: tempCaption }));
        handleSheetDismiss();
    }

    function handleSheetDismiss() {
        navigation.goBack();
    }

    function handleDeleteChanges() {
        if (reel.caption) {
            setTempCaption(reel.caption);
        }
        setIsVisibleNotice(false);
        handleSheetDismiss();
    }

    function handleAddHashtag() {
        setTempCaption(prev => {
            const safePrev = prev || '';
            const needsSpace = safePrev.length > 0 && !safePrev.endsWith(' ');
            const next = safePrev.length > 0 ? `${safePrev}${needsSpace ? ' ' : ''}#` : '#';
            return next.length <= 1000 ? next : safePrev;
        });

        // Keep input focused for quick typing
        captionInputRef.current?.focus();
    }

    useEffect(() => {
        const keyboardWillShowListener = Keyboard.addListener(
            'keyboardWillShow',
            event => {
                keyboardHeight.setValue(event.endCoordinates.height - 20);
            }
        );

        const keyboardWillHideListener = Keyboard.addListener(
            'keyboardWillHide',
            () => {
                keyboardHeight.setValue(0);
            }
        );

        return () => {
            keyboardWillShowListener.remove();
            keyboardWillHideListener.remove();
        };
    }, []);

    useEffect(() => {
        setTempCaption(reel.caption);
    }, [reel.caption]);

    return (
        <SafeAreaView className='flex-1' edges={['top', 'bottom', 'left', 'right']}>
            <View className='flex-row items-center justify-between px-[17px]'>
                <IconButton onPress={handleSheetDismiss}>
                    <ArrowLeftIcon
                        width={30}
                        height={30}
                        color='white'
                    />
                </IconButton>
                <TextPrimary
                    className='text-xl font-int-regular ml-3 bottom-[1px]'
                    numberOfLines={1}
                    ellipsizeMode='tail'>
                    {/* {`${tempCaption ? tempCaption.length : 0}/1000`} */}
                    Add caption
                </TextPrimary>
                <TouchableOpacity
                    onPress={handleSaveCaption}>
                    <Text className='font-inter font-normal text-[17px] text-lm-primary'>
                        Done
                    </Text>
                </TouchableOpacity>
            </View>
            <Animated.View
                style={{ paddingBottom: keyboardHeight }}
                className='flex-1 relative px-4'>

                <View className='flex-1 mt-4'>
                    <View className='relative h-[200px] rounded-lg overflow-hidden'>
                        <ScrollView
                            showsVerticalScrollIndicator
                            nestedScrollEnabled
                        >
                            <View className='relative'>
                                {/* Background text with hashtag highlighting, scrollable like post caption */}
                                <View
                                    className='p-2'
                                    pointerEvents='none'
                                >
                                    {hasCaption ? (
                                        <Text
                                            style={{
                                                lineHeight: 20,
                                                fontSize: 15
                                            }}
                                            accessible={false}>
                                            {activeCaption
                                                .split(/(#[\w\s]+)/g)
                                                .filter(part => part !== '')
                                                .map((part, index) =>
                                                    part.startsWith('#') ? (
                                                        <Text
                                                            key={`tag-${index}`}
                                                            style={{ color: 'red', fontWeight: '500' }}>
                                                            {part}
                                                        </Text>
                                                    ) : (
                                                        <Text key={`txt-${index}`} style={{ color: '#FFFFFF' }}>
                                                            {part}
                                                        </Text>
                                                    )
                                                )}
                                        </Text>
                                    ) : (
                                        <Text
                                            style={{
                                                lineHeight: 20,
                                                fontSize: 15,
                                                color: '#9CA3AF'
                                            }}
                                            accessible={false}
                                        >
                                            Write a caption
                                        </Text>
                                    )}
                                </View>

                                {/* Transparent TextInput on top – caret + input, scroll handled by ScrollView */}
                                <TextInput
                                    ref={captionInputRef}
                                    multiline
                                    autoFocus
                                    scrollEnabled={false}
                                    value={tempCaption}
                                    onChangeText={text => {
                                        if (text.length <= 1000) {
                                            setTempCaption(text);
                                        }
                                    }}
                                    textAlignVertical='top'
                                    placeholder=''
                                    className='absolute inset-0 bg-transparent p-2'
                                    style={{
                                        fontSize: 15,
                                        lineHeight: 20,
                                        color: 'rgba(255, 255, 255, 0)'
                                    }}
                                    selectionColor='#EF4444'
                                />
                            </View>
                        </ScrollView>
                    </View>
                </View>
                <View className='border-t border-blue-2 flex-row items-center p-[16px] mx-[-16px]'>
                    <TouchableOpacity
                        onPress={handleAddHashtag}
                        className='flex-row items-center py-[7px] px-[10px] bg-blue-2 rounded-xl'>
                        <Text className='font-inter font-normal text-[13px] text-lm-primary'>
                            #
                        </Text>
                        <Text className='font-inter font-normal text-[13px] text-lm-primary ml-2'>
                            Hashtag
                        </Text>
                    </TouchableOpacity>
                </View>
            </Animated.View>
            {isVisibleNotice && (
                <CancelCaptionReel
                    isOpen={isVisibleNotice}
                    setIsOpen={() => setIsVisibleNotice(false)}
                    handleDelete={handleDeleteChanges}
                />
            )}
        </SafeAreaView>
    );
}

export default CaptionReelScreen;
