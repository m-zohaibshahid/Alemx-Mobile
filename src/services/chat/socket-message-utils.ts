import type { Message } from 'store/redux/chatSlice';
import { parseUTCTimestamp } from 'lib/utils/date';

const MESSAGE_TYPE_MAP: Record<string, Message['type']> = {
  TEXT: 'text',
  IMAGE: 'image',
  VIDEO: 'video',
  AUDIO: 'audio',
  FILE: 'file',
  LINK: 'link',
  FORWARDED: 'forwarded',
  STICKER: 'image',
  TRANSACTION: 'transaction',
};

/**
 * Convert WebSocket message payload to Redux Message format.
 * Used globally (useChatSync) and in Chats screen so messages are added regardless of current screen.
 */
export function convertWebSocketMessageToRedux(apiMessage: any, currentUserId: string | null): Message {
  const serverMessageType = (apiMessage.message_type || apiMessage.type || 'TEXT').toUpperCase();
  const firstAtt = apiMessage.attachments?.[0];
  const firstAttType = firstAtt?.type ? String(firstAtt.type).toUpperCase() : '';
  const rawMessageType = (serverMessageType === 'FILE' ? 'FILE' : (firstAttType || serverMessageType));
  const messageType: Message['type'] = MESSAGE_TYPE_MAP[rawMessageType] ?? 'text';

  const isSent = currentUserId
    ? (apiMessage.sender_id === currentUserId || apiMessage.sender_user_id === currentUserId)
    : false;

  let status: 'SENT' | 'DELIVERED' | 'READ' = apiMessage.status || 'SENT';
  const hasReadReceipts =
    apiMessage.read_receipts && Array.isArray(apiMessage.read_receipts) && apiMessage.read_receipts.length > 0;
  if (isSent && hasReadReceipts) {
    status = 'READ';
  }
  const isRead = status === 'READ' || hasReadReceipts;

  const attachments = apiMessage.attachments && Array.isArray(apiMessage.attachments) ? apiMessage.attachments : [];
  const mediaAttachments = attachments.filter((a: any) => {
    const t = (a.type || '').toUpperCase();
    return t === 'IMAGE' || t === 'VIDEO';
  });
  const firstMediaAttachment = mediaAttachments[0];
  const displayUrlFromFirst = firstMediaAttachment
    ? (firstMediaAttachment.viewable_url ?? firstMediaAttachment.url)
    : firstAtt
      ? (firstAtt.viewable_url ?? firstAtt.url)
      : undefined;

  let mediaUrl: string | undefined = displayUrlFromFirst ?? apiMessage.media_url;
  const mediaIds = apiMessage.media_ids && Array.isArray(apiMessage.media_ids) ? apiMessage.media_ids : [];
  if (!mediaUrl && mediaIds.length > 0) {
    mediaUrl = apiMessage.attachments?.[0]?.viewable_url ?? apiMessage.attachments?.[0]?.url ?? apiMessage.media_url;
  }
  if (!mediaUrl && apiMessage.media_url) {
    mediaUrl = apiMessage.media_url;
  }

  const nowSeconds = Math.floor(Date.now() / 1000);
  const isMediaType = messageType === 'image' || messageType === 'video';
  const mediaItems: Message['mediaItems'] =
    isMediaType && (mediaUrl || mediaIds.length > 0 || mediaAttachments.length > 0)
      ? mediaAttachments.length > 0
        ? mediaAttachments.map((a: any, index: number) => {
            const typeUc = (a.type || '').toUpperCase();
            const isVideo = typeUc === 'VIDEO';
            const thumbUrl = a.thumbnail_url ?? (a as any).thumbnail ?? a.metadata?.thumbnail_uri;
            const url = (a.viewable_url ?? a.url) || '';
            // const expiresIn = a.viewable_url_expires_in ?? null;
            // const viewable_url_expires_at =
            //   typeof expiresIn === 'number' && expiresIn > 0 ? nowSeconds + expiresIn : undefined;
            const blurhash = a.metadata?.blurhash && String(a.metadata.blurhash).trim() ? String(a.metadata.blurhash).trim() : undefined;
            return {
              id: a.id || `${apiMessage.id}-${index}`,
              url,
              type: (isVideo ? 'video' : 'image') as 'image' | 'video',
              thumbnailUrl: isVideo ? thumbUrl : undefined,
              width: a.width,
              height: a.height,
              duration: a.duration_seconds,
              blurhash,
            };
          })
        : [
            {
              id: apiMessage.id,
              url: mediaUrl || (mediaIds[0] ? `media/${mediaIds[0]}` : ''),
              type: messageType as 'image' | 'video',
              thumbnailUrl:
                messageType === 'video'
                  ? (firstMediaAttachment?.thumbnail_url ?? (firstMediaAttachment as any)?.thumbnail ?? firstMediaAttachment?.metadata?.thumbnail_uri)
                  : undefined,
              blurhash: firstMediaAttachment?.metadata?.blurhash && String(firstMediaAttachment.metadata.blurhash).trim()
                ? String(firstMediaAttachment.metadata.blurhash).trim()
                : undefined,
            },
          ]
      : undefined;

  const reactions =
    apiMessage.reactions && Array.isArray(apiMessage.reactions)
      ? apiMessage.reactions.reduce((acc: any[], reaction: any) => {
          const existing = acc.find((r: any) => r.reaction_value === reaction.reaction_value);
          if (existing) {
            existing.count += 1;
            existing.users.push({
              user_id: reaction.user_id || reaction.userId,
              username: reaction.username,
              avatar: reaction.userImage || reaction.avatar,
            });
          } else {
            acc.push({
              reaction_value: reaction.reaction_value,
              count: 1,
              users: [
                {
                  user_id: reaction.user_id || reaction.userId,
                  username: reaction.username,
                  avatar: reaction.userImage || reaction.avatar,
                },
              ],
            });
          }
          return acc;
        }, [])
      : [];

  const normalizedAttachments = attachments.map((a: any) => ({
    id: a.id,
    type: (a.type || '').toUpperCase(),
    url: a.url || '',
    // viewable_url: a.viewable_url ?? null,
    // viewable_url_expires_in: a.viewable_url_expires_in ?? null,
    mime_type: a.mime_type,
    size_bytes: a.size_bytes,
    width: a.width,
    height: a.height,
    duration_seconds: a.duration_seconds,
    metadata: a.metadata,
    thumbnail_url: a.thumbnail_url ?? (a as any).thumbnail ?? a.metadata?.thumbnail_uri,
  }));

  const fileUrl = apiMessage.file_url ?? (firstAtt ? (firstAtt.viewable_url ?? firstAtt.url) : undefined);
  const fileName =
    apiMessage.file_name ??
    firstAtt?.file_name ??
    firstAtt?.metadata?.file_name ??
    (firstAtt?.url ? firstAtt.url.split('/').pop() : undefined);
  const rawFileSize = apiMessage.file_size ?? firstAtt?.size_bytes;
  const fileSize = rawFileSize != null ? (typeof rawFileSize === 'number' ? rawFileSize : Number(rawFileSize)) : undefined;

  const metadata: Record<string, any> | undefined = (() => {
    const base = (apiMessage.metadata && typeof apiMessage.metadata === 'object') ? { ...apiMessage.metadata } : {};
    if (apiMessage.transaction) {
      base.transaction = apiMessage.transaction;
    }
    return Object.keys(base).length ? base : undefined;
  })();

  const mentions = apiMessage.mentions && Array.isArray(apiMessage.mentions)
    ? apiMessage.mentions.map((m: any) => ({
        user_id: m.user_id ?? m.userId ?? '',
        name: m.name ?? undefined,
        username: m.username ?? undefined,
        avatar: m.avatar ?? undefined,
      }))
    : undefined;

  return {
    id: apiMessage.id,
    chatId: apiMessage.chat_group_id || apiMessage.chatId,
    senderId: apiMessage.sender_id || apiMessage.sender_user_id,
    senderName: apiMessage.sender_name || apiMessage.sender_username || 'Unknown',
    senderAvatar: apiMessage.sender_avatar,
    content: apiMessage.content || '',
    type: messageType,
    timestamp: parseUTCTimestamp(apiMessage.created_at || apiMessage.timestamp),
    isRead,
    isSent,
    isEdited: apiMessage.is_edited || false,
    isDeleted: apiMessage.is_deleted || false,
    status,
    linkPreview: apiMessage.content_ref?.link_preview || apiMessage.link_preview,
    mediaUrl: mediaUrl || apiMessage.media_url,
    mediaIds,
    mediaItems,
    attachments: normalizedAttachments.length > 0 ? normalizedAttachments : undefined,
    fileUrl: fileUrl || undefined,
    fileName: fileName || undefined,
    fileSize: fileSize && !Number.isNaN(fileSize) ? fileSize : undefined,
    replyTo: apiMessage.reply_to,
    reactions,
    isPinnedForMe: apiMessage.is_pinned_for_me || false,
    isPinnedForEveryone: apiMessage.is_pinned_for_everyone || false,
    pinnedAt: apiMessage.pinned_at || null,
    readReceipts: apiMessage.read_receipts || [],
    mentions,
    metadata,
    createdAt: apiMessage.created_at,
    updatedAt: apiMessage.updated_at,
  };
}
