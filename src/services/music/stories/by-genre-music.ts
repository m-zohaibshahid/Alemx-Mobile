import client from "lib/utils/client";
import { useQuery } from "@tanstack/react-query";
import { StoryConfig } from "services/stories/config";

export interface GenreMusicItem {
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

export interface GenreMusicResponse {
    success: boolean;
    data: GenreMusicItem[];
    total: number;
    page: number;
    limit: number;
    category: string;
}

export async function fetchMusicByGenre(
    genre: string,
    page: number = 1,
    limit: number = 20
): Promise<GenreMusicResponse> {
    const res = await client.get(
        `${StoryConfig.byGenreMusic}${genre}?limit=${limit}&page=${page}`
    );
    return res.data;
}

export function useMusicByGenre(
    genre: string,
    page: number = 1,
    limit: number = 20
) {
    return useQuery({
        queryKey: ["musicByGenre", genre, page, limit],
        queryFn: () => fetchMusicByGenre(genre, page, limit),
        enabled: !!genre, // only run when genre provided
        staleTime: 1000 * 60 * 5,
    });
}