import client from "lib/utils/client";
import { useQuery } from "@tanstack/react-query";
import { StoryConfig } from "services/stories/config";

export interface TrendingMusicItem {
    id: number;
    music_url: string;
    cover_image: string;
    name: string;
    artist: string;
    duration: number;
    genre: string;
    mood: string;
    created: string;
    status: string;
    usage_count: number;
    is_bookmarked?: boolean;
}

export interface TrendingMusicResponse {
    success: boolean;
    data: TrendingMusicItem[];
    total: number;
    page: number;
    limit: number;
    category: string;
}

export async function fetchTrendingMusic(
    page: number = 1,
    limit: number = 20
): Promise<TrendingMusicResponse> {
    const res = await client.get(
        `${StoryConfig.trendingMusic}?limit=${limit}&page=${page}`
    );
    return res.data;
}

export function useTrendingMusic(page: number = 1, limit: number = 20) {
    return useQuery({
        queryKey: ["trendingMusic", page, limit],
        queryFn: () => fetchTrendingMusic(page, limit),
        staleTime: 1000 * 60 * 5, // cache 5 minutes
    });
}