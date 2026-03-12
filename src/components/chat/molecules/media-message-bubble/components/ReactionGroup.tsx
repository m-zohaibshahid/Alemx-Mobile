import React from 'react';
import { View, Text } from 'react-native';
import { Avatar } from 'components/chat/atoms/avatar';
import { styles } from '../styles';
import type { Reaction } from '../types';

interface ReactionGroupProps {
  emoji: string;
  users: Reaction['users'];
  count: number;
}

const normalizeUsers = (
  users: Reaction['users']
): Array<{ user_id: string; username: string; avatar?: string }> => {
  if (!users?.length) return [];
  return typeof users[0] === 'string'
    ? (users as string[]).map((userId) => ({ user_id: userId, username: 'User' }))
    : (users as Array<{ user_id: string; username: string; avatar?: string }>);
};

export function ReactionGroup({ emoji, users, count }: ReactionGroupProps) {
  const normalizedUsers = normalizeUsers(users);

  return (
    <View style={styles.reactionGroup}>
      <Text style={styles.reactionEmoji}>{emoji}</Text>
      {normalizedUsers.length > 0 ? (
        <>
          {normalizedUsers.slice(0, 3).map((user, index) => (
            <View key={user.user_id + String(index)} style={styles.reactionAvatarWrap}>
              <Avatar uri={user.avatar} size={20} name={user.username} />
            </View>
          ))}
          {normalizedUsers.length > 3 && (
            <Text style={styles.reactionCount}>+{normalizedUsers.length - 3}</Text>
          )}
        </>
      ) : (
        count > 0 && <Text style={styles.reactionCount}>{count}</Text>
      )}
    </View>
  );
}
