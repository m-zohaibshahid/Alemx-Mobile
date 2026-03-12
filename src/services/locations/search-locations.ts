import { useInfiniteQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';

export interface LocationItem {
  place_id: string
  id: number
  name: string
  city?: string
  state: string
  country: string
  display_name: string
  secondary_text: string
  latitude: number
  longitude: number
}

export interface LocationsResponse {
  success: boolean;
  data: LocationItem[];
  total: number;
}

export interface SearchLocationsPage extends LocationsResponse {
  page: number;
}

export async function searchLocations(query: string | null, limit = 10, page = 1): Promise<LocationsResponse> {
  console.log('🔍 Searching locations with query:', query, 'limit:', limit, 'page:', page);
  try {
    const res = await client.get('/locations/search', {
      params: {
        q: query,
        limit,
        page
      },
    });
    console.log('✅ Location search response:', JSON.stringify(res.data, null, 2));
    return res.data as LocationsResponse;
  } catch (error: any) {
    console.error('❌ Location search error:', error);
    console.error('Error message:', error.message);
    console.error('Error response:', error.response?.data);
    throw error;
  }
}

export function useSearchLocations(query: string | null = null, limit = 10) {
  return useInfiniteQuery({
    queryKey: ['locations', query, limit],
    queryFn: async ({ pageParam = 1 }): Promise<SearchLocationsPage> => {
      const res = await searchLocations(query, limit, pageParam);
      return { ...res, page: pageParam };
    },
    initialPageParam: 1,
    enabled: Boolean(query),
    getNextPageParam: (lastPage: SearchLocationsPage) => {
      const currentPage = lastPage.page || 1;
      const total = lastPage.total || 0;
      const fetchedSoFar = currentPage * limit;
      return fetchedSoFar < total ? currentPage + 1 : undefined;
    },
  });
}
