import React from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { Linking } from 'react-native';
import { COLORS } from 'lib/colors';
import { formatProfileContentTimestamp } from 'lib/utils/date';
import TextPrimary from 'components/typography/text-primary';
import TextSecondary from 'components/typography/text-secondary';
import type { LinkItem, LinkPreviewData } from 'hooks/useLinkPreviews';

interface LinksListProps {
  links: LinkItem[];
  linkPreviews: Record<string, LinkPreviewData>;
  loadingPreviews: Set<string>;
}

export function LinksList({ links, linkPreviews, loadingPreviews }: LinksListProps) {
  const hasLinksNeedingPreview = links.some(link => {
    const hasPreview = link.title || link.imageUrl;
    const fetchedPreview = linkPreviews[link.url];
    const hasFetchedPreview = fetchedPreview?.title || fetchedPreview?.imageUrl;
    const isCurrentlyLoading = loadingPreviews.has(link.url);
    return (!hasPreview && !hasFetchedPreview) || isCurrentlyLoading;
  });
  const isAnyLoading = loadingPreviews.size > 0;
  const showLoader = hasLinksNeedingPreview || isAnyLoading;

  const getDomain = (url: string) => {
    try {
      const urlObj = new URL(url);
      return urlObj.hostname.replace('www.', '');
    } catch {
      return '';
    }
  };

  const handleLinkPress = async (url: string) => {
    try {
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) {
        await Linking.openURL(url);
      } else {
        console.error('Cannot open link:', url);
      }
    } catch (error) {
      console.error('Error opening link:', error);
    }
  };

  if (showLoader) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="small" color={COLORS.primary} />
        <TextSecondary
          className="text-txt-dm-secondary text-sm ml-2  mt-2"
          style={styles.loaderText}
        >
          Loading link previews...
        </TextSecondary>
      </View>
    );
  }

  if (links.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <TextSecondary className="text-txt-dm-secondary">
          No links shared yet
        </TextSecondary>
      </View>
    );
  }


  return (
    <ScrollView style={styles.scrollView} >
      {links.map((link, idx) => {
        const fetchedPreview = linkPreviews[link.url];
        const displayTitle = link.title || fetchedPreview?.title;
        const displayImageUrl = link.imageUrl || fetchedPreview?.imageUrl;
        const isLoading = loadingPreviews.has(link.url);

        const domain = getDomain(link.url);
        const faviconUrl = `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;

        return (
          <React.Fragment key={link.id}>
            <TouchableOpacity
              style={styles.linkItem}
              activeOpacity={0.7}
              onPress={() => handleLinkPress(link.url)}
            >
              <View style={styles.imageContainer}>
                <Image
                  source={{ uri: faviconUrl }}
                  style={styles.faviconImage}
                  resizeMode="contain"
                />
              </View>

              <View style={styles.contentContainer}>
                {displayTitle && (
                  <TextPrimary
                    className="text-white text-base"
                    numberOfLines={2}
                  >
                    {displayTitle}
                  </TextPrimary>
                )}

                <TextSecondary
                  numberOfLines={1}
                  style={styles.urlText}
                >
                  {link.url}
                </TextSecondary>
              </View>

              <TextSecondary
                className="text-txt-dm-secondary text-xs"
                style={styles.timestampText}
              >
                {isLoading ? '...' : formatProfileContentTimestamp(link.timestamp)}
              </TextSecondary>
            </TouchableOpacity>
            {idx !== links.length - 1 && (
              <View style={styles.separator} />
            )}
          </React.Fragment>
        )
      })
      }
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  emptyContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical:"30%"
  },
  scrollView: {
    flex: 1,
  },
  loaderContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical:"30%"
  },
  loaderText: {
    marginLeft: 8,
  },
  linkItem: {
    paddingVertical: 12,
    marginHorizontal: 16,
    flexDirection: 'row',
  },
  imageContainer: {
    width: 32,
    height: 32,
    borderRadius: 28,
    backgroundColor: COLORS.brdrPrimaryDm,
    marginRight: 12,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    top: 6
  },

  faviconImage: {
    width: 32,
    height: 32,
  },
  contentContainer: {
    flex: 1,
    marginRight: 8,
  },
  urlText: {
    color: '#4A9EFF',
  },
  timestampText: {
    minWidth: 40,
    textAlign: 'right',
  },
  separator: {
    height: 1,
    backgroundColor: COLORS.brdrPrimaryDm,
  },
});
