// Chat API Endpoints
export const ChatConfig = {
  // Users
  syncUser: '/api/users/sync',
  getCurrentUser: '/api/users/me',
  updateCurrentUser: '/api/users/me',
  searchUsers: '/api/users', // Search for users by username or list all users

  // Groups
  getGroups: '/api/groups',
  createGroup: '/api/groups',
  getGroup: '/api/groups/:groupId',
  updateGroup: '/api/groups/:groupId',
  updateGroupType: '/api/groups/:groupId/type',
  addMembersToGroup: '/api/groups/:groupId/members',
  removeMembersFromGroup: '/api/groups/:groupId/members',
  promoteToAdmin: '/api/groups/:groupId/admins/:userId',
  demoteAdmin: '/api/groups/:groupId/admins/:userId',
  getRemovedMembers: '/api/groups/:groupId/removed-members',
  getGroupAuditLogs: '/api/groups/:groupId/audit-logs',
  deleteGroup: '/api/groups/:groupId',
  leaveGroup: '/api/groups/:groupId/leave',
  updateChatHistory: '/api/groups/:groupId/chat-history',
  getPermissions: '/api/groups/:groupId/permissions',
  updatePermissions: '/api/groups/:groupId/permissions',
  getPermissionExceptions: '/api/groups/:groupId/permissions/exceptions',
  addPermissionException: '/api/groups/:groupId/permissions/exceptions',
  updateSlowMode: '/api/groups/:groupId/slow-mode',
  getReactionSettings: '/api/groups/:groupId/reactions',
  updateReactions: '/api/groups/:groupId/reactions',
  addAllowedReaction: '/api/groups/:groupId/reactions/allowed',
  removeAllowedReaction: '/api/groups/:groupId/reactions/allowed/:reactionValue',
  bulkDeleteGroups: '/api/groups/bulk',
  createInviteLink: '/api/groups/:groupId/invite-links',
  getInviteLinks: '/api/groups/:groupId/invite-links',
  revokeInviteLink: '/api/groups/:groupId/invite-links/:linkId',
  getHideMembersSetting: '/api/groups/:groupId/settings/hide-members',
  updateHideMembersSetting: '/api/groups/:groupId/settings/hide-members',

  // Chats
  getChats: '/api/chats',
  getChatPreview: '/api/chats/preview',
  getShareable: '/api/chats/shareable',
  searchMessages: '/api/chats/messages/search',
  getMessages: '/api/chats/:groupId/messages',
  sendMessage: '/api/chats/:groupId/messages',
  editMessage: '/api/chats/:groupId/messages/:messageId',
  deleteMessage: '/api/chats/:groupId/messages/:messageId',
  pinChat: '/api/chats/:groupId/pin',
  unpinChat: '/api/chats/:groupId/unpin',
  bulkPinChats: '/api/chats/bulk-pin',
  bulkUnpinChats: '/api/chats/bulk-unpin',
  muteChat: '/api/chats/:groupId/mute',
  unmuteChat: '/api/chats/:groupId/unmute',
  getAutoDelete: '/api/chats/:groupId/auto-delete',
  setAutoDelete: '/api/chats/:groupId/auto-delete',
  deleteChatFromMyList: '/api/chats/:groupId/from-my-list',
  clearMessages: '/api/chats/:groupId/clear-messages',

  // Reactions
  getReactions: '/api/chats/:groupId/messages/:messageId/reactions',
  addReaction: '/api/chats/:groupId/messages/:messageId/reactions',
  removeReaction: '/api/chats/:groupId/messages/:messageId/reactions/:reactionValue',

  // Message Pinning
  pinMessage: '/api/chats/:groupId/messages/:messageId/pin',
  unpinMessage: '/api/chats/:groupId/messages/:messageId/unpin',

  // Message Reporting
  reportMessage: '/api/chats/:groupId/messages/:messageId/report',

  // Read Receipts
  markMessageAsRead: '/api/chats/:groupId/messages/:messageId/read',
  markMessageAsDelivered: '/api/chats/:groupId/messages/:messageId/delivered',
  markAllMessagesAsRead: '/api/chats/:groupId/read',
  markChatAsUnread: '/api/chats/:groupId/mark-unread',

  // Media
  getPresignedUrl: '/api/media/presigned-url',
  registerMedia: '/api/media',
  uploadMedia: '/api/media',
  getMedia: '/api/media/:mediaId',
  getMediaDownloadUrl: '/api/media/:mediaId/download-url',
  deleteMedia: '/api/media/:mediaId',
  multipartInit: '/api/media/multipart/init',
  multipartPresignedParts: '/api/media/multipart/presigned-parts',
  multipartParts: '/api/media/multipart/parts',
  multipartComplete: '/api/media/multipart/complete',

  // Presence
  getMyPresence: '/api/presence/me',
  updateMyPresence: '/api/presence/me',
  getUsersPresence: '/api/presence/users',

  getProfileContent: '/api/profile/chats/:chatId/:contentType',
  getProfileContentGroup: '/api/profile/groups/:groupId/:contentType',
} as const;

