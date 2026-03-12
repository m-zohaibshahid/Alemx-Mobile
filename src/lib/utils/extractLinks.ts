import { parseLinks } from './parseLinks';
import type { LinkItem } from 'hooks/useLinkPreviews';

/**
 * Extracts links from messages, including both linkPreview data and URLs found in text content.
 * Deduplicates links by normalizing URLs (removing trailing slashes).
 */
export function extractLinksFromMessages(messages: any[]): LinkItem[] {
  const linkItems: LinkItem[] = [];
  const seenUrls = new Set<string>();

  messages.forEach((msg) => {
    if (msg.linkPreview && msg.linkPreview.url) {
      const url = msg.linkPreview.url;
      const normalizedUrl = url.replace(/\/+$/, '');

      if (!seenUrls.has(normalizedUrl)) {
        seenUrls.add(normalizedUrl);
        linkItems.push({
          id: `${msg.id}-preview`,
          url: url,
          title: msg.linkPreview.title,
          description: msg.linkPreview.description,
          imageUrl: msg.linkPreview.imageUrl || undefined,
          timestamp: msg.timestamp,
        });
      }
    }

    if (msg.content && msg.type === 'text' && !msg.isDeleted) {
      const textParts = parseLinks(msg.content);
      textParts.forEach((part, index) => {
        if (part.isLink && part.url) {
          const url = part.url;
          const normalizedUrl = url.replace(/\/+$/, '');

          if (!seenUrls.has(normalizedUrl)) {
            seenUrls.add(normalizedUrl);
            linkItems.push({
              id: `${msg.id}-content-${index}`,
              url: url,
              title: undefined,
              description: undefined,
              imageUrl: undefined,
              timestamp: msg.timestamp,
            });
          }
        }
      });
    }
  });

  return linkItems.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
}
