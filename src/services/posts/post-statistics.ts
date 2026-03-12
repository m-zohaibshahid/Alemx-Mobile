import { useQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { PostConfig } from './config';
import { getOnePost } from './get-one-post';

// Views by Country
interface CountryView {
  country: string | null;
  views: number;
}

interface CountryResponse {
  success: boolean;
  data: CountryView[];
}

async function getViewsByCountry(postId: string) {
  const res = await client.get(`${PostConfig.viewsByCountry}?post_id=${postId}`);
  console.log('📌 API Response: Views By Country:', JSON.stringify(res.data, null, 2));
  return res.data as CountryResponse;
}

export function useViewsByCountry(postId: string) {
  return useQuery({
    queryKey: [QUERY_KEYS.userPosts, 'views-country', postId],
    queryFn: () => getViewsByCountry(postId),
    enabled: !!postId
  });
}

// Views by City
interface CityView {
  city: string;
  state: string;
  country: string;
  views: number;
}

interface CityResponse {
  success: boolean;
  data: CityView[];
}

async function getViewsByCity(postId: string) {
  const res = await client.get(`${PostConfig.viewsByCity}?post_id=${postId}`);
  console.log('📌 API Response: Views By City:', JSON.stringify(res.data, null, 2));
  return res.data as CityResponse;
}

export function useViewsByCity(postId: string) {
  return useQuery({
    queryKey: [QUERY_KEYS.userPosts, 'views-city', postId],
    queryFn: () => getViewsByCity(postId),
    enabled: !!postId
  });
}

// Repost Users
interface User {
  user_id: string;
  username: string;
  nickname: string;
  profile_photo: string;
  is_follower: boolean;
  is_following: boolean;
}

interface UsersResponse {
  success: boolean;
  data: User[];
  total: number;
}

async function getRepostUsers(postId: string, keyword: string = '', limit: number = 10, page: number = 1) {
  const params = new URLSearchParams({
    post_id: postId,
    limit: limit.toString(),
    page: page.toString(),
  });
  
  if (keyword.trim()) {
    params.append('keyword', keyword.trim());
  }

  const res = await client.get(`${PostConfig.repostUsers}?${params.toString()}`);
  console.log('📌 API Response: Repost Users:', JSON.stringify(res.data, null, 2));
  return res.data as UsersResponse;
}

export function useRepostUsers(postId: string, keyword: string = '', limit: number = 10, page: number = 1) {
  return useQuery({
    queryKey: [QUERY_KEYS.userPosts, 'repost-users', postId, keyword, limit, page],
    queryFn: () => getRepostUsers(postId, keyword, limit, page),
    enabled: !!postId
  });
}

// Comprehensive Statistics
interface ComprehensiveStatistics {
  views: number;
  likes: number;
  reposts: number;
  replies: number;
}

async function getComprehensiveStatistics(postId: string) {
  const [likesRes, repostsRes] = await Promise.all([
    client.get(`${PostConfig.whoLikesPost}${postId}`),
    client.get(`${PostConfig.repostUsers}?post_id=${postId}&limit=1`)
  ]);

  const stats = {
    views: 0, // We'll get this from the post data
    likes: likesRes.data?.data?.length || 0,
    reposts: repostsRes.data?.total || 0,
    replies: 0 // We'll get this from the post data
  } as ComprehensiveStatistics;

  console.log('📌 API Response: Comprehensive Stats:', JSON.stringify(stats, null, 2));
  return stats;
}

export function useComprehensiveStatistics(postId: string) {
  return useQuery({
    queryKey: [QUERY_KEYS.userPosts, 'comprehensive', postId],
    queryFn: () => getComprehensiveStatistics(postId),
    enabled: !!postId
  });
}

// Get Post Data
export function usePostData(postId: string) {
  return useQuery({
    queryKey: [QUERY_KEYS.userPosts, 'single', postId],
    queryFn: () => getOnePost(parseInt(postId)),
    enabled: !!postId
  });
}
