import client from 'lib/utils/client';

export interface SearchLocationsData {
  place_id: string;
  id: number;
  name: string;
  city: string | null;
  state: string;
  country: string;
  display_name: string;
  secondary_text: string;
  latitude: number | null;
  longitude: number | null;
}

export interface LocationsResponse {
  success: boolean;
  data: SearchLocationsData[];
  total: number;
}

export async function searchLocations(name: string): Promise<SearchLocationsData[]> {
  console.log("Searching for location:", name);
  try {
    const res = await client.get('/locations/search', {
      params: {
        q: name,
        limit: 10,
        page: 1,
        include_coordinates: true
      }
    });
    console.log("API location response:", JSON.stringify(res.data, null, 2));
    const response = res.data as LocationsResponse;
    console.log("Parsed success:", response.success);
    console.log("Parsed data length:", response.data?.length);
    return response.success ? response.data : [];
  } catch (error: any) {
    console.error("Location search error:", error);
    console.error("Error message:", error.message);
    console.error("Error response:", error.response?.data);
    return [];
  }
}
