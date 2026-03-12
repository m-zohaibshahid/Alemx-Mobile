import client from "lib/utils/client";
import { useQuery } from "@tanstack/react-query";
import { StoryConfig } from "services/stories/config";

export interface RecommendedMusicItem {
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

export interface RecommendedMusicResponse {
    success: boolean;
    data: RecommendedMusicItem[];
    total: number;
    page: number;
    limit: number;
    category: string;
}

export async function fetchRecommendedMusic(
    page: number = 1,
    limit: number = 20
): Promise<RecommendedMusicResponse> {
    const res = await client.get(
        `${StoryConfig.recommendedMusic}?limit=${limit}&page=${page}`
    );
    return res.data;
}

export function useRecommendedMusic(page: number = 1, limit: number = 20) {
    return useQuery({
        queryKey: ["recommendedMusic", page, limit],
        queryFn: () => fetchRecommendedMusic(page, limit),
        staleTime: 1000 * 60 * 5, // cache for 5 min
    });
}