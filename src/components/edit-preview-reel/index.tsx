import React, { useEffect, useRef, useState } from 'react';
import {
  ScrollView,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import FastImage from 'react-native-fast-image';
import { createThumbnail } from 'react-native-create-thumbnail';
import Slider from '@react-native-community/slider';
import IconButton from 'components/icon-button';
import TextReelLine from 'components/text-reel-line';
import StickersReelLine from 'components/stickers-reel-line';

import {
  ReelCreateData,
  ReelStickerData,
  ReelTextsData
} from 'navigation/screens/add-reel';

import ArrowIcon from 'assets/svgs/arrow-up-tiny.svg';
import ArrowLineIcon from 'assets/svgs/arrow-line.svg';
import FilterIcon from 'assets/svgs/filters-reels.svg';
import MusicIcon from 'assets/svgs/music-reels.svg';
import TextIcon from 'assets/svgs/text-reels.svg';
import SmileIcon from 'assets/svgs/smile-reels.svg';
import CutIcon from 'assets/svgs/cut-reels.svg';
import PlayIcon from 'assets/svgs/play.svg';
import PauseIcon from 'assets/svgs/pause.svg';
import NextReelIcon from 'assets/svgs/next-reel.svg';
import BackReelIcon from 'assets/svgs/back-reel.svg';
import NoteIcon from 'assets/svgs/note.svg';
import WaveformView from 'components/wave-form-view';
import MusicReel from 'components/music-reel';
import StyledVideo from 'components/styled/video';

interface EditPreviewReelProps {
  reel: ReelCreateData;
  setPreviewStep: (value: number) => void;
  setStep: (value: number) => void;
  handleChangeText: (text: ReelTextsData) => void;
  setReel: (reel: any) => void;
  handleChangeSticker: () => void;
  handleClickFilters: () => void;
  handleClickTexts: () => void;
  handleClickStickers: () => void;
}

function EditPreviewReel({
  reel,
  setPreviewStep,
  setStep,
  handleChangeText,
  setReel,
  handleChangeSticker,
  handleClickFilters,
  handleClickTexts,
  handleClickStickers
}: EditPreviewReelProps) {
  const [isPause, setIsPause] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const videoPlayerRef = useRef<VideoRef>(null);
  const [isEnded, setIsEnded] = useState(false);
  const [thumbnails, setThumbnails] = useState<string[]>([]);
  const [stepEditPreview, setStepEditPreview] = useState(1);
  const [tempVolume, setTempVolume] = useState(1);

  function formatTime(seconds: number) {
    const mins = Math.floor(seconds / 60);
    const secs = (seconds % 60).toFixed(2).padStart(5, '0');

    return `${mins}:${secs}`;
  }

  function renderReelContent() {
    if (!reel || !reel.content) {
      return null;
    }

    const isVideo =
      reel.content.content.uri.endsWith('.mp4') ||
      reel.content.content.uri.endsWith('.mov') ||
      reel.content.content.uri.endsWith('.avi');

    const uri = reel.content.content.uri.startsWith('/')
      ? `file://${reel.content.content.uri}`
      : reel.content.content.uri;

    const handleRewind = () => {
      if (!videoPlayerRef.current) return;

      if (currentTime >= 5) {
        videoPlayerRef.current.seek(currentTime - 5);
        setIsPause(false);
      } else {
        videoPlayerRef.current.seek(Math.max(duration - 5, 0));
        setIsPause(false);
      }
    };

    const handleForward = () => {
      if (!videoPlayerRef.current) return;

      if (currentTime + 5 >= duration) {
        videoPlayerRef.current.seek(duration);
      } else {
        videoPlayerRef.current.seek(currentTime + 5);
      }
    };

    return (
      <View className='flex-1 border-t'>
        <View
          className={`bg-black-10 flex-1 relative ${
            stepEditPreview !== 3 && 'max-h-[505px]'
          }`}>
          {isVideo ? (
            <View className='flex-row items-start pt-[16px] px-[17px] justify-between mb-[46px]'>
              <IconButton
                onPress={() => setPreviewStep(1)}
                className='mr-[30px] w-[40px] justify-center'>
                <ArrowIcon color='white' width={30} height={30} />
              </IconButton>
              <View className='flex-1 rounded-xl overflow-hidden border border-blue-2 max-h-[444px]'>
                <StyledVideo
                  ref={videoPlayerRef}
                  source={{ uri }}
                  className='w-full h-[444px]'
                  resizeMode='cover'
                  paused={isPause}
                  onProgress={({ currentTime }) => {
                    setCurrentTime(currentTime);
                    if (currentTime < duration) setIsEnded(false);
                  }}
                  onLoad={({ duration }) => setDuration(duration)}
                  onEnd={() => {
                    setIsEnded(true);
                    setIsPause(true);
                  }}
                  volume={1.0}
                />
              </View>
              <IconButton
                className='w-[40px] h-[40px] bg-red-8 rounded-full ml-[30px]'
                onPress={() => setStep(4)}>
                <ArrowLineIcon
                  color='white'
                  width={18}
                  height={18}
                  className='rotate-90'
                />
              </IconButton>
            </View>
          ) : (
            <View className='flex-1'>
              <View className='flex-row items-start pt-[16px] px-[17px] justify-between mb-[36px]'>
                <IconButton
                  onPress={() => setPreviewStep(1)}
                  className='mr-[30px] w-[40px] justify-center'>
                  <ArrowIcon color='white' width={30} height={30} />
                </IconButton>
                <View className='flex-1 rounded-xl overflow-hidden border border-blue-2 max-h-[444px]'>
                  <FastImage
                    className='w-full h-[444px]'
                    source={{ uri, priority: FastImage.priority.normal }}
                    resizeMode={FastImage.resizeMode.cover}
                  />
                </View>
                <IconButton
                  className='w-[40px] h-[40px] bg-red-8 rounded-full ml-[30px]'
                  onPress={() => setStep(4)}>
                  <ArrowLineIcon
                    color='white'
                    width={18}
                    height={18}
                    className='rotate-90'
                  />
                </IconButton>
              </View>
            </View>
          )}
        </View>
        {stepEditPreview === 3 ? (
          <View className='bg-black-10 px-5 pb-[60px]'>
            <Text className='font-inter font-normal text-[15px] text-lm-primary text-center mb-[20px]'>
              Volume
            </Text>
            <View className='flex-row items-center justify-between'>
              <Slider
                style={{
                  flex: 1,
                  height: 44
                }}
                minimumValue={0}
                maximumValue={1}
                value={tempVolume}
                minimumTrackTintColor='#3498ff'
                maximumTrackTintColor='#333842'
                thumbTintColor='#fff'
                onValueChange={setTempVolume}
              />
              <Text className='font-inter font-normal text-[14px] text-lm-primary ml-4'>
                {(tempVolume * 100).toFixed(0)}
              </Text>
            </View>
          </View>
        ) : (
          <View>
            {isVideo && (
              <View className='flex-row items-center justify-between bg-black-10 py-[10px] px-4'>
                <View className='flex-row items-center w-1/3'>
                  <Text className='font-inter font-normal text-[14px] text-lm-primary'>
                    {formatTime(currentTime)}
                  </Text>
                  <Text className='font-inter font-normal text-[14px] text-gray-21 mx-1'>
                    /
                  </Text>
                  <Text className='font-inter font-normal text-[14px] text-gray-21'>
                    {formatTime(duration)}
                  </Text>
                </View>
                <IconButton
                  onPress={() => {
                    if (isEnded && videoPlayerRef.current) {
                      videoPlayerRef.current.seek(0);
                      setIsPause(false);
                      setIsEnded(false);
                    } else {
                      setIsPause(!isPause);
                    }
                  }}
                  className='w-1/3'>
                  {isEnded || !isPause ? <PauseIcon /> : <PlayIcon />}
                </IconButton>
                <View className='flex-row items-center w-1/3 justify-end'>
                  <IconButton onPress={handleRewind} className='mr-[6px]'>
                    <BackReelIcon color='white' />
                  </IconButton>
                  <IconButton onPress={handleForward}>
                    <NextReelIcon
                      color={currentTime >= duration ? '#ffffff66' : 'white'}
                    />
                  </IconButton>
                </View>
              </View>
            )}
            <View className='max-h-[224px] px-4 mt-2 pb-5'>
              <View className='mb-3'>
                {isVideo && (
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    className='max-h-[24px] mt-2'>
                    <View className='flex-row items-start'>
                      {Array.from({ length: Math.floor(duration) }).map(
                        (_, i) => {
                          const showLabel = i % 5 === 0;
                          return (
                            <View
                              key={i}
                              className='flex-col items-center mr-[20px]'>
                              {showLabel ? (
                                <View>
                                  <Text className='text-gray-21 font-inter font-normal text-[10px] mb-[4px]'>
                                    {i}s
                                  </Text>
                                </View>
                              ) : (
                                <View className='w-[2px] h-[2px] rounded-full mt-[5px] bg-gray-21' />
                              )}
                            </View>
                          );
                        }
                      )}
                      <View className='flex-col items-center'>
                        <Text className='text-gray-21 font-inter font-normal text-[10px]'>
                          {Math.floor(duration)}s
                        </Text>
                      </View>
                    </View>
                  </ScrollView>
                )}
                {reel.music ? (
                  <TouchableOpacity
                    className='p-3 rounded-xl bg-dm-primary border border-blue-2 flex-row items-center justify-between mt-3'
                    onPress={() => setStepEditPreview(2)}>
                    <View className='flex-row items-center flex-1'>
                      <NoteIcon />
                      <View className='ml-[10px] flex-1'>
                        <Text className='font-inter font-normal text-[14px] text-lm-primary'>
                          Selected music
                        </Text>
                        <Text className='font-inter font-normal text-[12px] text-gray-20' numberOfLines={1}>
                          {reel.music?.name || reel.music?.fileName || 'Music selected'}
                          {reel.music?.artist_name ? ` • ${reel.music.artist_name}` : ''}
                        </Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    className='p-3 rounded-xl bg-dm-primary border border-blue-2 flex-row items-center mt-3'
                    onPress={() => setStepEditPreview(2)}>
                    <NoteIcon />
                    <Text className='font-inter font-normal text-[14px] text-lm-primary ml-[10px]'>
                      Add music
                    </Text>
                  </TouchableOpacity>
                )}
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  className='mt-2'>
                  <View className='flex-col'>
                    {reel.content.texts &&
                      reel.content.texts.length > 0 &&
                      reel.content.texts.map((text, index) => (
                        <TextReelLine
                          key={index}
                          text={text}
                          index={index}
                          widthLine={text.duration ? text.duration * 40 : 400}
                          handleChangeText={handleChangeText}
                          reel={reel}
                          setReel={setReel}
                        />
                      ))}
                    {reel.content.stickers &&
                      reel.content.stickers.length > 0 &&
                      reel.content.stickers.map((stiker, index) => (
                        <StickersReelLine
                          key={index}
                          stiker={stiker}
                          index={index}
                          widthLine={
                            stiker.duration ? stiker.duration * 40 : 400
                          }
                          handleChangeStiker={handleChangeSticker}
                          reel={reel}
                          setReel={setReel}
                        />
                      ))}
                    {reel.music && (
                      <WaveformView
                        waveformData={reel.music.waveform}
                        duration={reel.music.duration}
                        albumImage={reel.music.fileAlbumImage}
                        height={20}
                        audioUrl={reel.music.uri}
                        widthLine={duration ? duration * 40 : 400}
                        setStepEditPreview={setStepEditPreview}
                        setReel={setReel}
                      />
                    )}
                    {isVideo && (
                      <View className='flex-row'>
                        {thumbnails.map((uri, index) => (
                          <FastImage
                            key={index}
                            className={`h-[70px] w-[40px] object-cover border-l border-t border-b border-dm-primary ${
                              index === 0 && 'rounded-tl-xl rounded-bl-xl'
                            } ${
                              index === thumbnails.length - 1 &&
                              'rounded-tr-xl rounded-br-xl border-r'
                            }`}
                            source={{
                              uri,
                              priority: FastImage.priority.normal
                            }}
                            resizeMode={FastImage.resizeMode.cover}
                          />
                        ))}
                      </View>
                    )}
                  </View>
                </ScrollView>
              </View>
            </View>
          </View>
        )}
      </View>
    );
  }

  function handleChangeVolume() {
    if (reel?.music) {
      setReel((prev: any) => ({
        ...prev,
        music: { ...prev.music, volume: tempVolume }
      }));
      setStepEditPreview(1);
    }
  }

  useEffect(() => {
    let isMounted = true;

    const generateThumbnails = async () => {
      setThumbnails([]);
      const thumbs: string[] = [];

      const step = 1;
      const maxFrames = 50;
      const totalFrames = Math.min(Math.floor(duration / step), maxFrames);
      const uri = reel.content.content.uri.startsWith('file://')
        ? reel.content.content.uri
        : `file://${reel.content.content.uri}`;

      for (let i = 0; i < totalFrames; i++) {
        try {
          const result = await createThumbnail({
            url: uri,
            timeStamp: i * step * 1000
          });
          if (!isMounted) return;

          thumbs.push(result.path);
          setThumbnails(prev => [...prev, result.path]);

          await new Promise(r => setTimeout(r, 100));
        } catch (e) {
          console.warn('Thumbnail error at', i, e);
        }
      }
    };

    if (duration > 0) {
      generateThumbnails();
    }

    return () => {
      isMounted = false;
    };
  }, [duration]);

  useEffect(() => {
    if (reel && reel.content.texts) {
      setReel((prev: any) => {
        if (!prev) return prev;

        const updatedTexts = prev.content.texts.map((text: ReelTextsData) => {
          if (
            text.duration === undefined ||
            text.duration === null ||
            text.duration === 0
          ) {
            return {
              ...text,
              duration: duration ?? 10000
            };
          }
          return text;
        });

        return {
          ...prev,
          content: {
            ...prev.content,
            texts: updatedTexts
          }
        };
      });
    }

    if (reel && reel.content.stickers) {
      setReel((prev: any) => {
        if (!prev) return prev;

        const updatedStickers = prev.content.stickers.map(
          (sticker: ReelTextsData) => {
            if (
              sticker.duration === undefined ||
              sticker.duration === null ||
              sticker.duration === 0
            ) {
              return {
                ...sticker,
                duration: duration ?? 10000
              };
            }
            return sticker;
          }
        );

        return {
          ...prev,
          content: {
            ...prev.content,
            stickers: updatedStickers
          }
        };
      });
    }
  }, [duration]);

  return (
    <View className='flex-1'>
      {stepEditPreview === 1 && (
        <View className='flex-1'>
          {renderReelContent()}
          <View className='flex-row items-center justify-center pt-[10px] pb-[32px] px-5 border-t border-gray-2'>
            <TouchableOpacity
              className='flex-col items-center mx-5'
              onPress={handleClickFilters}>
              <FilterIcon />
              <Text className='font-inter font-normal text-[12px] text-lm-primary mt-2'>
                Filters
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className='flex-col items-center mx-5'
              onPress={() => setStepEditPreview(2)}>
              <MusicIcon />
              <Text className='font-inter font-normal text-[12px] text-lm-primary mt-2'>
                Audio
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className='flex-col items-center mx-5'
              onPress={handleClickTexts}>
              <TextIcon />
              <Text className='font-inter font-normal text-[12px] text-lm-primary mt-2'>
                Text
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className='flex-col items-center mx-5'
              onPress={handleClickStickers}>
              <SmileIcon />
              <Text className='font-inter font-normal text-[12px] text-lm-primary mt-2'>
                Sticker
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
      {stepEditPreview === 2 && (
        <MusicReel setPreviewStep={setStepEditPreview} setReel={setReel} />
      )}
      {stepEditPreview === 3 && (
        <View className='flex-1'>
          {renderReelContent()}
          <View className='flex-row items-center pt-[10px] px-5 border-t border-gray-2'>
            <View className='flex-1 w-1/2 pr-[6px]'>
              <TouchableOpacity
                className='flex-col items-center bg-gray-2 py-3 rounded-xl'
                onPress={() => setStepEditPreview(1)}>
                <Text className='font-inter font-normal text-[15px] text-lm-primary'>
                  Cancel
                </Text>
              </TouchableOpacity>
            </View>
            <View className='flex-1 w-1/2 pl-[6px]'>
              <TouchableOpacity
                className='flex-col items-center bg-red-11 py-3 rounded-xl'
                onPress={handleChangeVolume}>
                <Text className='font-inter font-normal text-[15px] text-lm-primary'>
                  Apply
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

export default EditPreviewReel;
