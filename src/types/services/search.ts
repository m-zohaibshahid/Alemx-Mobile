export type SortBy = 'relevance' | 'recent' | 'popular' | 'trending';
export type DatePosted = 'anytime' | '24h' | 'week' | 'month' | 'year' | 'last_year';
export type LocationType = 'global' | 'nearby' | 'specific';
export type AccountType = 'everyone' | 'influencers' | 'followers' | 'brands';
export type ContentType = 'all' | 'video' | 'image';

export interface SearchFilters {
    sortBy?: SortBy;
    datePosted?: DatePosted;
    locationType?: LocationType;
    locationCountry?: string;
    locationCity?: string;
    locationState?: string;
    userLat?: number;
    userLng?: number;
    radiusKm?: number;
    accountType?: AccountType;
    contentType?: ContentType;
}

export type SearchParams = {
  searchText?: string;
  limit?: number;
  locationType?: string;
  locationCountry?: string;
  locationCity?: string;
  locationState?: string;
  userLat?: number;
  userLng?: number;
  radiusKm?: number;
  gender?: string;
  minAge?: number;
  maxAge?: number;
  accountType?: string;
  sortBy?: string;
};
