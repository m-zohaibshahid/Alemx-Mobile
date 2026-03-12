import { useQuery } from '@tanstack/react-query';
import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { UserConfig } from 'services/user/config';

async function getReceivedStarUsers() {
    const res = await client.get(UserConfig.receivedStarUsers);

    if (res.data.success === false) {
        return {
            count: 0,
            users: []
        };
    }

    return res.data as {
        count: number;
        users: {
            record_id: number;
            starred_at: string;
            profile: {
                id: number;
                user_id: string;
                username: string;
                nickname: string;
                email: string | null;
                profile_photo: string;
            };
        }[];
    };
}

function useReceivedStarUsers() {
    return useQuery({
        queryKey: [QUERY_KEYS.getReceivedStarredUsers],
        queryFn: getReceivedStarUsers
    });
}

export default useReceivedStarUsers;
