export interface SubSettingItem {
    id: string;
    title: string;
}

export interface CategorySubSettings {
    id: string;
    title: string;
    mainToggleLabel: string;
    items: SubSettingItem[];
}

export const SUB_SETTINGS_DATA: Record<string, CategorySubSettings> = {
    followers: {
        id: 'followers',
        title: 'Followers',
        mainToggleLabel: 'Followers notifications',
        items: [
            { id: 'follow_requests', title: 'Follow requests' },
            { id: 'new_followers', title: 'New followers' },
            { id: 'follow_suggestions', title: 'Follow suggestions' },
            { id: 'accepted_requests', title: 'Accepted requests' },
            { id: 'milestones', title: 'Milestones' },
        ]
    },
    messages: {
        id: 'messages',
        title: 'Messages',
        mainToggleLabel: 'Messages notifications',
        items: [
            { id: 'direct_messages', title: 'Direct messages' },
            { id: 'group_messages', title: 'Group messages' },
            { id: 'message_requests', title: 'Message requests' },
        ]
    },
    posts: {
        id: 'posts',
        title: 'Posts',
        mainToggleLabel: 'Posts notifications',
        items: [
            { id: 'likes', title: 'Likes' },
            { id: 'comments', title: 'Comments' },
            { id: 'mentions', title: 'Mentions' },
        ]
    },
    stories: {
        id: 'stories',
        title: 'Stories',
        mainToggleLabel: 'Stories notifications',
        items: [
            { id: 'story_replies', title: 'Story replies' },
            { id: 'story_reactions', title: 'Story reactions' },
        ]
    },
    reels: {
        id: 'reels',
        title: 'Reels',
        mainToggleLabel: 'Reels notifications',
        items: [
            { id: 'reel_likes', title: 'Reel likes' },
            { id: 'reel_comments', title: 'Reel comments' },
            { id: 'reel_shares', title: 'Reel shares' },
        ]
    },
    stars: {
        id: 'stars',
        title: 'Stars',
        mainToggleLabel: 'Stars notifications',
        items: [
            { id: 'stars_received', title: 'Stars received' },
            { id: 'stars_milestones', title: 'Stars milestones' },
        ]
    },
    paid_attention: {
        id: 'paid_attention',
        title: 'Paid Attention',
        mainToggleLabel: 'Paid Attention notifications',
        items: [
            { id: 'paid_messages', title: 'Paid messages' },
            { id: 'purchased_content', title: 'Purchased content' },
        ]
    }
};
