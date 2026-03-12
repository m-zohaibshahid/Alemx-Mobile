import { useQuery } from '@tanstack/react-query';
import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { UserConfig } from 'services/user/config';

async function getStarredUsers() {
  const res = await client.get(UserConfig.starredUsers);
  console.log("res.data>>>>>>>>>>>>>>>>", res.data)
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
      profile: {
        id: number;
        user_id: string;
        nickname: string;
        email: string | null;
        profile_photo: string;
      };
    }[];
  };
}

function useStarredUsers() {
  return useQuery({
    queryKey: [QUERY_KEYS.getStarredUsers],
    queryFn: getStarredUsers,
    refetchOnMount: 'always'
  });
}

export default useStarredUsers;
