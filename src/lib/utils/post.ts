export function extractLinkData(message: string) {
  try {
    const jsonString = message.replace('post-share-link', '');
    const parsedData = JSON.parse(jsonString.trim());
    return {
      id: parsedData.id || null,
      icon: parsedData.icon || null
    };
  } catch (error) {
    console.error('Error parse JSON:', error);
    return { id: null, icon: null };
  }
}

export function extractReelLinkData(message: string) {
  try {
    const jsonString = message.replace('reel-share-link', '');
    const parsedData = JSON.parse(jsonString.trim());
    return {
      reelId: parsedData.reelId || null,
      iconReel: parsedData.iconReel || null,
      message: parsedData.message || null
    };
  } catch (error) {
    console.error('Error parse JSON:', error);
    return { reelId: null, iconReel: null, message: null };
  }
}
