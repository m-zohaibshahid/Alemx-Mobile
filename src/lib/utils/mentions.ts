/**
 * Extract mentioned user IDs from text by matching @token to group members (name or username).
 * Used by message input bar and media caption to send mentioned_user_ids with messages.
 */
export function getMentionedUserIds(
  message: string,
  groupMembers: Array<{ user_id: string; username?: string; name?: string }>
): string[] {
  if (!message.trim() || groupMembers.length === 0) return [];

  const ids: string[] = [];
  const seen = new Set<string>();

  const escapedNames = groupMembers.flatMap((mem) => {
    const entries: string[] = [];
    if (mem.name?.trim()) entries.push(mem.name.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    if (mem.username?.trim()) entries.push(mem.username.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    return entries;
  });

  if (escapedNames.length === 0) return [];

  escapedNames.sort((a, b) => b.length - a.length);

  const regex = new RegExp(`@(${escapedNames.join('|')})(?=\\s|$|[^\\w])`, 'gi');
  let m: RegExpExecArray | null;

  while ((m = regex.exec(message)) !== null) {
    const token = (m[1] ?? '').trim().toLowerCase();
    if (!token) continue;

    const member = groupMembers.find((mem) => {
      const nameMatch = (mem.name ?? '').trim().toLowerCase() === token;
      const usernameMatch = (mem.username ?? '').toLowerCase() === token;
      return nameMatch || usernameMatch;
    });

    if (member && !seen.has(member.user_id)) {
      seen.add(member.user_id);
      ids.push(member.user_id);
    }
  }

  return ids;
}
