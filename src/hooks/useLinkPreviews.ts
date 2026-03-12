import { useState, useEffect } from 'react';
import { getLinkPreview } from 'link-preview-js';

export interface LinkItem {
  id: string;
  url: string;
  title?: string;
  description?: string;
  imageUrl?: string;
  timestamp?: number;
}

export interface LinkPreviewData {
  title?: string;
  description?: string;
  imageUrl?: string;
  siteName?: string;
}

export function useLinkPreviews(links: LinkItem[]) {
  const [linkPreviews, setLinkPreviews] = useState<Record<string, LinkPreviewData>>({});
  const [loadingPreviews, setLoadingPreviews] = useState<Set<string>>(new Set());

  useEffect(() => {
    const fetchPreviews = async () => {
      const linksToFetch = links.filter(link => {
        const hasPreview = link.title || link.imageUrl;
        const alreadyFetched = linkPreviews[link.url];
        const isLoading = loadingPreviews.has(link.url);
        return !hasPreview && !alreadyFetched && !isLoading;
      });

      if (linksToFetch.length === 0) {
        return;
      }

      const fetchPromises = linksToFetch.slice(0, 5).map(async (link) => {
        setLoadingPreviews(prev => new Set(prev).add(link.url));

        try {
          const preview: any = await getLinkPreview(link.url, {
            timeout: 10000,
            headers: {
              'user-agent': 'Mozilla/5.0 (compatible; LinkPreview/1.0)',
            },
          });

          const title = preview?.title || preview?.siteName || undefined;
          const description = preview?.description || undefined;
          const images = preview?.images || preview?.favicons || [];
          const imageUrl = Array.isArray(images) && images.length > 0 ? images[0] : undefined;
          const siteName = preview?.siteName || undefined;

          setLinkPreviews(prev => ({
            ...prev,
            [link.url]: {
              title,
              description,
              imageUrl,
              siteName,
            },
          }));
        } catch (error) {
          console.error(`Failed to fetch preview for ${link.url}:`, error);
          setLinkPreviews(prev => ({
            ...prev,
            [link.url]: {
              title: undefined,
              description: undefined,
              imageUrl: undefined,
              siteName: undefined,
            },
          }));
        } finally {
          setLoadingPreviews(prev => {
            const newSet = new Set(prev);
            newSet.delete(link.url);
            return newSet;
          });
        }
      });

      await Promise.allSettled(fetchPromises);
    };

    fetchPreviews();
  }, [links]);

  return { linkPreviews, loadingPreviews };
}
