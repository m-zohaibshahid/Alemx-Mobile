// Category Icons
import FollowersIcon from 'assets/svgs/FollowerIcon.svg';
import MessagesIcon from 'assets/svgs/messagesIcons.svg';
import PostsIcon from 'assets/svgs/postIcon.svg';
import StoriesIcon from 'assets/svgs/ReelIcons.svg'; // User requested ReelIcons.svg for stories
import ReelsIcon from 'assets/svgs/Reelsvg.svg';
import StarsIcon from 'assets/svgs/starIcon.svg';
import PaidAttentionIcon from 'assets/svgs/paidAttentionIcon.svg';

// Item Icons
import FollowRequestIcon from 'assets/svgs/followRequestIcon.svg';
import NewFollowerIcon from 'assets/svgs/newFollowerIcon.svg';
import AcceptedRequestIcon from 'assets/svgs/acceptedRequestIcon.svg';
import MilestoneIcon from 'assets/svgs/milestoneIcon.svg';
import BellIcon from 'assets/svgs/bell_icon.svg';
import SearchIcon from 'assets/svgs/searchIcon.svg';

import NewMessageIcon from 'assets/svgs/newMessage.svg';
import UnreadMessageIcon from 'assets/svgs/unread.svg';

import HeartReelIcon from 'assets/svgs/heart-reels.svg';
import MentionsIcon from 'assets/svgs/mentions.svg';
import RepostIcon from 'assets/svgs/repostIcons.svg';
import ShareReelIcon from 'assets/svgs/share-reels.svg';

import ReactionsIcon from 'assets/svgs/reactions.svg';

import StarsReceivedIcon from 'assets/svgs/starsReceived.svg';
import RevenueStatsIcon from 'assets/svgs/renueStats.svg';

// In-app
import NotificationIcon from 'assets/svgs/notificationIcon.svg';

export const CATEGORY_ICONS: Record<string, any> = {
    followers: FollowersIcon,
    messages: MessagesIcon,
    posts: PostsIcon,
    stories: StoriesIcon,
    reels: ReelsIcon,
    stars: StarsIcon,
    paid_attention: PaidAttentionIcon,
};

export const ITEM_ICONS: Record<string, any> = {
    // Followers
    follow_requests: FollowRequestIcon,
    new_followers: NewFollowerIcon,
    follow_suggestions: SearchIcon,
    accepted_requests: AcceptedRequestIcon,
    milestones: MilestoneIcon,

    // Messages
    direct_messages: NewMessageIcon,
    group_messages: MessagesIcon, // Generic fallback
    message_requests: UnreadMessageIcon, // Approximate mapping

    // Posts
    likes: HeartReelIcon,
    comments: MessagesIcon, // User said "New. comments. messegesIcons.svg"
    mentions: MentionsIcon,
    shares: ShareReelIcon,
    reposts: RepostIcon,

    // Stories
    story_replies: MessagesIcon, // User said "Replies. messegesIcons.svg"
    story_reactions: ReactionsIcon,

    // Reels
    reel_likes: HeartReelIcon,
    reel_comments: MessagesIcon,
    reel_shares: ShareReelIcon,

    // Stars
    stars_received: StarsReceivedIcon,
    stars_milestones: RevenueStatsIcon, // Mapping revenue stats here purely based on context/exclusion

    // Paid Attention
    paid_messages: PaidAttentionIcon,
    purchased_content: PaidAttentionIcon,
};

// Export BellIcon for use in sub-settings headers as requested
export { BellIcon, NotificationIcon };
