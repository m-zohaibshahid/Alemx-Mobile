import { useInfiniteQuery } from '@tanstack/react-query';
import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { FEED_REELS_LIMIT } from 'lib/constants/pagination';
import { ReelsConfig } from './config';
import type { FeedReelsData } from 'types/services/reels';
import type { SearchParams } from 'types/services/search';

async function fetchSearchReels({
    pageParam,
    params
}: {
    pageParam: number;
    params: SearchParams;
}): Promise<FeedReelsData> {
    try {
        const {
            searchText,
            sortBy = 'relevance',
            datePosted = 'anytime',
            locationType = 'global',
            accountType = 'everyone',
            limit = FEED_REELS_LIMIT
        } = params;

        const res = await client.get(ReelsConfig.searchReels, {
            params: {
                search_text: searchText || undefined,
                limit,
                page: pageParam,
                sort_by: sortBy,
                date_posted: datePosted,
                location_type: locationType,
                account_type: accountType
            }
        });

        if (!res || !res.data) {
            throw new Error('No response from server');
        }

        const validReelsData = res.data.reels?.data?.data || res.data.reels?.data || res.data.data || [];
        const rawReelsArray = Array.isArray(validReelsData) ? validReelsData : [];

        const transformedReels = rawReelsArray.map((reel: any) => {
            let profile = reel.profile_data
                ? {
                    id: reel.profile_data.user_id || reel.user_id || 0,
                    user_id: reel.profile_data.user_id || '',
                    username: reel.profile_data.username || '',
                    nickname: reel.profile_data.nickname || '',
                    profile_photo: reel.profile_data.profile_photo || '',
                    followed: reel.profile_data.is_followed || false
                }
                : reel.profile;

            if (!profile) {
                profile = {
                    id: reel.user_id || 0,
                    user_id: String(reel.user_id || ''),
                    username: '',
                    nickname: '',
                    profile_photo: '',
                    followed: false
                };
            }

            const reel_music = Array.isArray(reel.reel_musics) ? reel.reel_musics : (reel.reel_music || []);
            const cover = reel.reel_cover?.images?.image_url || reel.cover || null;
            const reel_id = reel.reel_id || String(reel.id);

            return {
                ...reel,
                reel_id,
                profile,
                reel_music,
                cover,
                total_likes: reel.total_likes || 0,
                total_comments: reel.total_comments || 0,
                total_views: reel.view_count || reel.total_views || 0,
                total_shares: reel.share_count || reel.total_shares || 0,
                is_liked: reel.is_liked || false,
                is_saved: reel.is_saved || false,
                allow_comments: reel.allow_comments !== false,
                show_likes: reel.show_likes !== false,
                show_shares: reel.show_shares !== false,
                allow_download: reel.allow_download !== false,
                privacy_status: reel.privacy_status || 'EVERYONE',
                blocked_people: reel.blocked_people || {},
                hashtags: reel.hashtags || [],
                mentioned_users: reel.mentioned_users || {},
                people: reel.people || null,
                location: reel.location || null,
                poll: reel.poll || null
            };
        });

        return {
            success: res.data.success !== false,
            data: transformedReels
        } as FeedReelsData;
    } catch (error: any) {
        console.error('fetchSearchReels error:', error);
        throw error;
    }
}

export function useSearchReels(params: SearchParams, alwaysEnabled: boolean = true) {
    return useInfiniteQuery<FeedReelsData, Error>({
        queryKey: [QUERY_KEYS.getFeedReels, 'search', params],
        queryFn: ({ pageParam }) => fetchSearchReels({ pageParam: pageParam as number, params }),
        getNextPageParam: (lastPage, allPages) => {
            const pageSize = Array.isArray(lastPage?.data) ? lastPage.data.length : 0;
            if (pageSize < (params.limit || FEED_REELS_LIMIT)) return undefined;
            return allPages.length + 1;
        },
        initialPageParam: 1,
        enabled: alwaysEnabled || !!params.searchText,
    });
}
