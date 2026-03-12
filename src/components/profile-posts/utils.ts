import { useMemo } from 'react';
import { PostData } from 'types/services/posts';
import { isFile } from 'lib/utils/is-file';

export const usePostImages = (item: PostData) => {
  // Helper: decide if this post_image should be treated as "file/attachment"
  const isFileImage = (image: PostData['post_images'][number]) => {
    const url = image.images.image_url;
    const source = (image as any).source as string | undefined;

    // If backend sends explicit source, trust that first
    if (source === 'file') return true;
    if (source === 'images') return false;

    // Fallback for old posts where source is missing:
    return isFile(url);
  };

  const freeImages = useMemo(() => {
    // console.log('📸 Post images:', item.post_images);
    const filtered = item.post_images.filter(image => {
      const isPaid = image.images.is_paid;
      const price = image?.images?.payment_data?.price;
      return (
        !isPaid &&
        (price === null || price === undefined || price === 0) &&
        !isFileImage(image)
      );
    });
    // console.log('✅ Filtered images:', filtered.length);
    return filtered;
  }, [item.post_images]);

  const freeFileImages = useMemo(
    () =>
      item.post_images.filter(
        image =>
          !image.images.is_paid &&
          isFileImage(image)
      ),
    [item.post_images]
  );

  const paidFileImages = useMemo(
    () =>
      item.post_images.filter(
        image =>
          image.images.is_paid &&
          isFileImage(image)
      ),
    [item.post_images]
  );

  const allMediaUrls = useMemo(() => {
    return freeImages.map(imageItem => {
      const url = imageItem.images.image_url;
      if (url.startsWith('http')) {
        return url;
      }
      const cleanUrl = url.startsWith('/') ? url.substring(1) : url;
      return `https://dpgpxxmt6druy.cloudfront.net/${cleanUrl}`;
    });
  }, [freeImages]);

  return {
    freeImages,
    freeFileImages,
    paidFileImages,
    allMediaUrls
  };
};

