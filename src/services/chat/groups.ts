import chatClient from './client';
import { ChatConfig } from './config';

// Types
export type GroupType = 'DIRECT' | 'GROUP' | 'CHANNEL';

export interface GroupMember {
  user_id: string;
  username: string;
  name?: string;
  userImage?: string;
  is_admin: boolean;
  is_creator: boolean;
  joined_at: string;
}

export interface Group {
  id: string;
  type: GroupType;
  name: string;
  description?: string;
  avatar?: string;
  created_by: string;
  owner_id?: string;
  admin_ids?: string[];
  created_at: string;
  updated_at: string;
  members: GroupMember[];
}

export interface GetGroupsResponse {
  success: boolean;
  groups: Group[];
}

export interface CreateGroupRequest {
  type: GroupType;
  name: string;
  description?: string;
  avatar?: string;
  member_ids: string[];
}

export interface CreateGroupResponse {
  success: boolean;
  group: Group;
}

export interface GetGroupResponse {
  success: boolean;
  group: Group;
}

export interface AddMembersToGroupRequest {
  member_ids: string[];
}

export interface AddMembersToGroupResponse {
  success: boolean;
  group?: string;
  message?: string;
}

export interface RemoveMembersFromGroupRequest {
  member_ids: string[];
}

export interface RemoveMembersFromGroupResponse {
  success: boolean;
  message?: string;
}

export interface RemovedMemberItem {
  user_id: string;
  username: string;
  avatar?: string;
  removed_by_username?: string;
  removed_at: string;
}

export interface GetRemovedMembersResponse {
  success: boolean;
  removed_members?: RemovedMemberItem[];
  message?: string;
}

export interface GroupAuditLogEntry {
  id: string;
  actor_id: string;
  action: string;
  target_user_id?: string | null;
  meta?: Record<string, unknown>;
  created_at: string;
}

export interface GetGroupAuditLogsResponse {
  success: boolean;
  total: number;
  logs: GroupAuditLogEntry[];
}

export interface DeleteGroupResponse {
  success: boolean;
  message?: string;
}

export interface LeaveGroupResponse {
  success: boolean;
  message?: string;
}

export interface UpdateChatHistoryRequest {
  chat_history_visible: boolean;
}

export interface UpdateChatHistoryResponse {
  success: boolean;
  message?: string;
}

export interface UpdateReactionsRequest {
  reactions_enabled: boolean;
  reactions_mode: 'ALL' | 'SOME' | 'NONE';
}

export interface UpdateReactionsResponse {
  success: boolean;
  message?: string;
}

export interface GetGroupReactionSettingsResponse {
  success: boolean;
  settings?: {
    reactions_enabled: boolean;
    reactions_mode: 'ALL' | 'SOME' | 'NONE';
    allowed_reactions?: string[];
  };
  message?: string;
}

export interface AddAllowedReactionRequest {
  reaction_value: string;
}

export interface AddAllowedReactionResponse {
  success: boolean;
  message?: string;
}

export interface PromoteToAdminResponse {
  success: boolean;
  message?: string;
  group?: string;
}

export interface DemoteAdminResponse {
  success: boolean;
  message?: string;
}

export interface GroupPermissions {
  send_messages?: boolean;
  send_voice?: boolean;
  send_video_messages?: boolean;
  send_photos?: boolean;
  send_videos?: boolean;
  send_stickers?: boolean;
  send_files?: boolean;
  send_links?: boolean;
  send_polls?: boolean;
  add_members?: boolean;
  pin_messages?: boolean;
  change_group_info?: boolean;
  delete_messages?: boolean;
  invite_via_link?: boolean;
  remain_anonymous?: boolean;
  manage_voice_chats?: boolean;
}

export interface UpdateGroupPermissionsRequest {
  permissions: GroupPermissions;
}

export interface UpdateGroupPermissionsResponse {
  success: boolean;
  message?: string;
}

export interface UpdateSlowModeRequest {
  enabled: boolean;
  seconds: number;
}

export interface UpdateSlowModeResponse {
  success: boolean;
  message?: string;
}

export interface GetGroupPermissionsResponse {
  success: boolean;
  permissions?: GroupPermissions;
  slow_mode?: {
    enabled: boolean;
    seconds: number;
  };
  reactions?: {
    enabled: boolean;
    mode: 'ALL' | 'SOME' | 'NONE';
  };
  message?: string;
}

/** Per-user permission exception (GET /api/groups/:groupId/permissions/exceptions) */
export interface PermissionException {
  id: string;
  user_id: string;
  permissions: Record<string, boolean>;
  expires_at: string;
  created_at: string;
}

export interface GetPermissionExceptionsResponse {
  success: boolean;
  exceptions?: PermissionException[];
  message?: string;
}

/** Request body for POST /api/groups/:groupId/permissions/exceptions */
export interface AddPermissionExceptionRequest {
  user_id: string;
  permissions: Record<string, boolean>;
  expires_at: string;
}

export interface AddPermissionExceptionResponse {
  success: boolean;
  message?: string;
}

export interface BulkDeleteGroupsRequest {
  group_ids: string[];
}

export interface BulkDeleteGroupsResponse {
  success: boolean;
  deleted: string[];
  failed: Array<{ group_id: string; error: string }>;
  message?: string;
}

export interface UpdateGroupTypeRequest {
  is_public?: boolean;
  slug?: string;
  requires_approval?: boolean;
  restrict_saving_content?: boolean;
}

export interface UpdateGroupTypeResponse {
  success: boolean;
  message?: string;
  group?: Group | string;
}

export interface ErrorResponse {
  success: false;
  error: string;
  message: string;
}

export interface CreateInviteLinkRequest {
  expires_at: string | null; // ISO date string; null = no expiry
  max_uses: number; // 0 = unlimited
  is_default: boolean;
}

export interface InviteLink {
  id?: string;
  link?: string;
  expires_at?: string | null;
  max_uses?: number;
  is_default?: boolean;
  created_at?: string;
}

/** Single invite link from GET /invite-links (and optionally from create response) */
export interface InviteLinkItem {
  id: string;
  invite_code: string;
  invite_url: string;
  is_active: boolean;
  expires_at: string | null;
  max_uses: number;
  current_uses: number;
  is_default: boolean;
  created_at: string;
  revoked_at: string | null;
}

export interface GetInviteLinksResponse {
  success: boolean;
  links: InviteLinkItem[];
}

export interface CreateInviteLinkResponse {
  success: boolean;
  invite_link?: InviteLinkItem | InviteLink;
  link?: InviteLinkItem;
  message?: string;
}

/**
 * Create a new invite link for the group.
 * Only admins and creators can create invite links.
 */
export async function createInviteLink(
  groupId: string,
  data: CreateInviteLinkRequest
): Promise<CreateInviteLinkResponse> {
  try {
    const endpoint = ChatConfig.createInviteLink.replace(':groupId', groupId);
    const response = await chatClient.post<CreateInviteLinkResponse>(endpoint, data);
    return response.data;
  } catch (error: any) {
    console.error('❌ [createInviteLink API] Error:', error?.message);
    console.error('❌ [createInviteLink API] GroupId:', groupId);
    console.error('❌ [createInviteLink API] Response:', error?.response?.data);
    throw error;
  }
}

/**
 * Get all invite links for a group (active and revoked).
 */
export async function getInviteLinks(groupId: string): Promise<GetInviteLinksResponse> {
  try {
    const endpoint = ChatConfig.getInviteLinks.replace(':groupId', groupId);
    const response = await chatClient.get<GetInviteLinksResponse>(endpoint);
    return response.data;
  } catch (error: any) {
    console.error('❌ [getInviteLinks API] Error:', error?.message);
    console.error('❌ [getInviteLinks API] GroupId:', groupId);
    console.error('❌ [getInviteLinks API] Response:', error?.response?.data);
    throw error;
  }
}

export interface RevokeInviteLinkResponse {
  success: boolean;
  message?: string;
}

/**
 * Revoke (deactivate) an invite link. Only admins and creators can revoke.
 */
export async function revokeInviteLink(
  groupId: string,
  linkId: string
): Promise<RevokeInviteLinkResponse> {
  try {
    const endpoint = ChatConfig.revokeInviteLink
      .replace(':groupId', groupId)
      .replace(':linkId', linkId);
    const response = await chatClient.delete<RevokeInviteLinkResponse>(endpoint);
    return response.data;
  } catch (error: any) {
    console.error('❌ [revokeInviteLink API] Error:', error?.message);
    console.error('❌ [revokeInviteLink API] GroupId:', groupId, 'linkId:', linkId);
    console.error('❌ [revokeInviteLink API] Response:', error?.response?.data);
    throw error;
  }
}

/**
 * Get user's groups
 */
export async function getGroups(): Promise<GetGroupsResponse> {
  try {
    console.log('👥 [getGroups API] Endpoint:', ChatConfig.getGroups);
    const response = await chatClient.get<GetGroupsResponse>(ChatConfig.getGroups);
    console.log('👥 [getGroups API] Full response data:', JSON.stringify(response.data, null, 2));
    if (response.data.groups && response.data.groups.length > 0) {
      console.log('👥 [getGroups API] First group:', JSON.stringify(response.data.groups[0], null, 2));
    }
    return response.data;
  } catch (error: any) {
    console.error('❌ [getGroups API] Error status:', error.response?.status);
    console.error('❌ [getGroups API] Error response data:', JSON.stringify(error.response?.data, null, 2));
    console.error('❌ [getGroups API] ==========================================');
    throw error;
  }
}

/**
 * Create a new group
 */
export async function createGroup(data: CreateGroupRequest): Promise<CreateGroupResponse> {
  const response = await chatClient.post<CreateGroupResponse>(ChatConfig.createGroup, data);
  return response.data;
}

/**
 * Get specific group
 */
export async function getGroup(groupId: string): Promise<GetGroupResponse> {
  const endpoint = ChatConfig.getGroup.replace(':groupId', groupId);
  const response = await chatClient.get<GetGroupResponse>(endpoint);
  return response.data;
}

/** Request body for PUT /api/groups/:groupId (update name, description, avatar) */
export interface UpdateGroupRequest {
  name?: string | null;
  description?: string | null;
  avatar?: string | null;
}

export interface UpdateGroupResponse {
  success: boolean;
  group?: Group;
  message?: string;
}

/**
 * Update group info (name, description, avatar). Null clears the field.
 */
export async function updateGroup(
  groupId: string,
  data: UpdateGroupRequest
): Promise<UpdateGroupResponse> {
  const endpoint = ChatConfig.updateGroup.replace(':groupId', groupId);
  const response = await chatClient.put<UpdateGroupResponse>(endpoint, data);
  return response.data;
}

/**
 * Add members to a group. Only admins can add members.
 */
export async function addMembersToGroup(
  groupId: string,
  memberIds: string[]
): Promise<AddMembersToGroupResponse> {
  const endpoint = ChatConfig.addMembersToGroup.replace(':groupId', groupId);
  const response = await chatClient.post<AddMembersToGroupResponse>(endpoint, {
    member_ids: memberIds,
  });
  return response.data;
}

/**
 * Remove members from a group. Only admins can remove members.
 */
export async function removeMembersFromGroup(
  groupId: string,
  memberIds: string[]
): Promise<RemoveMembersFromGroupResponse> {
  const endpoint = ChatConfig.removeMembersFromGroup.replace(':groupId', groupId);
  const response = await chatClient.delete<RemoveMembersFromGroupResponse>(endpoint, {
    data: { member_ids: memberIds },
  });
  return response.data;
}

/**
 * Get removed members for a group. Returns users who were removed by admins.
 */
export async function getRemovedMembers(groupId: string): Promise<GetRemovedMembersResponse> {
  const endpoint = ChatConfig.getRemovedMembers.replace(':groupId', groupId);
  const response = await chatClient.get<GetRemovedMembersResponse>(endpoint);
  return response.data;
}

/**
 * Get group audit logs (membership changes, approvals, etc.). Any group member can view.
 */
export async function getGroupAuditLogs(
  groupId: string,
  params?: { limit?: number; offset?: number }
): Promise<GetGroupAuditLogsResponse> {
  const endpoint = ChatConfig.getGroupAuditLogs.replace(':groupId', groupId);
  const response = await chatClient.get<GetGroupAuditLogsResponse>(endpoint, {
    params: { limit: params?.limit ?? 50, offset: params?.offset ?? 0 },
  });
  return response.data;
}

/**
 * Delete a group (soft delete - only creator can delete)
 */
export async function deleteGroup(groupId: string): Promise<DeleteGroupResponse> {
  try {
    console.log('🗑️ [deleteGroup API] ==========================================');
    console.log('🗑️ [deleteGroup API] GroupId:', groupId);
    const endpoint = ChatConfig.deleteGroup.replace(':groupId', groupId);
    console.log('🗑️ [deleteGroup API] Endpoint:', endpoint);
    console.log('🗑️ [deleteGroup API] Making request...');
    const response = await chatClient.delete<DeleteGroupResponse>(endpoint);
    console.log('🗑️ [deleteGroup API] Response status:', response.status);
    console.log('🗑️ [deleteGroup API] Full response data:', JSON.stringify(response.data, null, 2));
    console.log('🗑️ [deleteGroup API] Response success:', response.data.success);
    console.log('🗑️ [deleteGroup API] ==========================================');
    return response.data;
  } catch (error: any) {
    console.error('❌ [deleteGroup API] ==========================================');
    console.error('❌ [deleteGroup API] Error occurred');
    console.error('❌ [deleteGroup API] Error message:', error.message);
    console.error('❌ [deleteGroup API] Error status:', error.response?.status);
    console.error('❌ [deleteGroup API] Error response data:', JSON.stringify(error.response?.data, null, 2));
    console.error('❌ [deleteGroup API] GroupId:', groupId);
    console.error('❌ [deleteGroup API] ==========================================');
    throw error;
  }
}

/**
 * Leave a group
 * Allows a user to leave a group (remove themselves from the group).
 * The creator cannot leave a group (they must delete the group instead).
 */
export async function leaveGroup(groupId: string): Promise<LeaveGroupResponse> {
  try {
    console.log('👋 [leaveGroup API] ==========================================');
    console.log('👋 [leaveGroup API] GroupId:', groupId);
    const endpoint = ChatConfig.leaveGroup.replace(':groupId', groupId);
    console.log('👋 [leaveGroup API] Endpoint:', endpoint);
    console.log('👋 [leaveGroup API] Making request...');
    const response = await chatClient.post<LeaveGroupResponse>(endpoint);
    console.log('👋 [leaveGroup API] Response status:', response.status);
    console.log('👋 [leaveGroup API] Full response data:', JSON.stringify(response.data, null, 2));
    console.log('👋 [leaveGroup API] Response success:', response.data.success);
    console.log('👋 [leaveGroup API] ==========================================');
    return response.data;
  } catch (error: any) {
    console.error('❌ [leaveGroup API] ==========================================');
    console.error('❌ [leaveGroup API] Error occurred');
    console.error('❌ [leaveGroup API] Error message:', error.message);
    console.error('❌ [leaveGroup API] Error status:', error.response?.status);
    console.error('❌ [leaveGroup API] Error response data:', JSON.stringify(error.response?.data, null, 2));
    console.error('❌ [leaveGroup API] GroupId:', groupId);
    console.error('❌ [leaveGroup API] ==========================================');
    throw error;
  }
}

/**
 * Update chat history visibility
 * Controls whether new members can see past messages in a group chat.
 * Only admins and creators can update this setting.
 */
export async function updateChatHistory(
  groupId: string,
  data: UpdateChatHistoryRequest
): Promise<UpdateChatHistoryResponse> {
  try {
    console.log('📜 [updateChatHistory API] ==========================================');
    console.log('📜 [updateChatHistory API] GroupId:', groupId);
    console.log('📜 [updateChatHistory API] Data:', JSON.stringify(data, null, 2));
    const endpoint = ChatConfig.updateChatHistory.replace(':groupId', groupId);
    console.log('📜 [updateChatHistory API] Endpoint:', endpoint);
    console.log('📜 [updateChatHistory API] Making request...');
    const response = await chatClient.put<UpdateChatHistoryResponse>(endpoint, data);
    console.log('📜 [updateChatHistory API] Response status:', response.status);
    console.log('📜 [updateChatHistory API] Full response data:', JSON.stringify(response.data, null, 2));
    console.log('📜 [updateChatHistory API] Response success:', response.data.success);
    console.log('📜 [updateChatHistory API] ==========================================');
    return response.data;
  } catch (error: any) {
    console.error('❌ [updateChatHistory API] ==========================================');
    console.error('❌ [updateChatHistory API] Error occurred');
    console.error('❌ [updateChatHistory API] Error message:', error.message);
    console.error('❌ [updateChatHistory API] Error status:', error.response?.status);
    console.error('❌ [updateChatHistory API] Error response data:', JSON.stringify(error.response?.data, null, 2));
    console.error('❌ [updateChatHistory API] GroupId:', groupId);
    console.error('❌ [updateChatHistory API] ==========================================');
    throw error;
  }
}

/**
 * Get current reaction settings for a group.
 */
export async function getGroupReactionSettings(
  groupId: string
): Promise<GetGroupReactionSettingsResponse> {
  const endpoint = ChatConfig.getReactionSettings.replace(':groupId', groupId);
  const response = await chatClient.get<GetGroupReactionSettingsResponse>(endpoint);
  
  return response.data;
}

/**
 * Update reaction settings
 * Controls which reactions are allowed in a group chat.
 * Only admins and creators can update this setting.
 */
export async function updateReactions(
  groupId: string,
  data: UpdateReactionsRequest
): Promise<UpdateReactionsResponse> {
  try {
    console.log('😀 [updateReactions API] GroupId:', groupId);
    console.log('😀 [updateReactions API] Data:', JSON.stringify(data, null, 2));
    const endpoint = ChatConfig.updateReactions.replace(':groupId', groupId);
    console.log('😀 [updateReactions API] Endpoint:', endpoint);
    const response = await chatClient.put<UpdateReactionsResponse>(endpoint, data);
    console.log('😀 [updateReactions API] Full response data:', JSON.stringify(response.data, null, 2));
    return response.data;
  } catch (error: any) {
    console.error('❌ [updateReactions API] ==========================================');
    console.error('❌ [updateReactions API] Error occurred');
    console.error('❌ [updateReactions API] Error message:', error.message);
    console.error('❌ [updateReactions API] Error status:', error.response?.status);
    console.error('❌ [updateReactions API] Error response data:', JSON.stringify(error.response?.data, null, 2));
    console.error('❌ [updateReactions API] GroupId:', groupId);
    console.error('❌ [updateReactions API] ==========================================');
    throw error;
  }
}

/**
 * Add an allowed reaction when reactions_mode is SOME.
 * Only admins and creators can manage allowed reactions.
 */
export async function addAllowedReaction(
  groupId: string,
  reactionValue: string
): Promise<AddAllowedReactionResponse> {
  const endpoint = ChatConfig.addAllowedReaction.replace(':groupId', groupId);
  const response = await chatClient.post<AddAllowedReactionResponse>(endpoint, {
    reaction_value: reactionValue,
  });
  return response.data;
}

/**
 * Remove an allowed reaction when reactions_mode is SOME.
 * Only admins and creators can manage allowed reactions.
 */
export async function removeAllowedReaction(
  groupId: string,
  reactionValue: string
): Promise<AddAllowedReactionResponse> {
  const endpoint = ChatConfig.removeAllowedReaction
    .replace(':groupId', groupId)
    .replace(':reactionValue', encodeURIComponent(reactionValue));
  const response = await chatClient.delete<AddAllowedReactionResponse>(endpoint);
  return response.data;
}

/**
 * Promote a member to admin. Only the creator can promote.
 */
export async function promoteToAdmin(
  groupId: string,
  userId: string
): Promise<PromoteToAdminResponse> {
  const endpoint = ChatConfig.promoteToAdmin
    .replace(':groupId', groupId)
    .replace(':userId', userId);
  const response = await chatClient.post<PromoteToAdminResponse>(endpoint);
  return response.data;
}

/**
 * Demote an admin. Only the creator can demote.
 */
export async function demoteAdmin(
  groupId: string,
  userId: string
): Promise<DemoteAdminResponse> {
  const endpoint = ChatConfig.demoteAdmin
    .replace(':groupId', groupId)
    .replace(':userId', userId);
  const response = await chatClient.delete<DemoteAdminResponse>(endpoint);
  return response.data;
}

/**
 * Get group permissions. Returns effective permissions for the current user.
 */
export async function getGroupPermissions(
  groupId: string
): Promise<GetGroupPermissionsResponse> {
  const endpoint = ChatConfig.getPermissions.replace(':groupId', groupId);
  const response = await chatClient.get<GetGroupPermissionsResponse>(endpoint);
  return response.data;
}

/**
 * Update group permissions. Only admins and creators can update.
 */
export async function updateGroupPermissions(
  groupId: string,
  data: UpdateGroupPermissionsRequest
): Promise<UpdateGroupPermissionsResponse> {
  const endpoint = ChatConfig.updatePermissions.replace(':groupId', groupId);
  const response = await chatClient.put<UpdateGroupPermissionsResponse>(endpoint, data);
  return response.data;
}

/**
 * Update slow mode settings. Only admins and creators can update.
 */
export async function updateSlowMode(
  groupId: string,
  data: UpdateSlowModeRequest
): Promise<UpdateSlowModeResponse> {
  const endpoint = ChatConfig.updateSlowMode.replace(':groupId', groupId);
  const response = await chatClient.put<UpdateSlowModeResponse>(endpoint, data);
  return response.data;
}

/**
 * Update group type / visibility (public/private, approvals, content restrictions).
 * Only admins and creators can update.
 */
export async function updateGroupType(
  groupId: string,
  data: UpdateGroupTypeRequest
): Promise<UpdateGroupTypeResponse> {
  try {
    const endpoint = ChatConfig.updateGroupType.replace(':groupId', groupId);
    const response = await chatClient.put<UpdateGroupTypeResponse>(endpoint, data);
    return response.data;
  } catch (error: any) {
    console.error('❌ [updateGroupType API] Error response data:', JSON.stringify(error?.response?.data, null, 2));
    throw error;
  }
}

/**
 * Bulk delete groups
 * Deletes multiple groups at once. Returns a summary of deleted and failed deletions.
 * For GROUP chats: Only the creator can delete
 * For DIRECT chats: Both users can delete
 */
export async function bulkDeleteGroups(groupIds: string[]): Promise<BulkDeleteGroupsResponse> {
  const response = await chatClient.delete<BulkDeleteGroupsResponse>(
    ChatConfig.bulkDeleteGroups,
    { data: { group_ids: groupIds } }
  );
  return response.data;
}

/**
 * Get all per-user permission exceptions for a group.
 * Only admins and creators can view exceptions.
 */
export async function getPermissionExceptions(
  groupId: string
): Promise<GetPermissionExceptionsResponse> {
  const endpoint = ChatConfig.getPermissionExceptions.replace(':groupId', groupId);
  const response = await chatClient.get<GetPermissionExceptionsResponse>(endpoint);
  return response.data;
}

/**
 * Add or update a per-user permission exception.
 * Exceptions override global permissions for a specific user.
 * Only admins and creators can add exceptions.
 * permissions: keys are permission names, value false = user cannot do that action.
 */
export async function addPermissionException(
  groupId: string,
  data: AddPermissionExceptionRequest
): Promise<AddPermissionExceptionResponse> {
  const endpoint = ChatConfig.addPermissionException.replace(':groupId', groupId);
  const response = await chatClient.post<AddPermissionExceptionResponse>(endpoint, data);
  return response.data;
}

/** GET /api/groups/:groupId/settings/hide-members */
export interface GetHideMembersSettingResponse {
  success: boolean;
  hide_members?: boolean;
  message?: string;
}

export async function getHideMembersSetting(
  groupId: string
): Promise<GetHideMembersSettingResponse> {
  const endpoint = ChatConfig.getHideMembersSetting.replace(':groupId', groupId);
  const response = await chatClient.get<GetHideMembersSettingResponse>(endpoint);
  return response.data;
}

/** PUT /api/groups/:groupId/settings/hide-members */
export interface UpdateHideMembersSettingRequest {
  hide_members: boolean;
}

export interface UpdateHideMembersSettingResponse {
  success: boolean;
  hide_members?: boolean;
  message?: string;
}

export async function updateHideMembersSetting(
  groupId: string,
  data: UpdateHideMembersSettingRequest
): Promise<UpdateHideMembersSettingResponse> {
  const endpoint = ChatConfig.updateHideMembersSetting.replace(':groupId', groupId);
  const response = await chatClient.put<UpdateHideMembersSettingResponse>(endpoint, data);
  return response.data;
}
