import client from "lib/utils/client";
import { useQuery } from "@tanstack/react-query";
import { StoryConfig } from "services/stories/config";

export interface BookmarkedMusicItem {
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

export interface BookmarkedMusicResponse {
    success: boolean;
    data: BookmarkedMusicItem[];
    total: number;
    page: number;
    limit: number;
    category: string;
}

export async function fetchBookmarkedMusic(
    page: number = 1,
    limit: number = 20
): Promise<BookmarkedMusicResponse> {
    const res = await client.get(
        `${StoryConfig.bookmarkedMusic}?limit=${limit}&page=${page}`
    );
    return res.data;
}

export function useBookmarkedMusic(page: number = 1, limit: number = 20) {
    return useQuery({
        queryKey: ["bookmarkedMusic", page, limit],
        queryFn: () => fetchBookmarkedMusic(page, limit),
        staleTime: 1000 * 60 * 5, // cache 5 min
    });
}
