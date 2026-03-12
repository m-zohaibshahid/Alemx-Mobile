/**
 * Shared reaction emoji list used by:
 * - Reactions screen (group settings: which reactions are allowed when mode is SOME)
 * - Message reaction bar (which reactions users can add to messages)
 *
 * When reactions_mode is ALL, all of these are shown.
 * When reactions_mode is SOME, only allowed_reactions from the API are shown.
 */
export const REACTION_EMOJI_LIST = [
  '👍',
  '👎',
  '❤️',
  '🥰',
  '👏',
  '🤩',
  '🤯',
] as const;

export type ReactionEmoji = (typeof REACTION_EMOJI_LIST)[number];

/** Same list as EMOJI_OPTIONS on Reactions screen (id, emoji, label) for toggles */
export const REACTION_EMOJI_OPTIONS = [
  { id: '1', emoji: '👍' as const, label: 'Thumbs Up' },
  { id: '2', emoji: '👎' as const, label: 'Thumbs Down' },
  { id: '3', emoji: '❤️' as const, label: 'Heart' },
  { id: '4', emoji: '🥰' as const, label: 'Smiling Face with Hearts' },
  { id: '5', emoji: '👏' as const, label: 'Clapping Hands' },
  { id: '6', emoji: '🤩' as const, label: 'Beaming Face' },
  { id: '7', emoji: '🤯' as const, label: 'Exploding Head' },
] as const;
