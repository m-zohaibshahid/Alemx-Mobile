import { useState, useCallback } from 'react';
import { getShareable } from 'services/chat/chats';
import type { Contact } from 'navigation/screens/new-message/dummy-contacts';

const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

let cache: { contacts: Contact[]; fetchedAt: number } | null = null;

function mapShareableToContacts(items: { id: string; type: string; name: string; avatar?: string; user_id?: string; group_id?: string }[]): Contact[] {
  return (items ?? []).map((item) => ({
    id: item.user_id ?? item.group_id ?? item.id,
    name: item.name ?? 'Unknown',
    avatar: item.avatar ?? '',
    status: 'offline' as const,
  }));
}

/**
 * Shared cache for shareable list (people + groups). Loads once per TTL, reused
 * wherever the forward/share modal is used.
 */
export function useShareableContacts() {
  const [contacts, setContacts] = useState<Contact[] | null>(() => {
    if (cache && Date.now() - cache.fetchedAt < CACHE_TTL_MS) {
      return cache.contacts;
    }
    return null;
  });
  const [loading, setLoading] = useState(false);

  const ensureLoaded = useCallback(() => {
    const now = Date.now();
    if (cache && now - cache.fetchedAt < CACHE_TTL_MS) {
      setContacts(cache.contacts);
      setLoading(false);
      return;
    }
    setLoading(true);
    getShareable({ limit: 100 })
      .then((res) => {
        const list = mapShareableToContacts(res.items ?? []);
        cache = { contacts: list, fetchedAt: Date.now() };
        setContacts(list);
      })
      .catch(() => {
        cache = { contacts: [], fetchedAt: Date.now() };
        setContacts([]);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  return { contacts, loading, ensureLoaded };
}
