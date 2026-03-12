// Endpoint: GET /stories/music/trending
// Authentication: Required (user must be logged in)
// What it does: Returns music most used in stories and reels in the last 7 days, sorted by popularity

import client from 'lib/utils/client';
import { StoryConfig } from './config';

export interface TrendingMusicRequest {
    limit?: number; // Number of results per page (default: 20, max: 100)
    page?: number;  // Page number (default: 1)
}

export interface MusicItem {
    id: string;
    title: string;
    artist: string;
    url: string; // music file or preview URL
    thumbnail?: string;
    popularity: number;
}

export interface TrendingMusicResponse {
    success: boolean;
    message: string;
    data: MusicItem[];
}

export async function getTrendingMusic(params: TrendingMusicRequest = {}): Promise<TrendingMusicResponse> {
    const res = await client.get(StoryConfig.trendingMusic, { params });
    return res.data;
}


export interface RecommendedMusicRequest {
    limit?: number; // Number of results per page (default: 20, max: 100)
    page?: number;  // Page number (default: 1)
}

export interface MusicItem {
    id: string;
    title: string;
    artist: string;
    url: string;       // music file or preview URL
    thumbnail?: string;
    popularity: number;
}

export interface RecommendedMusicResponse {
    success: boolean;
    message: string;
    data: MusicItem[];
}

export async function getRecommendedMusic(params: RecommendedMusicRequest = {}): Promise<RecommendedMusicResponse> {
    const res = await client.get(StoryConfig.recommendedMusic, { params });
    return res.data;
}

// Endpoint: GET /stories/music/energetic
// Authentication: Required (user must be logged in)
// What it does: Returns high-energy, popular music sorted by overall usage count


export interface EnergeticMusicRequest {
    limit?: number; // Number of results per page (default: 20, max: 100)
    page?: number;  // Page number (default: 1)
}

export interface MusicItem {
    id: string;
    title: string;
    artist: string;
    url: string;       // music file or preview URL
    thumbnail?: string;
    popularity: number;
}

export interface EnergeticMusicResponse {
    success: boolean;
    message: string;
    data: MusicItem[];
}

export async function getEnergeticMusic(params: EnergeticMusicRequest = {}): Promise<EnergeticMusicResponse> {
    const res = await client.get(StoryConfig.energeticMusic, { params });
    return res.data;
}

// Endpoint: GET /stories/music/bookmarked
// Authentication: Required (user must be logged in)
// What it does: Returns only the music the current user has bookmarked/saved


export interface BookmarkedMusicRequest {
    limit?: number; // Number of results per page (default: 20, max: 100)
    page?: number;  // Page number (default: 1)
}

export interface MusicItem {
    id: string;
    title: string;
    artist: string;
    url: string;       // music file or preview URL
    thumbnail?: string;
    popularity: number;
}

export interface BookmarkedMusicResponse {
    success: boolean;
    message: string;
    data: MusicItem[];
}

export async function getBookmarkedMusic(params: BookmarkedMusicRequest = {}): Promise<BookmarkedMusicResponse> {
    const res = await client.get(StoryConfig.bookmarkedMusic, { params });
    return res.data;
}

// Endpoint: GET /stories/music/search
// Authentication: Required (user must be logged in)
// What it does: Searches for music by name or artist, optionally filtered by category (trending, recommended, energetic, bookmarked, or all)


export type MusicCategory = 'trending' | 'recommended' | 'energetic' | 'bookmarked' | 'all';

export interface SearchMusicRequest {
    query?: string;         // Search term for music name or artist
    category?: MusicCategory; // Filter by category (default: all)
    limit?: number;         // Number of results per page (default: 20, max: 100)
    page?: number;          // Page number (default: 1)
}

export interface MusicItem {
    id: string;
    title: string;
    artist: string;
    url: string;       // music file or preview URL
    thumbnail?: string;
    popularity: number;
}

export interface SearchMusicResponse {
    success: boolean;
    message: string;
    data: MusicItem[];
}

export async function searchMusic(params: SearchMusicRequest = {}): Promise<SearchMusicResponse> {
    const res = await client.get(StoryConfig.searchMusic, { params });
    return res.data;
}

export async function getReelsBookmarkedMusic(params: BookmarkedMusicRequest = {}): Promise<BookmarkedMusicResponse> {
    const res = await client.get(StoryConfig.bookmarkedReelMusic, { params });
    return res.data;
}
