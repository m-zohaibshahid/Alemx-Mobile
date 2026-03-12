import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Text, TouchableOpacity, View, Platform, InteractionManager } from 'react-native';

import RNFS from 'react-native-fs';
import { FlashList } from '@shopify/flash-list';
import TrackPlayer, {
  State,
  usePlaybackState
} from 'react-native-track-player';

import SearchReels from 'components/search-reels';
import IconButton from 'components/icon-button';
import TextPrimary from 'components/typography/text-primary';
import { showErrorToast } from 'lib/utils/toast';

import { fetchMusicData, JamendoTrack } from 'services/music/search-music';

import ArrowIcon from 'assets/svgs/backArrowIcon.svg';
import CloseIcon from 'assets/svgs/close-reel.svg';
import PlayIcon from 'assets/svgs/play.svg';
import PauseIcon from 'assets/svgs/pause.svg';

import FastImage from 'react-native-fast-image';

interface PickSmileReelProps {
  setPreviewStep: (step: number) => void;
  setReel: (reel: any) => void;
}

function MusicReel({ setPreviewStep, setReel }: PickSmileReelProps) {
  const [searchValue, setSearchValue] = useState('');
  const [music, setMusic] = useState<JamendoTrack[]>([]);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [downloadingMusic, setDownloadingMusic] = useState<{
    track: JamendoTrack | null;
    progress: number;
    isDownloading: boolean;
  }>({
    track: null,
    progress: 0,
    isDownloading: false
  });
  const [downloadJobId, setDownloadJobId] = useState<number | null>(null);
  const [currentTrack, setCurrentTrack] = useState<JamendoTrack | null>(null);
  const playbackState = usePlaybackState();
  const [isTrackPlaying, setIsTrackPlaying] = useState(false);
  const [isPlayerReady, setIsPlayerReady] = useState(false);
  const [downloadAbortController, setDownloadAbortController] =
    useState<AbortController | null>(null);
  const isPlayerSetupRef = useRef(false);
  const downloadCancelledRef = useRef(false);
  const currentDownloadPathRef = useRef<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    const setup = async () => {
      if (!isPlayerSetupRef.current) {
        try {
          await TrackPlayer.setupPlayer();
          isPlayerSetupRef.current = true;
        } catch (setupError: any) {
          // If player is already initialized, that's okay
          if (setupError?.message?.includes('already been initialized')) {
            isPlayerSetupRef.current = true;
          } else {
          console.error('Error setting up TrackPlayer:', setupError);
          return;
          }
        }
      }
      if (isMounted) {
        setIsPlayerReady(true);
      }
    };
    setup();
    return () => {
      isMounted = false;
      setIsPlayerReady(false);
      TrackPlayer.reset().catch(() => {});
    };
  }, []);

  const playTrack = useCallback(
    async (track: JamendoTrack) => {
      if (!isPlayerReady) return;
      try {
        const currentState = await TrackPlayer.getState();

        if (currentTrack?.id === track.id) {
          if (currentState === State.Playing) {
            await TrackPlayer.pause();
            setIsTrackPlaying(false);
          } else {
            await TrackPlayer.play();
            setIsTrackPlaying(true);
          }
          return;
        }
        await TrackPlayer.reset();
        if (!track.audio) {
          console.error('Track audio URL is missing');
          return;
        }

        await TrackPlayer.add({
          id: track.id.toString(),
          url: track.audio,
          title: track.name,
          artist: track.artist_name,
          artwork: track.album_image,
          duration: track.duration
        });
        setCurrentTrack(track);
        try {
          await TrackPlayer.play();
          setIsTrackPlaying(true);
        } catch (playError) {
          console.error('Error playing track:', playError);
          setIsTrackPlaying(false);
        }
      } catch (error) {
        console.error('Error in playTrack:', error);
      }
    },
    [currentTrack, isPlayerReady]
  );

  useEffect(() => {
    if (
      playbackState === (State.Paused as any) ||
      playbackState === (State.Stopped as any)
    ) {
      setIsTrackPlaying(false);
      setCurrentTrack(null);
    } else if (playbackState === (State.Playing as any)) {
      setIsTrackPlaying(true);
    }
  }, [playbackState]);

  function handleSearch(value: string) {
    setSearchValue(value);
  }

  function formatDuration(seconds: number) {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min}:${sec.toString().padStart(2, '0')}`;
  }

  const loadMoreMusic = useCallback(
    async (isNewSearch: boolean = false) => {
      if (isLoading || (!hasMore && !isNewSearch)) return;

      setIsLoading(true);
      try {
        const currentOffset = isNewSearch ? 0 : offset;
        const { data, nextPage } = await fetchMusicData(
          searchValue,
          20,
          currentOffset
        );

        const filteredResults = data.results.slice(1);

        if (isNewSearch) {
          setMusic(filteredResults);
        } else {
          setMusic(prev => [...prev, ...filteredResults]);
        }

        setOffset(currentOffset + data.results.length);
        setHasMore(!!nextPage);
      } catch (e) {
        console.log('Error fetch music: ' + e);
      } finally {
        setIsLoading(false);
      }
    },
    [searchValue, offset, isLoading, hasMore]
  );

  const handleEndReached = useCallback(() => {
    if (!isLoading && hasMore) {
      loadMoreMusic();
    }
  }, [isLoading, hasMore, loadMoreMusic]);

  const cancelDownload = useCallback(() => {
    const jobId = downloadJobId;
    const controller = downloadAbortController;
    const pathToDelete = currentDownloadPathRef.current;

    downloadCancelledRef.current = true;
    currentDownloadPathRef.current = null;
    setDownloadAbortController(null);
    setDownloadJobId(null);
    setDownloadingMusic({ track: null, progress: 0, isDownloading: false });

    if (controller) {
      try {
        controller.abort();
      } catch (_) {}
    }

    (async () => {
      try {
        if (Platform.OS === 'android' && pathToDelete) {
          try {
            const exists = await RNFS.exists(pathToDelete);
            if (exists) await RNFS.unlink(pathToDelete);
          } catch (_) {}
        } else if (Platform.OS !== 'android' && jobId != null) {
          try {
            await RNFS.stopDownload(jobId);
          } catch (_) {}
        }
      } catch (_) {}
    })();
  }, [downloadJobId, downloadAbortController]);

  async function handlePickMusic(music: JamendoTrack) {
    console.log('🎵 handlePickMusic called with:', {
      musicId: music.id,
      musicName: music.name,
      audiodownload: music.audiodownload,
      audiodownloadAllowed: music.audiodownload_allowed
    });

    // Validate URL before attempting download
    // Try audiodownload first, fallback to audio if audiodownload is not available
    let downloadUrl = music.audiodownload || music.audio || '';
    
    if (!downloadUrl || downloadUrl.trim() === '') {
      console.error('❌ Music download URL is empty or invalid', {
        audiodownload: music.audiodownload,
        audio: music.audio
      });
      showErrorToast('Music download URL is not available');
      return;
    }

    // Trim whitespace
    downloadUrl = downloadUrl.trim();

    // Check if URL is valid HTTP/HTTPS URL
    const isValidUrl = downloadUrl.startsWith('http://') || downloadUrl.startsWith('https://');
    if (!isValidUrl) {
      console.error('❌ Invalid URL format:', downloadUrl);
      showErrorToast('Invalid music URL format');
      return;
    }

    // Validate URL format using URL constructor
    try {
      const urlObj = new URL(downloadUrl);
      if (!urlObj.hostname || urlObj.hostname.trim() === '') {
        throw new Error('Invalid hostname');
      }
      console.log('✅ URL validation passed:', {
        protocol: urlObj.protocol,
        hostname: urlObj.hostname,
        pathname: urlObj.pathname.substring(0, 50)
      });
    } catch (urlError) {
      console.error('❌ URL validation failed:', urlError, 'URL:', downloadUrl);
      showErrorToast('Invalid music URL format');
      return;
    }

    // Check if download is allowed (only if audiodownload_allowed field exists)
    if (music.audiodownload_allowed === false && music.audiodownload) {
      console.error('❌ Audio download not allowed for this track');
      showErrorToast('Download not allowed for this track');
      return;
    }

    console.log('✅ Using download URL:', downloadUrl.substring(0, 100));

    const uniqueSuffix = Date.now();
    const fileName = `${music.id}_${music.name.replace(
      /[^a-z0-9]/gi,
      '_'
    )}_${uniqueSuffix}.mp3`;
    const downloadDest = `${RNFS.DocumentDirectoryPath}/${fileName}`;

    try {
      if (downloadJobId !== null || downloadAbortController) {
        cancelDownload();
        await new Promise(r => setTimeout(r, 200));
      }

      currentDownloadPathRef.current = downloadDest;
      downloadCancelledRef.current = false;
      setDownloadingMusic({
        track: music,
        progress: 0,
        isDownloading: true
      });

      try {
        const exists = await RNFS.exists(downloadDest);
        if (exists) {
          await RNFS.unlink(downloadDest);
        }
      } catch (e) {
        console.log('Error checking/deleting existing file:', e);
      }

      const abortController = new AbortController();
      setDownloadAbortController(abortController);


      const downloadResult = await RNFS.downloadFile({
        fromUrl: downloadUrl,
        toFile: downloadDest,
        begin: res => {
          console.log('🎵 Download started, jobId:', res.jobId);
          if (Platform.OS === 'android') {
            setDownloadJobId(res.jobId);
          }
        },
        progress: res => {
          const progress = res.contentLength > 0 ? res.bytesWritten / res.contentLength : 0;
          setDownloadingMusic(prev => ({
            ...prev,
            progress
          }));
        }
      }).promise;

      console.log('🎵 Download result:', {
        statusCode: downloadResult.statusCode,
        bytesWritten: downloadResult.bytesWritten,
        platform: Platform.OS
      });

      if (downloadResult.statusCode === 200) {
        if (downloadCancelledRef.current) {
          try {
            const exists = await RNFS.exists(downloadDest);
            if (exists) await RNFS.unlink(downloadDest);
          } catch (_) {}
          return;
        }
        const fileInfo = await RNFS.stat(downloadDest);
        console.log('🎵 File info:', {
          isFile: fileInfo.isFile(),
          size: fileInfo.size,
          path: downloadDest
        });

        if (fileInfo.isFile() && fileInfo.size > 0) {
          if (downloadCancelledRef.current) {
            try {
              const exists = await RNFS.exists(downloadDest);
              if (exists) await RNFS.unlink(downloadDest);
            } catch (_) {}
            return;
          }
          const musicData = {
            id: music.id,
            fileAlbumImage: music.album_image,
            fileSize: fileInfo.size,
            fileName: fileName,
            type: 'audio/mpeg',
            uri: downloadDest,
            height: 0,
            width: 0,
            waveform: music.waveform,
            duration: music.duration,
            volume: 1,
            startTime: null,
            endTime: null,
            name: music.name,
            artist_name: music.artist_name
          };
          console.log('🎵 MusicReel - Setting music data:', musicData);
          console.log('🎵 MusicReel - Music name:', musicData.name);
          console.log('🎵 MusicReel - Music artist:', musicData.artist_name);
          setReel((prev: any) => {
            if (!prev) {
              console.error('❌ MusicReel - No previous reel state found');
              return prev;
            }
            
            // Preserve all existing content including texts and stickers
            const updated = {
              ...prev,
              music: musicData,
              // Explicitly preserve content to ensure texts/stickers are not lost
              content: prev.content ? {
                ...prev.content,
                texts: prev.content.texts || [],
                stickers: prev.content.stickers || []
              } : prev.content
            };
            
            console.log('🎵 MusicReel - Updated reel with music:', {
              hasMusic: !!updated.music,
              hasContent: !!updated.content,
              textsCount: updated.content?.texts?.length || 0,
              stickersCount: updated.content?.stickers?.length || 0,
              texts: updated.content?.texts,
              stickers: updated.content?.stickers
            });
            
            return updated;
          });
          setTimeout(() => setPreviewStep(1), 0);
        } else {
          console.error('❌ File is not valid or empty');
          showErrorToast('Failed to download music file');
        }
      } else {
        console.error('❌ Download failed with status:', downloadResult.statusCode);
        showErrorToast(`Download failed: ${downloadResult.statusCode}`);
      }
    } catch (error: any) {
      console.error('❌ Error in handlePickMusic:', error);
      console.error('❌ Error details:', {
        message: error.message,
        name: error.name,
        code: error.code,
        url: downloadUrl?.substring(0, 100),
        stack: error.stack
      });
      
      if (error.name !== 'AbortError') {
        // Provide user-friendly error messages
        let errorMessage = 'Failed to download music';
        if (error.message?.includes('unsupported URL') || error.message?.includes('hostname could not be found')) {
          errorMessage = 'Invalid music URL or server not reachable. Please try another track.';
        } else if (error.message?.includes('network') || error.message?.includes('connection')) {
          errorMessage = 'Network error. Please check your internet connection.';
        } else if (error.message) {
          errorMessage = error.message;
        }
        showErrorToast(errorMessage);
      }
      
      // Cleanup on error
      try {
        const exists = await RNFS.exists(downloadDest);
        if (exists) {
          await RNFS.unlink(downloadDest);
        }
      } catch (e) {
        console.log('Error cleaning up after failed download:', e);
      }
    } finally {
      currentDownloadPathRef.current = null;
      setDownloadJobId(null);
      setDownloadAbortController(null);
      setDownloadingMusic({
        track: null,
        progress: 0,
        isDownloading: false
      });
    }
  }

  useEffect(() => {
    setOffset(0);
    setHasMore(true);
    loadMoreMusic(true);
  }, [searchValue]);

  return (
    <View className='w-full h-full'>
      <View className='flex-row items-center bg-primary-bg p-4'>
        <IconButton onPress={() => setPreviewStep(1)}>
          <ArrowIcon />
        </IconButton>
        <TextPrimary
          className='flex-1 text-xl font-int-regular ml-3 bottom-[1px]'
          numberOfLines={1}
          ellipsizeMode='tail'>
          Music
        </TextPrimary>
      </View>
      <View className='mb-[22px] px-4'>
        <SearchReels value={searchValue} placeholder='Search for music' handleChange={handleSearch} />
      </View>
      <View className='flex-1 px-4'>
        {downloadingMusic.isDownloading && downloadingMusic.track && (
          <View className='absolute bottom-4 left-0 right-0 z-10 px-[56px]'>
            <View className='py-[6px] pl-[6px] pr-4 rounded-3xl bg-lm-primary flex-row items-center justify-between'>
              <View className='flex-row items-center'>
                <FastImage
                  className='w-[40px] h-[40px] object-cover rounded-full mr-2'
                  source={{
                    uri: downloadingMusic.track?.album_image,
                    priority: FastImage.priority.normal
                  }}
                  resizeMode={FastImage.resizeMode.cover}
                />
                <Text className='font-inter font-medium text-[15px] text-black-9 ml-2'>
                  Add Song {Math.round(downloadingMusic.progress * 100)}%
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => {
                  InteractionManager.runAfterInteractions(() => {
                    try {
                      cancelDownload();
                    } catch (_) {}
                  });
                }}
                activeOpacity={0.5}
                hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
                style={{
                  padding: 10,
                  zIndex: 1000
                }}>
                <View
                  style={{ opacity: downloadingMusic.isDownloading ? 1 : 0.5 }}>
                  <CloseIcon />
                </View>
              </TouchableOpacity>
            </View>
          </View>
        )}
        <FlashList
          data={music}
          estimatedItemSize={200}
          keyExtractor={item => item.id.toString()}
          showsVerticalScrollIndicator={false}
          extraData={[searchValue, isLoading, currentTrack, isTrackPlaying]}
          renderItem={({ item }) => (
            <View className='flex-row items-center my-[5px]'>
              {/* <TouchableOpacity className='relative w-[50px] h-[50px] mr-2'>
                <FastImage
                  className='w-[50px] h-[50px] object-cover rounded'
                  source={{
                    uri: item.album_image,
                    priority: FastImage.priority.normal
                  }}
                  resizeMode={FastImage.resizeMode.cover}
                />
                <View className='absolute top-0 left-0 w-full h-full bg-black-9 opacity-50 z-10' />
                <View className='absolute top-0 left-0 w-full h-full z-20 justify-center items-center'>
                  <PlayIcon />
                </View>
              </TouchableOpacity> */}
              <TouchableOpacity
                className='relative w-[50px] h-[50px] mr-2'
                onPress={() => playTrack(item)}>
                <FastImage
                  className='w-[50px] h-[50px] object-cover rounded'
                  source={{ uri: item.album_image }}
                  resizeMode={FastImage.resizeMode.cover}
                />
                <View className='absolute top-0 left-0 w-full h-full bg-black-9 opacity-50 z-10' />
                <View className='absolute top-0 left-0 w-full h-full z-20 justify-center items-center'>
                  {currentTrack?.id === item.id && isTrackPlaying ? (
                    <PauseIcon />
                  ) : (
                    <PlayIcon />
                  )}
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                className='flex-row items-center my-[10px] flex-1'
                onPress={() => handlePickMusic(item)}>
                <View>
                  <Text className='font-inter font-normal text-[16px] text-lm-primary'>
                    {item.name}
                  </Text>
                  <Text className='font-inter font-normal text-[14px] text-gray-21'>
                    {item.artist_name} • {formatDuration(item.duration)}
                  </Text>
                </View>
              </TouchableOpacity>
            </View>
          )}
          onEndReached={handleEndReached}
          onEndReachedThreshold={0.5}
          ListFooterComponent={() =>
            isLoading ? (
              <View className='py-4 items-center'>
                <Text className='text-gray-21'>Loading more...</Text>
              </View>
            ) : null
          }
        />
      </View>
    </View>
  );
}

export default MusicReel;
