import client from "lib/utils/client";
import { useQuery } from "@tanstack/react-query";
import { StoryConfig } from "services/stories/config";

export interface EnergeticMusicItem {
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

export interface EnergeticMusicResponse {
    success: boolean;
    data: EnergeticMusicItem[];
    total: number;
    page: number;
    limit: number;
    category: string;
}

export async function fetchEnergeticMusic(
    page: number = 1,
    limit: number = 20
): Promise<EnergeticMusicResponse> {
    const res = await client.get(
        `${StoryConfig.energeticMusic}?limit=${limit}&page=${page}`
    );
    console.log("Energetic Music Response:", res.data);
    return res.data;
}

export function useEnergeticMusic(page: number = 1, limit: number = 20) {
    return useQuery({
        queryKey: ["energeticMusic", page, limit],
        queryFn: () => fetchEnergeticMusic(page, limit),
        staleTime: 1000 * 60 * 5, // cache 5 minutes
    });
}