import { gql } from '@apollo/client';

export const GET_STORIES = gql`
  query GetStories($limit: Int = 20, $offset: Int = 0, $userId: String) {
    stories(limit: $limit, offset: $offset, user_id: $userId) {
      success
      profile {
        user_id
        username
        nickname
        profile_photo
      }
      stories {
        id
        story_id
        created
        total_likes
        total_comments
        is_liked
        allow_comments
        story_images {
          id
          image_id
          image_url
          is_paid
          filters
        }
        shared_post {
          id
          post_id
          caption
          total_likes
          total_comments
        }
        shared_reel {
          id
          reel_id
          caption
        }
      }
    }
  }
`;

export const GET_SINGLE_STORY = gql`
  query GetStory($id: String!) {
    story(story_id: $id) {
      id
      story_id
      created
      total_likes
      total_comments
      is_liked
      allow_comments
      story_images {
        id
        image_id
        image_url
        is_paid
        filters
      }
      shared_post {
        id
        post_id
        caption
        total_likes
        total_comments
      }
      shared_reel {
        id
        reel_id
        caption
      }
    }
  }
`;

export const GET_CURRENT_USER_STORIES = gql`
  query GetCurrentStories {
    current_stories {
      success
      profile {
        user_id
        username
      }
      stories {
        story_id
        created
      }
    }
  }
`;

export const GET_FOLLOWING_STORIES_BANNERS = gql`
  query GetFollowingStoriesBanners($page: Int = 1, $limit: Int = 100) {
    following_stories_banners(page: $page, limit: $limit) {
      success
      data {
        profile {
          user_id
          username
          nickname
          profile_photo
        }
        id
        story_id
        is_stared
        story_images {
          id
          image_id
          image_url
          is_paid
          filters
        }
        shared_post {
          id
          post_id
          caption
          total_likes
          total_comments
        }
        shared_reel {
          id
          reel_id
          caption
        }
        is_repost
        original_story_id
        repost_caption
        repost_text_x
        repost_text_y
      }
    }
  }
`;

export const GET_CURRENT_STORIES = gql`
  query GetCurrentStories(
    $userId: String
    $limit: Int = 100
    $offset: Int = 0
  ) {
    current_stories(user_id: $userId, limit: $limit, offset: $offset) {
      success
      profile {
        user_id
        username
        nickname
        profile_photo
      }
      stories {
        id
        story_id
        created
        total_likes
        total_comments
        is_liked
        allow_comments
        story_images {
          id
          image_id
          image_url
          is_paid
          filters
        }
        shared_post {
          id
          post_id
          caption
          total_likes
          total_comments
        }
        shared_reel {
          id
          reel_id
          caption
        }
      }
    }
  }
`;
