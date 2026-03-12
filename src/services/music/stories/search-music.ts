import client from "lib/utils/client";
import { useQuery } from "@tanstack/react-query";
import { StoryConfig } from "services/stories/config";

export interface SearchMusicItem {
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
}

export interface SearchMusicResponse {
    success: boolean;
    data: SearchMusicItem[];
    total: number;
    page: number;
    limit: number;
    category: string;
}

export async function searchMusic(
    query: string = "",
    category: "all" | "trending" | "recommended" | "energetic" | "bookmarked" = "all",
    page: number = 1,
    limit: number = 20
): Promise<SearchMusicResponse> {
    const res = await client.get(
        `${StoryConfig.searchMusic}?query=${encodeURIComponent(query)}&category=${category}&limit=${limit}&page=${page}`
    );
    return res.data;
}

export function useSearchMusic(
    query: string = "",
    category: "all" | "trending" | "recommended" | "energetic" | "bookmarked" = "all",
    page: number = 1,
    limit: number = 20
) {
    return useQuery({
        queryKey: ["searchMusic", query, category, page, limit],
        queryFn: () => searchMusic(query, category, page, limit),
        enabled: !!query || category !== "all", // run if query exists or category is not default
        staleTime: 1000 * 60 * 5,
    });
}