import client from "lib/utils/client";
import { useQuery } from "@tanstack/react-query";
import { StoryConfig } from "services/stories/config";

export interface MoodMusicItem {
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

export interface MoodMusicResponse {
    success: boolean;
    data: MoodMusicItem[];
    total: number;
    page: number;
    limit: number;
    category: string;
}

export async function fetchMusicByMood(
    mood: string,
    page: number = 1,
    limit: number = 20
): Promise<MoodMusicResponse> {
    const res = await client.get(
        `${StoryConfig.byMoodMusic}${mood}?limit=${limit}&page=${page}`
    );
    return res.data;
}

export function useMusicByMood(
    mood: string,
    page: number = 1,
    limit: number = 20
) {
    return useQuery({
        queryKey: ["musicByMood", mood, page, limit],
        queryFn: () => fetchMusicByMood(mood, page, limit),
        enabled: !!mood, // only run when mood provided
        staleTime: 1000 * 60 * 5,
    });
}
