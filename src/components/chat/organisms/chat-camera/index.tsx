import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
    View,
    TouchableOpacity,
    Text,
    Modal,
    Pressable,
    Animated as AnimatedRN,
    Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Camera, useCameraDevices } from 'react-native-vision-camera';
import Animated, {
    useSharedValue,
    useAnimatedProps,
    withTiming,
    runOnJS,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import IconButton from 'components/icon-button';
import StyledCamera from 'components/styled/camera';
import FlashIcon from 'assets/svgs/CameraFlashOff.svg';
import FlashIconYellow from 'assets/svgs/CameraFlash.svg';
import CloseIcon from 'assets/svgs/closeTiny.svg';
import GridIcon from 'assets/svgs/CameraGrid.svg';
import GridIconYellow from 'assets/svgs/CameraGridYellow.svg';
import CameraRedIcon from 'assets/svgs/CameraGridRed.svg';
import CameraWhiteIcon from 'assets/svgs/camera-rocord-white.svg';
import ReverseIcon from 'assets/svgs/camera-rotate.svg';
import GalleryIcon from 'assets/svgs/gallery-story.svg';
import RecordingIcon from 'assets/svgs/recordingIcon.svg';
import { cssInterop } from 'nativewind';
import RNFS from 'react-native-fs';
import { getFileNameWithType } from 'lib/utils/split-link';

const AnimatedView = cssInterop(AnimatedRN.View, {
    className: 'style',
});
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const MAX_RECORDING_TIME = 60000;

interface ChatCameraProps {
    visible: boolean;
    onClose: () => void;
    onMediaCaptured: (media: {
        uri: string;
        type: 'photo' | 'video';
        width: number;
        height: number;
        fileName: string;
        fileSize: number;
        duration?: number;
    }) => void;
    onOpenGallery?: () => void;
}

const ChatCamera: React.FC<ChatCameraProps> = ({
    visible,
    onClose,
    onMediaCaptured,
    onOpenGallery,
}) => {
    const [cameraPosition, setCameraPosition] = useState<'front' | 'back'>('back');
    const [flashOn, setFlashOn] = useState(false);
    const [isRecording, setIsRecording] = useState(false);
    const [showGrid, setShowGrid] = useState(false);
    const [recording, setRecording] = useState(false);
    const [mode, setMode] = useState<'photo' | 'video'>('photo');
    const [recordingDuration, setRecordingDuration] = useState(0);

    const cameraRef = useRef<Camera>(null);
    const isStoppingRef = useRef(false);
    const timerRef = useRef<NodeJS.Timeout | null>(null);
    const translateXPhoto = useRef(new AnimatedRN.Value(0)).current;
    const translateXVideo = useRef(new AnimatedRN.Value(-100)).current;

    const devices = useCameraDevices();
    const progress = useSharedValue(0);
    const device = devices?.find(d => d.position === cameraPosition);


    useEffect(() => {
        if (mode === 'photo') {
            AnimatedRN.parallel([
                AnimatedRN.spring(translateXPhoto, {
                    toValue: 0, 
                    useNativeDriver: true,
                }),
                AnimatedRN.spring(translateXVideo, {
                    toValue: -75,
                    useNativeDriver: true,
                }),
            ]).start();
        } else {
            AnimatedRN.parallel([
                AnimatedRN.spring(translateXPhoto, {
                    toValue: 75,
                    useNativeDriver: true,
                }),
                AnimatedRN.spring(translateXVideo, {
                    toValue: 0, 
                    useNativeDriver: true,
                }),
            ]).start();
        }
    }, [mode, translateXPhoto, translateXVideo]);

    const animatedProps = useAnimatedProps(() => {
        const strokeDashoffset = 2 * Math.PI * 75 * (1 - progress.value);
        return {
            strokeDashoffset,
        };
    });

    const takePhoto = useCallback(async () => {
        if (!cameraRef.current) return;

        try {
            const photo = await cameraRef.current.takePhoto({ flash: flashOn ? 'on' : 'off' });
            const path = `file://${photo.path}`;

            let fileSize = 0;
            try {
                const stat = await RNFS.stat(photo.path);
                fileSize = stat.size;
            } catch (err) {
                console.warn('Failed to get photo file size', err);
            }

            const media = {
                uri: path,
                type: 'photo' as const,
                width: photo.width,
                height: photo.height,
                fileName: getFileNameWithType(photo.path) || `photo_${Date.now()}.jpg`,
                fileSize,
            };

            onMediaCaptured(media);
        } catch (error) {
            console.error('Photo capture error:', error);
        }
    }, [flashOn, onMediaCaptured]);

    const stopRecording = useCallback(async () => {
        if (!cameraRef.current || !isRecording || isStoppingRef.current) {
            return;
        }

        isStoppingRef.current = true;
        try {
            await cameraRef.current.stopRecording();
        } catch (error: any) {
            if (error?.message && !error.message.includes('no-recording-in-progress')) {
                console.error('Stop recording error:', error);
            }
        } finally {
            if (timerRef.current) {
                clearInterval(timerRef.current);
                timerRef.current = null;
            }

            setRecordingDuration(0);
            setIsRecording(false);
            setRecording(false);
            isStoppingRef.current = false;
            progress.value = withTiming(0, { duration: 300 });
        }
    }, [cameraRef, isRecording, progress]);

    const startRecording = useCallback(async () => {
        if (!cameraRef.current) return;

        try {
            setIsRecording(true);
            setRecording(true);

            setRecordingDuration(0);

            timerRef.current = setInterval(() => {
                setRecordingDuration(prev => prev + 1);
            }, 1000);

            await cameraRef.current.startRecording({
                flash: flashOn ? 'on' : 'off',
                onRecordingFinished: async (video: { path: string }) => {
                    try {
                        let fileSize = 0;
                        try {
                            const stat = await RNFS.stat(video.path);
                            fileSize = stat.size;
                        } catch (err) {
                            console.warn('Failed to get video file size', err);
                        }

                        const media = {
                            uri: `file://${video.path}`,
                            type: 'video' as const,
                            width: 1920,
                            height: 1080,
                            fileName: getFileNameWithType(video.path) || `video_${Date.now()}.mp4`,
                            fileSize,
                            duration: MAX_RECORDING_TIME / 1000,
                        };

                        onMediaCaptured(media);
                    } catch (error) {
                        console.error('Video processing error:', error);
                    } finally {
                        if (timerRef.current) {
                            clearInterval(timerRef.current);
                            timerRef.current = null;
                        }

                        setRecordingDuration(0);
                        setIsRecording(false);
                        setRecording(false);
                        progress.value = withTiming(0, { duration: 300 });
                    }

                },

                onRecordingError: (error: Error) => {
                    console.error('Recording error:', error);

                    if (timerRef.current) {
                        clearInterval(timerRef.current);
                        timerRef.current = null;
                    }

                    setRecordingDuration(0);
                    setIsRecording(false);
                    setRecording(false);
                    progress.value = withTiming(0, { duration: 300 });
                },
            });

            // Start progress animation
            progress.value = withTiming(1, { duration: MAX_RECORDING_TIME }, () => {
                runOnJS(stopRecording)();
            });
        } catch (error) {
            console.error('Start recording error:', error);
            setIsRecording(false);
            setRecording(false);
        }
    }, [flashOn, onMediaCaptured, progress, stopRecording]);

    const handlePhotoButtonPress = useCallback(() => {
        takePhoto();
    }, [takePhoto]);

    const handleVideoButtonPress = useCallback(() => {
        if (!isRecording) {
            startRecording();
        } else {
            stopRecording();
        }
    }, [isRecording, startRecording, stopRecording]);

    const handleCaptureButtonPress = useCallback(() => {
        if (mode === 'photo') {
            handlePhotoButtonPress();
        } else {
            handleVideoButtonPress();
        }
    }, [mode, handlePhotoButtonPress, handleVideoButtonPress]);

    if (!visible || !device) {
        return null;
    }

    return (
        <Modal
            visible={visible}
            animationType="slide"
            statusBarTranslucent={true}
            onRequestClose={onClose}
        >
            <SafeAreaView className="flex-1 bg-black-10" edges={['top', 'bottom']}>
                <View className="relative flex-1 pt-[40px]">
                    <Pressable
                        onPress={() => {
                            if (showGrid) setShowGrid(false);
                        }}
                        className="w-full h-[88%] overflow-hidden rounded-24"
                    >
                        <StyledCamera
                            ref={cameraRef}
                            device={device}
                            isActive={true}
                            video={true}
                            photo={true}
                            audio={true}
                            torch={flashOn ? 'on' : 'off'}
                            className="flex-1 w-full"
                        />
                    </Pressable>

                    {showGrid && (
                        <View className="absolute inset-0 h-[90%]">
                            <View className="absolute top-0 bottom-0 left-1/4 w-[1px] bg-white/20" />
                            <View className="absolute top-0 bottom-0 left-2/4 w-[1px] bg-white/20" />
                            <View className="absolute top-0 bottom-0 left-3/4 w-[1px] bg-white/20" />

                            <View className="absolute left-0 right-0 top-1/3 h-[1px] bg-white/20" />
                            <View className="absolute left-0 right-0 top-2/3 h-[1px] bg-white/20" />
                        </View>
                    )}

                    <View
                        className={`absolute ${Platform.OS === 'ios' ? 'top-8' : 'top-14'} px-4 w-full flex-row justify-between`}
                    >
                        <IconButton onPress={onClose}>
                            <CloseIcon />
                        </IconButton>

                        <IconButton onPress={() => setFlashOn(prev => !prev)}>
                            {flashOn ? <FlashIconYellow /> : <FlashIcon />}
                        </IconButton>

                        <IconButton onPress={() => setShowGrid(prev => !prev)}>
                            {!showGrid ? <GridIcon /> : <GridIconYellow />}
                        </IconButton>
                    </View>

                    <View className="absolute bottom-[120px] w-full items-center px-4 flex-row justify-between">
                        {recording && mode === 'video' ? (
                            <Text className="text-white text-sm mt-1 font-semibold">
                                {Math.floor(recordingDuration / 60)}:
                                {(recordingDuration % 60).toString().padStart(2, '0')}
                            </Text>
                        ) : (
                            <IconButton onPress={onOpenGallery}>
                                <GalleryIcon width={30} height={30} />
                            </IconButton>
                        )}

                        <View className="items-center">
                            <View className="flex-1 justify-center items-center">
                                <Svg height="95" width="95" viewBox="0 0 200 200">
                                    <Circle
                                        cx="100"
                                        cy="100"
                                        r="75"
                                        stroke="white"
                                        strokeWidth="6.5"
                                        fill="none"
                                    />
                                    <AnimatedCircle
                                        cx="100"
                                        cy="100"
                                        r="75"
                                        stroke="red"
                                        strokeWidth="6.5"
                                        fill="none"
                                        strokeDasharray={2 * Math.PI * 75}
                                        animatedProps={animatedProps}
                                        strokeLinecap="round"
                                        transform="rotate(-90 100 100)"
                                    />
                                </Svg>
                                <View className="absolute justify-center items-center w-[60px] h-[60px]">
                                    <TouchableOpacity
                                        activeOpacity={mode === 'photo' ? 0.5 : 1}
                                        className={`w-[60px] h-[60px] justify-center items-center rounded-full m-1`}
                                        onPress={handleCaptureButtonPress}
                                        onLongPress={mode === 'video' ? startRecording : undefined}
                                        delayLongPress={300}
                                    >
                                        {recording && mode !== 'photo' && <RecordingIcon />}
                                        {mode === 'video' && !recording && <CameraRedIcon />}
                                        {mode === 'photo' && <CameraWhiteIcon />}
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>

                        <IconButton
                            onPress={() =>
                                setCameraPosition(prev => (prev === 'back' ? 'front' : 'back'))
                            }
                        >
                            <ReverseIcon />
                        </IconButton>
                    </View>

                    <View className="h-[10%] relative flex-row justify-center items-center w-full">
                        <AnimatedView
                            style={{ transform: [{ translateX: translateXVideo }] }}
                            className="absolute"
                        >
                            <TouchableOpacity
                                onPress={() => setMode('video')}
                                className={`w-17 h-8 rounded-10 justify-center items-center ${mode === 'video' ? 'bg-white-alpha' : ''
                                    }`}
                            >
                                <Text
                                    className={`font-semibold font-int-bold text-[13px] ${mode === 'video' ? 'text-yellow-400' : 'text-[#FFFFFFCC]'
                                        }`}
                                >
                                    VIDEO
                                </Text>
                            </TouchableOpacity>
                        </AnimatedView>

                        <AnimatedView
                            style={{ transform: [{ translateX: translateXPhoto }] }}
                            className="absolute"
                        >
                            <TouchableOpacity
                                onPress={() => setMode('photo')}
                                className={`w-17 h-8 rounded-10 justify-center items-center ${mode === 'photo' ? 'bg-white-alpha' : ''
                                    }`}
                            >
                                <Text
                                    className={`font-semibold font-int-bold text-[13px] ${mode === 'photo' ? 'text-yellow-400' : 'text-[#FFFFFFCC]'
                                        }`}
                                >
                                    PHOTO
                                </Text>
                            </TouchableOpacity>
                        </AnimatedView>
                    </View>
                </View>
            </SafeAreaView>
        </Modal>
    );
};

export default ChatCamera;
