import { BottomSheetModal } from "@gorhom/bottom-sheet";
import React, { useState, useEffect, useCallback, useRef } from "react";
import TrackPlayer, { State as TrackPlayerState, Capability } from "react-native-track-player";
import {
    View,
    Text,
    TouchableOpacity,
    ActivityIndicator,
    Keyboard,
    Platform,
    PermissionsAndroid,
    Alert,
    ScrollView,
} from "react-native";
import {
    BottomSheetFlatList,
    BottomSheetBackdropProps,
} from "@gorhom/bottom-sheet";
import IconButton from "components/icon-button";
import BookmarkIcon from "assets/svgs/book_mark.svg";
import BookMarkedIcon from "assets/svgs/book_marked.svg";
import PlayIcon from "assets/svgs/play.svg";
import PauseIcon from "assets/svgs/pause-reels.svg";
import CloseIcoe from "assets/svgs/close.svg";
import BackArrow from "assets/svgs/back_white_arrow.svg";
import FastImage from "react-native-fast-image";
import SheetBackrop from "components/bottom-sheets/sheet-backdrop";
import RNFS from 'react-native-fs';
import CloseIcon from "assets/svgs/close_icon.svg";

import {
    useRecommendedMusic,
    useTrendingMusic,
    useEnergeticMusic,
    useBookmarkedMusic,
    useSearchMusic,
    useMusicByMood,
    useMusicByGenre,
} from "services/music/stories";
import SearchReels from "components/search-reels";
import { EnergeticMusicItem } from "services/music/stories/energetic-music";
import Skeleton from "components/skeleton";
import { reelsMusicBookmark, reelsMusicBookmarkDelete, useReelsMusicBookmarked } from "services/music/search-music";

interface MusicActionSheetProps {
    ref: React.RefObject<import("@gorhom/bottom-sheet").BottomSheetModal | null>;
    onMusicSelect?: (musicPath: string, musicInfo: any) => void;
    addMusicToStory?: () => void;
    onDismiss?: () => void;
}

type MusicCategory =
    | "Recommended"
    | "Bookmarks"
    | "Trending"
    | "Energetic"
    | "Mood"
    | "Genre";

const categories: MusicCategory[] = [
    "Recommended",
    "Bookmarks",
    "Trending",
    "Energetic",
    "Mood",
    "Genre",
];

const moodFilters = [
    "happy", "energetic", "calm", "relaxing",
    "romantic", "uplifting", "cool", "epic"
];

const genreFilters = [
    "pop", "rock", "electronic", "jazz",
    "classical", "hip-hop", "indie", "r&b"
];

const INITIAL_LIMIT = 20;
const SUBSEQUENT_LIMIT = 20;
const TOTAL_ITEMS_PER_PAGE = 100;

const MusicActionSheet = ({
    ref,
    onMusicSelect,
    addMusicToStory,
    onDismiss
}: MusicActionSheetProps) => {
    const [selectedCategory, setSelectedCategory] =
        useState<MusicCategory>("Recommended");
    const [activeSheet, setActiveSheet] = useState<"main" | "sub">("main");
    const [isSearchFocused, setIsSearchFocused] = useState(false);
    const [keyboardAppeared, setKeyboardAppeared] = useState(false);
    const [currentTrackId, setCurrentTrackId] = useState<string | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTrackUrl, setCurrentTrackUrl] = useState<string | null>(null);
    const [showDownloadButton, setShowDownloadButton] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [searchKey, setSearchKey] = useState("");
    const [downloadingMusic, setDownloadingMusic] = useState<{
        progress: number;
        isDownloading: boolean;
        currentTrack: EnergeticMusicItem | null;
    }>({ progress: 0, isDownloading: false, currentTrack: null });

    const currentTrackRef = useRef<any | null>(null);
    const [downloadedTracks, setDownloadedTracks] = useState<Record<string, { path: string; info?: any }>>({});
    const DOWNLOADED_MUSIC_FILE = `${RNFS.DocumentDirectoryPath}/downloaded_music.json`;
    const [loadedCategories, setLoadedCategories] = useState<Record<string, boolean>>({
        Recommended: false,
        Bookmarks: false,
        Trending: false,
        Energetic: false,
        Mood: false,
        Genre: false,
        search: false,
    });

    const [categoryPages, setCategoryPages] = useState<Record<string, number>>({
        Recommended: 1,
        Bookmarks: 1,
        Trending: 1,
        Energetic: 1,
        Mood: 1,
        Genre: 1,
        search: 1,
    });

    const [loadedItemsPerPage, setLoadedItemsPerPage] = useState<Record<string, number>>({
        Recommended: INITIAL_LIMIT,
        Bookmarks: INITIAL_LIMIT,
        Trending: INITIAL_LIMIT,
        Energetic: INITIAL_LIMIT,
        Mood: INITIAL_LIMIT,
        Genre: INITIAL_LIMIT,
        search: INITIAL_LIMIT,
    });

    const [hasMoreMap, setHasMoreMap] = useState<Record<string, boolean>>({
        Recommended: true,
        Bookmarks: true,
        Trending: true,
        Energetic: true,
        Mood: true,
        Genre: true,
        search: true,
    });

    const [loadingMore, setLoadingMore] = useState(false);

    const [categoryData, setCategoryData] = useState<Record<string, {
        items: EnergeticMusicItem[];
        totalLoaded: number;
        hasMore: boolean;
        isLoading: boolean;
    }>>({
        Recommended: { items: [], totalLoaded: 0, hasMore: true, isLoading: false },
        Bookmarks: { items: [], totalLoaded: 0, hasMore: true, isLoading: false },
        Trending: { items: [], totalLoaded: 0, hasMore: true, isLoading: false },
        Energetic: { items: [], totalLoaded: 0, hasMore: true, isLoading: false },
        Mood: { items: [], totalLoaded: 0, hasMore: true, isLoading: false },
        Genre: { items: [], totalLoaded: 0, hasMore: true, isLoading: false },
        search: { items: [], totalLoaded: 0, hasMore: true, isLoading: false },
    });

    // Filter states
    const [selectedMood, setSelectedMood] = useState("happy");
    const [selectedGenre, setSelectedGenre] = useState("pop");
    const [showMoodFilters, setShowMoodFilters] = useState(false);
    const [showGenreFilters, setShowGenreFilters] = useState(false);

    useEffect(() => {
        (async function load() {
            try {
                const exists = await RNFS.exists(DOWNLOADED_MUSIC_FILE);
                if (exists) {
                    const txt = await RNFS.readFile(DOWNLOADED_MUSIC_FILE, "utf8");
                    setDownloadedTracks(JSON.parse(txt));
                }
            } catch (err) {
                console.log("load downloaded tracks error", err);
            }
        })();
    }, []);

    const saveDownloadedTracksToFile = async (map: Record<string, { path: string; info?: any }>) => {
        try {
            await RNFS.writeFile(DOWNLOADED_MUSIC_FILE, JSON.stringify(map), "utf8");
        } catch (err) {
            console.log("save downloaded tracks error", err);
        }
    };

    const requestStoragePermission = async () => {
        if (Platform.OS === "android" && Platform.Version < 33) {
            try {
                const granted = await PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
                    {
                        title: "Storage Permission",
                        message: "App needs access to storage to download music",
                        buttonPositive: "OK",
                    }
                );
                return granted === PermissionsAndroid.RESULTS.GRANTED;
            } catch (err) {
                console.log("permission error", err);
                return false;
            }
        }
        return true;
    };

    const getDownloadUrl = (item: any) => {
        return item?.music_url || item?.music?.music_url || item?.audio || item?.url || "";
    };

    const handleMusicDownload = async (item: any) => {
        const url = getDownloadUrl(item);
        if (!url) {
            Alert.alert("No URL", "Unable to find a download URL for this track.");
            return;
        }

        if (downloadedTracks[item.id]) {
            const exists = await RNFS.exists(downloadedTracks[item.id].path).catch(() => false);
            if (exists) {
                setDownloadingMusic({ progress: 1, isDownloading: false, currentTrack: item });
                setShowDownloadButton(true);
                return;
            }
            const copy = { ...downloadedTracks };
            delete copy[item.id];
            setDownloadedTracks(copy);
            await saveDownloadedTracksToFile(copy);
        }

        const allowed = await requestStoragePermission();
        if (!allowed) {
            Alert.alert("Permission required", "Storage permission is required to download music.");
            return;
        }

        const dir = Platform.OS === "android" ? RNFS.DownloadDirectoryPath : RNFS.DocumentDirectoryPath;
        const safeName = `${(item.name || item.music?.name || "track").replace(/[^a-zA-Z0-9_-]/g, "_")}_${item.id}.mp3`;
        const dest = `${dir}/${safeName}`;

        setDownloadingMusic({ progress: 0, isDownloading: true, currentTrack: item });
        setShowDownloadButton(false);

        try {
            const download = RNFS.downloadFile({
                fromUrl: url,
                toFile: dest,
                progressDivider: 1,
                progress: (res) => {
                    const progress = res.contentLength > 0 ? res.bytesWritten / res.contentLength : 0;
                    setDownloadingMusic((p) => ({ ...p, progress }));
                },
            });
            const res = await download.promise;
            if (res.statusCode === 200) {
                const newMap = {
                    ...downloadedTracks,
                    [item.id]: { path: dest, info: { id: item.id, name: item.name } },
                };
                setDownloadedTracks(newMap);
                await saveDownloadedTracksToFile(newMap);
                setDownloadingMusic({ progress: 1, isDownloading: false, currentTrack: item });
                setShowDownloadButton(true);
            } else {
                Alert.alert("Download failed", "Please try again.");
                setShowDownloadButton(false);
                setDownloadingMusic({ progress: 0, isDownloading: false, currentTrack: null });
            }
        } catch (err) {
            console.log("download error", err);
            Alert.alert("Download error", "Something went wrong while downloading.");
            setShowDownloadButton(false);
            setDownloadingMusic({ progress: 0, isDownloading: false, currentTrack: null });
        }
    };

    const handleMusicTextPress = async (item: any) => {
        currentTrackRef.current = item;

        const entry = downloadedTracks[item.id];
        if (entry) {
            const exists = await RNFS.exists(entry.path).catch(() => false);
            if (exists) {
                setDownloadingMusic({ progress: 1, isDownloading: false, currentTrack: item });
                setShowDownloadButton(true);
                return;
            } else {
                const copy = { ...downloadedTracks };
                delete copy[item.id];
                setDownloadedTracks(copy);
                await saveDownloadedTracksToFile(copy);
            }
        }

        setDownloadingMusic({ progress: 0, isDownloading: true, currentTrack: item });
        setShowDownloadButton(false);
        await handleMusicDownload(item);
    };

    const handleAddSongPress = async () => {
        const item = downloadingMusic.currentTrack || currentTrackRef.current;
        if (!item) {
            setShowDownloadButton(false);
            return;
        }

        const entry = downloadedTracks[item.id];
        let uri = getDownloadUrl(item);
        if (entry && entry.path) {
            uri = entry.path.startsWith("file://") ? entry.path : `file://${entry.path}`;
        }

        onMusicSelect?.(uri, { originalItem: item });
        addMusicToStory?.();
        setShowDownloadButton(false);
        setDownloadingMusic({ progress: 0, isDownloading: false, currentTrack: null });
        ref?.current?.dismiss();
    };

    const getCurrentKey = () => {
        return searchKey ? "search" : selectedCategory;
    };

    const getCurrentPage = () => {
        const key = getCurrentKey();
        return categoryPages[key] || 1;
    };

    const getCurrentLimit = () => {
        const key = getCurrentKey();
        return loadedItemsPerPage[key] || INITIAL_LIMIT;
    };

    // ========== API HOOKS ==========
    const recommendedMusic = useRecommendedMusic(
        categoryPages.Recommended,
        loadedItemsPerPage.Recommended
    );

    const trendingMusic = useTrendingMusic(
        categoryPages.Trending,
        loadedItemsPerPage.Trending
    );

    const energeticMusic = useEnergeticMusic(
        categoryPages.Energetic,
        loadedItemsPerPage.Energetic
    );

    const bookmarkedMusic = useBookmarkedMusic(
        categoryPages.Bookmarks,
        loadedItemsPerPage.Bookmarks
    );

    const moodMusic = useMusicByMood(
        selectedMood,
        categoryPages.Mood,
        loadedItemsPerPage.Mood
    );

    const genreMusic = useMusicByGenre(
        selectedGenre,
        categoryPages.Genre,
        loadedItemsPerPage.Genre
    );

    const searchMusic = useSearchMusic(
        searchKey,
        "all",
        categoryPages.search,
        loadedItemsPerPage.search
    );

    const reelbookark = useReelsMusicBookmarked();

    // Keyboard listeners
    useEffect(() => {
        const showSubscription = Keyboard.addListener(
            "keyboardDidShow",
            () => setKeyboardAppeared(true)
        );
        const hideSubscription = Keyboard.addListener(
            "keyboardDidHide",
            () => setKeyboardAppeared(false)
        );

        return () => {
            showSubscription.remove();
            hideSubscription.remove();
        };
    }, []);

    // Update category data when API responses come in
    useEffect(() => {

        const updateCategoryData = (key: string, data: any, isLoading: boolean) => {
            // Mark this category as loaded
            if (!loadedCategories[key] && !isLoading && data?.data) {
                setLoadedCategories(prev => ({ ...prev, [key]: true }));
            }

            if (isLoading) {
                // Only update loading state for the active category
                if (key === getCurrentKey()) {
                    setCategoryData(prev => ({
                        ...prev,
                        [key]: { ...prev[key], isLoading }
                    }));
                }
                return;
            }

            if (!data || !data.data) {
                setCategoryData(prev => ({
                    ...prev,
                    [key]: { items: [], totalLoaded: 0, hasMore: true, isLoading: false }
                }));
                return;
            }

            const items = Array.isArray(data.data) ? data.data : data.data.data || [];
            const currentLimit = loadedItemsPerPage[key] || INITIAL_LIMIT;


            setCategoryData(prev => ({
                ...prev,
                [key]: {
                    items: items.slice(0, currentLimit),
                    totalLoaded: items.length,
                    hasMore: items.length >= currentLimit && currentLimit < TOTAL_ITEMS_PER_PAGE,
                    isLoading: false
                }
            }));

            setHasMoreMap(prev => ({
                ...prev,
                [key]: items.length >= currentLimit
            }));
        };

        // Update all categories with their respective data
        updateCategoryData("Recommended", recommendedMusic.data, recommendedMusic.isLoading);
        updateCategoryData("Trending", trendingMusic.data, trendingMusic.isLoading);
        updateCategoryData("Energetic", energeticMusic.data, energeticMusic.isLoading);
        updateCategoryData("Bookmarks", bookmarkedMusic.data, bookmarkedMusic.isLoading);
        updateCategoryData("Mood", moodMusic.data, moodMusic.isLoading);
        updateCategoryData("Genre", genreMusic.data, genreMusic.isLoading);
        updateCategoryData("search", searchMusic.data, searchMusic.isLoading);

    }, [
        selectedCategory,
        searchKey,
        selectedMood,
        selectedGenre,
        recommendedMusic.data,
        recommendedMusic.isLoading,
        trendingMusic.data,
        trendingMusic.isLoading,
        energeticMusic.data,
        energeticMusic.isLoading,
        bookmarkedMusic.data,
        bookmarkedMusic.isLoading,
        moodMusic.data,
        moodMusic.isLoading,
        genreMusic.data,
        genreMusic.isLoading,
        searchMusic.data,
        searchMusic.isLoading,
        categoryPages,
        loadedItemsPerPage,
        loadedCategories,
    ]);

    const renderBackdrop = useCallback(
        (props: BottomSheetBackdropProps) => <SheetBackrop {...props} />,
        []
    );

    const handleCloseSheet = () => {
        setCurrentTrackId(null);
        setIsPlaying(false);
        setSearchQuery("");
        setSearchKey("");
        setSelectedMood("happy");
        setSelectedGenre("pop");
        setShowMoodFilters(false);
        setShowGenreFilters(false);
        ref?.current?.dismiss();
    };

    const handleBackFromSubSheet = () => {
        setActiveSheet("main");
        setSelectedCategory("Recommended");
        setSearchQuery("");
        setSearchKey("");
        setShowMoodFilters(false);
        setShowGenreFilters(false);
    };

    const handleCategoryPress = (category: MusicCategory) => {
        // Clear search query when switching tabs
        if (searchQuery.trim() !== "") {
            setSearchQuery("");
            setSearchKey("");
        }
        // Hide filter panels when switching tabs
        setShowMoodFilters(false);
        setShowGenreFilters(false);
        setSelectedCategory(category);
        // Only switch to sub sheet for Mood and Genre
        if (category === "Mood" || category === "Genre") {
            setActiveSheet("sub");
        } else {
            setActiveSheet("main");
        }
    };

    const handleMoodSelect = (mood: string) => {
        setSelectedMood(mood);
        setShowMoodFilters(false);
        setCategoryPages(prev => ({ ...prev, Mood: 1 }));
        setLoadedItemsPerPage(prev => ({ ...prev, Mood: INITIAL_LIMIT }));
        setHasMoreMap(prev => ({ ...prev, Mood: true }));
        // Reset loaded flag for mood category
        setLoadedCategories(prev => ({ ...prev, Mood: false }));
    };

    const handleGenreSelect = (genre: string) => {
        setSelectedGenre(genre);
        setShowGenreFilters(false);
        setCategoryPages(prev => ({ ...prev, Genre: 1 }));
        setLoadedItemsPerPage(prev => ({ ...prev, Genre: INITIAL_LIMIT }));
        setHasMoreMap(prev => ({ ...prev, Genre: true }));
        // Reset loaded flag for genre category
        setLoadedCategories(prev => ({ ...prev, Genre: false }));
    };

    const toggleMoodFilters = () => {
        setShowMoodFilters(!showMoodFilters);
        setShowGenreFilters(false);
    };

    const toggleGenreFilters = () => {
        setShowGenreFilters(!showGenreFilters);
        setShowMoodFilters(false);
    };

    useEffect(() => {
        const timeout = setTimeout(() => {
            setSearchKey(searchQuery);
        }, 400);
        return () => clearTimeout(timeout);
    }, [searchQuery]);

    const getCurrentData = () => {
        const key = getCurrentKey();
        const data = categoryData[key];
        const hasBeenLoaded = loadedCategories[key];

        return {
            data: { data: data?.items || [] },
            isLoading: data?.isLoading || false,
            showSkeleton: data?.isLoading && !hasBeenLoaded
        };
    };

    // Reset when category or search changes
    useEffect(() => {
        const key = getCurrentKey();
        setCategoryPages(prev => ({
            ...prev,
            [key]: 1
        }));

        setLoadedItemsPerPage(prev => ({
            ...prev,
            [key]: INITIAL_LIMIT
        }));

        setHasMoreMap(prev => ({
            ...prev,
            [key]: true
        }));

        setLoadingMore(false);
        if (!loadedCategories[key]) {
            setCategoryData(prev => ({
                ...prev,
                [key]: { ...prev[key], isLoading: true }
            }));
        }
    }, [selectedCategory, searchKey]);

    // Load more function
    const loadMore = () => {
        const key = getCurrentKey();
        const currentData = categoryData[key];
        if (
            loadingMore ||
            !hasMoreMap[key] ||
            !currentData ||
            !currentData.hasMore
        ) {
            return;
        }

        const currentLoaded = loadedItemsPerPage[key];

        if (currentData.totalLoaded < currentLoaded) {
            setHasMoreMap(prev => ({ ...prev, [key]: false }));
            return;
        }

        setLoadingMore(true);

        const newLoadedCount = currentLoaded + SUBSEQUENT_LIMIT;

        if (newLoadedCount > TOTAL_ITEMS_PER_PAGE) {
            setCategoryPages(prev => ({
                ...prev,
                [key]: prev[key] + 1
            }));
            setLoadedItemsPerPage(prev => ({
                ...prev,
                [key]: INITIAL_LIMIT
            }));
        } else {
            setLoadedItemsPerPage(prev => ({
                ...prev,
                [key]: newLoadedCount
            }));
        }

        setTimeout(() => {
            setLoadingMore(false);
        }, 800);
    };

    const handleEndReached = () => {
        const key = getCurrentKey();

        if (!loadingMore && hasMoreMap[key]) {
            loadMore();
        }
    };

    const handlePlay = async (item: any) => {
        const trackId = item.id.toString();
        const url = item.music_url;

        try {
            const currentTrack = await TrackPlayer.getActiveTrack();
            const playback = await TrackPlayer.getPlaybackState();
            const state = playback?.state;

            if (currentTrack && currentTrack.id === trackId) {
                if (state === 'playing') {
                    await TrackPlayer.pause();
                    setIsPlaying(false);
                } else {
                    await TrackPlayer.play();
                    setIsPlaying(true);
                }
                return;
            }

            await TrackPlayer.reset();
            await TrackPlayer.add({
                id: trackId,
                url,
                title: item.name,
                artist: item.artist,
            });

            await TrackPlayer.play();

            setCurrentTrackId(trackId);
            setCurrentTrackUrl(url);
            setIsPlaying(true);
        } catch (err) {
            console.log("Playback error:", err);
            Alert.alert("Playback error", "Unable to play this track");
        }
    };

    const toggleBookmark = async (item: any) => {
        if (item?.is_bookmarked) {
            await reelsMusicBookmarkDelete({ music_id: item.id });
        } else {
            await reelsMusicBookmark({ music_id: item.id });
        }
        const key = getCurrentKey();
        if (key === "Bookmarks") {
            setCategoryData(prev => ({
                ...prev,
                [key]: {
                    ...prev[key],
                    items: prev[key].items.filter((music: EnergeticMusicItem) => music.id !== item.id)
                }
            }));
        } else {
            setCategoryData(prev => ({
                ...prev,
                [key]: {
                    ...prev[key],
                    items: prev[key].items.map((music: EnergeticMusicItem) =>
                        music.id === item.id
                            ? { ...music, is_bookmarked: !music.is_bookmarked }
                            : music
                    )
                }
            }));
        }
        switch (key) {
            case "Recommended":
                recommendedMusic.refetch && recommendedMusic.refetch();
                break;
            case "Trending":
                trendingMusic.refetch && trendingMusic.refetch();
                break;
            case "Energetic":
                energeticMusic.refetch && energeticMusic.refetch();
                break;
            case "Bookmarks":
                bookmarkedMusic.refetch && bookmarkedMusic.refetch();
                break;
            case "Mood":
                moodMusic.refetch && moodMusic.refetch();
                break;
            case "Genre":
                genreMusic.refetch && genreMusic.refetch();
                break;
            case "search":
                searchMusic.refetch && searchMusic.refetch();
                break;
            default:
                break;
        }
    };

    const renderItem = ({ item }: { item: EnergeticMusicItem }) => {
        const minutes = Math.floor(item.duration / 60);
        const seconds = item.duration % 60;
        const isCurrentTrack = currentTrackId === item.id.toString();
        return (
            <View className="flex-row items-center justify-between mt-2">
                <View className="flex-row items-center gap-[12px]">
                    <TouchableOpacity onPress={() => handlePlay(item)}>
                        <View className="relative">
                            <FastImage
                                style={{ width: 46, height: 46, borderRadius: 8 }}
                                source={{ uri: item.cover_image || 'https://t4.ftcdn.net/jpg/04/10/17/95/360_F_410179527_ExxSzamajaCtS16dyIjzBRNruqlU5KMA.jpg' }}
                                resizeMode={FastImage.resizeMode.cover}
                            />
                            {isCurrentTrack && (
                                <View className="absolute justify-center items-center w-[32px] h-[32px] rounded-full bg-[rgba(0,0,0,0.7)] left-[7px] top-[7px]">
                                    {isPlaying ? (
                                        <PauseIcon width={13} height={13} />
                                    ) : (
                                        <PlayIcon width={20} height={20} />
                                    )}
                                </View>
                            )}
                        </View>
                    </TouchableOpacity>

                    <TouchableOpacity onPress={() => {
                        handleMusicTextPress(item)
                    }}>
                        <View>
                            <Text className="text-white text-[16px]">{item.name}</Text>
                            <View className="flex-row items-center gap-2">
                                <Text className="text-white/40 text-[14px]">{item.artist}</Text>
                                <Text className="text-white/40 text-[14px]"> . </Text>
                                <Text className="text-white/40 text-[14px]">{minutes} : {seconds}</Text>
                            </View>
                        </View>
                    </TouchableOpacity>
                </View>

                <IconButton onPress={() => toggleBookmark(item)}>
                    {item?.is_bookmarked ? <BookMarkedIcon /> : <BookmarkIcon />}
                </IconButton>
            </View>
        );
    };

    // ========== FILTER COMPONENTS ==========
    const MoodFilterComponent = () => (
        <View className="bg-[#1c1d2b] rounded-lg mb-3">
            <TouchableOpacity
                onPress={toggleMoodFilters}
                className="flex-row items-center justify-between p-3"
            >
                <Text className="text-white text-[16px] font-medium">
                    Mood: {selectedMood.charAt(0).toUpperCase() + selectedMood.slice(1)}
                </Text>
                <Text className="text-white/60 text-[14px]">
                    {showMoodFilters ? "▲" : "▼"}
                </Text>
            </TouchableOpacity>

            {showMoodFilters && (
                <View className="px-3 pb-3">
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={{ paddingBottom: 8 }}
                    >
                        <View className="flex-row flex-wrap">
                            {moodFilters.map((mood) => (
                                <TouchableOpacity
                                    key={mood}
                                    onPress={() => handleMoodSelect(mood)}
                                    className="mr-2 mb-2"
                                >
                                    <View
                                        className={`px-3 py-2 rounded-lg ${selectedMood === mood ? "bg-lm-primary" : "bg-[#2a2b3a]"}`}
                                    >
                                        <Text
                                            className={`${selectedMood === mood ? "text-black font-medium" : "text-white"}`}
                                        >
                                            {mood.charAt(0).toUpperCase() + mood.slice(1)}
                                        </Text>
                                    </View>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </ScrollView>
                </View>
            )}
        </View>
    );

    const GenreFilterComponent = () => (
        <View className="bg-[#1c1d2b] rounded-lg mb-3">
            <TouchableOpacity
                onPress={toggleGenreFilters}
                className="flex-row items-center justify-between p-3"
            >
                <Text className="text-white text-[16px] font-medium">
                    Genre: {selectedGenre.charAt(0).toUpperCase() + selectedGenre.slice(1)}
                </Text>
                <Text className="text-white/60 text-[14px]">
                    {showGenreFilters ? "▲" : "▼"}
                </Text>
            </TouchableOpacity>

            {showGenreFilters && (
                <View className="px-3 pb-3">
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={{ paddingBottom: 8 }}
                    >
                        <View className="flex-row flex-wrap">
                            {genreFilters.map((genre) => (
                                <TouchableOpacity
                                    key={genre}
                                    onPress={() => handleGenreSelect(genre)}
                                    className="mr-2 mb-2"
                                >
                                    <View
                                        className={`px-3 py-2 rounded-lg ${selectedGenre === genre ? "bg-lm-primary" : "bg-[#2a2b3a]"}`}
                                    >
                                        <Text
                                            className={`${selectedGenre === genre ? "text-black font-medium" : "text-white"}`}
                                        >
                                            {genre.charAt(0).toUpperCase() + genre.slice(1)}
                                        </Text>
                                    </View>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </ScrollView>
                </View>
            )}
        </View>
    );

    const SubHeader = () => (
        <View className="bg-[#131420] rounded-t-16 pt-5 pb-4 px-4">
            <View className="flex-row items-center justify-center mb-3 relative">
                <IconButton
                    onPress={() => {
                        if (searchQuery.trim() !== "") {
                            setSearchQuery("");
                            setSearchKey("");
                        }
                        setShowMoodFilters(false);
                        setShowGenreFilters(false);
                        handleBackFromSubSheet();
                    }}
                    className="w-8 h-8 rounded-full absolute top-0 left-0"
                >
                    <BackArrow width={22} height={22} />
                </IconButton>

                <View className="items-center">
                    <Text className="text-white text-[20px] font-int-medium">
                        {selectedCategory}
                    </Text>
                </View>
            </View>

            {selectedCategory === "Mood" && <MoodFilterComponent />}
            {selectedCategory === "Genre" && <GenreFilterComponent />}
        </View>
    );

    const [buttonPosition, setButtonPosition] = useState(0);
    const { data, isLoading, showSkeleton } = getCurrentData();

    return (
        <BottomSheetModal
            ref={ref}
            index={isSearchFocused ? 1 : (activeSheet === "sub" ? 1 : 0)}
            handleComponent={null}
            snapPoints={["50%", "80%"]}
            onChange={(index) => {
                if (index === 0) {
                    setButtonPosition(280);
                } else if (index === 1) {
                    setButtonPosition(500);
                } else {
                    setButtonPosition(690);
                }
            }}
            backgroundStyle={{ backgroundColor: "#131420" }}
            backdropComponent={renderBackdrop}
            onDismiss={onDismiss}
            keyboardBehavior="interactive"
            enableContentPanningGesture
        >
            <View style={{ flex: 1 }}>
                {selectedCategory === "Recommended" ? <View className="bg-[#131420] rounded-t-16 pt-5 pb-4 px-4">
                    <View className="flex-row items-center justify-center relative mb-3">
                        <IconButton
                            onPress={handleCloseSheet}
                            className="absolute top-0 left-0 w-8 h-8"
                        >
                            <CloseIcoe />
                        </IconButton>
                        <Text className="text-white text-[20px] font-int-medium">
                            {selectedCategory}
                        </Text>
                    </View>
                    <View className="py-3">
                        <SearchReels
                            value={searchQuery}
                            handleChange={setSearchQuery}
                            placeholder="Search"
                            onClear={() => {
                                setSearchQuery("");
                                setSearchKey("");
                            }}
                            onFocus={() => setIsSearchFocused(true)}
                            onBlur={() => setIsSearchFocused(false)}
                        />
                    </View>
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={{ paddingRight: 16 }}
                    >
                        {categories.map((category) => (
                            <TouchableOpacity
                                key={category}
                                onPress={() => handleCategoryPress(category)}
                                style={{ marginRight: 8 }}
                            >
                                <View
                                    className={`px-[10px] h-[30px] rounded-[8px] justify-center items-center ${selectedCategory === category ? "bg-white" : "bg-white/10"}`}
                                >
                                    <Text
                                        className={`${selectedCategory === category ? "text-black" : "text-white"} text-[13px] font-normal`}
                                    >
                                        {category}
                                    </Text>
                                </View>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>: <SubHeader />}

                {(downloadingMusic.isDownloading || showDownloadButton) && (
                    <View
                        style={{
                            position: "absolute",
                            left: 0,
                            right: 0,
                            top: buttonPosition,
                            zIndex: 10,
                            paddingHorizontal: 56,
                        }}
                    >
                        {downloadingMusic.isDownloading ? (
                            <View className="py-[6px] pl-[6px] pr-4 rounded-3xl bg-lm-primary flex-row items-center justify-between">
                                <View className="flex-row items-center">
                                    <FastImage
                                        style={{ width: 40, height: 40, borderRadius: 999, marginRight: 8 }}
                                        source={{ uri: (downloadingMusic.currentTrack || currentTrackRef.current)?.cover_image || 'https://t4.ftcdn.net/jpg/04/10/17/95/360_F_410179527_ExxSzamajaCtS16dyIjzBRNruqlU5KMA.jpg' }}
                                        resizeMode={FastImage.resizeMode.cover}
                                    />
                                    <View>
                                        <Text className="font-inter font-medium text-[15px] text-black-9">
                                            {`Downloading ${Math.round(downloadingMusic.progress * 100)}%`}
                                        </Text>
                                        <Text className="text-black-9 text-[12px]">
                                            {downloadingMusic.currentTrack?.name}
                                        </Text>
                                        <View style={{ height: 4, backgroundColor: '#eee', borderRadius: 2, marginTop: 4, width: 100 }}>
                                            <View style={{ height: 4, backgroundColor: '#8d0101ff', borderRadius: 2, width: `${Math.round(downloadingMusic.progress * 100)}%` }} />
                                        </View>
                                    </View>
                                </View>
                                <TouchableOpacity
                                    onPress={() => {
                                        setShowDownloadButton(false);
                                        setDownloadingMusic({ progress: 0, isDownloading: false, currentTrack: null });
                                    }}
                                    activeOpacity={0.5}
                                    hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
                                    style={{ padding: 10 }}
                                >
                                    <CloseIcon />
                                </TouchableOpacity>
                            </View>
                        ) : (
                            <TouchableOpacity onPress={handleAddSongPress} activeOpacity={0.9}>
                                <View className="py-[6px] pl-[6px] pr-4 rounded-3xl bg-lm-primary flex-row items-center justify-between">
                                    <View className="flex-row items-center">
                                        <FastImage
                                            style={{ width: 40, height: 40, borderRadius: 999, marginRight: 8 }}
                                            source={{ uri: (downloadingMusic.currentTrack || currentTrackRef.current)?.cover_image || 'https://t4.ftcdn.net/jpg/04/10/17/95/360_F_410179527_ExxSzamajaCtS16dyIjzBRNruqlU5KMA.jpg' }}
                                            resizeMode={FastImage.resizeMode.cover}
                                        />
                                        <View>
                                            <Text className="font-inter font-medium text-[15px] text-black-9">
                                                Add Song
                                            </Text>
                                            <Text className="text-black-9 text-[12px]">
                                                {downloadingMusic.currentTrack?.name}
                                            </Text>
                                        </View>
                                    </View>
                                    <TouchableOpacity
                                        onPress={() => {
                                            setShowDownloadButton(false);
                                            setDownloadingMusic({ progress: 0, isDownloading: false, currentTrack: null });
                                        }}
                                        activeOpacity={0.5}
                                        hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
                                        style={{ padding: 10 }}
                                    >
                                        <CloseIcon />
                                    </TouchableOpacity>
                                </View>
                            </TouchableOpacity>
                        )}
                    </View>
                )}

                <BottomSheetFlatList
                    data={data?.data || []}
                    keyExtractor={(item: any) => item.id.toString()}
                    renderItem={renderItem}
                    onEndReached={handleEndReached}
                    onEndReachedThreshold={0.5}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{
                        paddingHorizontal: 18,
                        paddingTop: 10,
                        paddingBottom: 40
                    }}
                    ListEmptyComponent={() =>
                        showSkeleton ? (
                            <View className='flex-1 mt-4 mx-4'>
                                {Array.from({ length: 10 }, (_, index) => (
                                    <View className='my-4' key={index}>
                                        <View className='flex-row items-center'>
                                            <Skeleton width={42} height={42} borderRadius={100} />
                                            <View className='ml-3'>
                                                <Skeleton
                                                    width={100}
                                                    height={12}
                                                    borderRadius={8}
                                                    style={{ marginBottom: 10 }}
                                                />
                                                <Skeleton width={75} height={12} borderRadius={8} />
                                            </View>
                                        </View>
                                        <Skeleton
                                            width={280}
                                            height={12}
                                            borderRadius={8}
                                            style={{
                                                marginTop: 16
                                            }}
                                        />
                                    </View>
                                ))}
                            </View>
                        ) : (
                            <Text className="text-white/60 text-center py-8">
                                {searchKey ? "No results found" : "No music available"}
                            </Text>
                        )
                    }
                    ListFooterComponent={() =>
                        (loadingMore || isLoading) ? (
                            <View style={{ paddingVertical: 16 }}>
                                <ActivityIndicator color="#8d0101ff" />
                            </View>
                        ) : null
                    }
                />
            </View>
        </BottomSheetModal>
    );
};

export default MusicActionSheet;