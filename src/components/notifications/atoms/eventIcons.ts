import CommentIcon from 'assets/svgs/comment.svg';
import ReelIcon from 'assets/svgs/reels.svg';
import FollowIcon from 'assets/svgs/follow.svg';
import HeartIcon from 'assets/svgs/heart.svg';
import SmileIcon from 'assets/svgs/emoji-smile.svg';
import StarIcon from 'assets/svgs/star.svg';
import NoteIcon from 'assets/svgs/note.svg';

export enum NotificationEventType {
    COMMENT = 'comment',
    REEL_VIEWS = 'reel_views',
    FOLLOW_REQUEST = 'follow_request',
    LIKE_POST = 'like_post',
    LIKE_COMMENT = 'like_comment',
    REACTION = 'reaction',
    POPULAR = 'popular',
    STARS = 'stars',
    MENTION = 'mention',
}

export const eventIconMap: Record<string, any> = {
    [NotificationEventType.COMMENT]: CommentIcon,
    [NotificationEventType.REEL_VIEWS]: ReelIcon,
    [NotificationEventType.FOLLOW_REQUEST]: FollowIcon,
    [NotificationEventType.LIKE_POST]: HeartIcon,
    [NotificationEventType.LIKE_COMMENT]: HeartIcon,
    [NotificationEventType.REACTION]: SmileIcon,
    [NotificationEventType.STARS]: StarIcon,
    [NotificationEventType.MENTION]: NoteIcon,
};

export const getEventIcon = (type: string): any => {
    return eventIconMap[type] || null;
};
