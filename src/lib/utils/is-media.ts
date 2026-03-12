export function isMedia(url: string) {
  const imageExtensions = /\.(jpg|jpeg|png|gif|bmp|webp)$/i;
  const videoExtensions = /\.(mp4|mov|avi|wmv|flv|mkv|webm|ogg)$/i;

  return imageExtensions.test(url) || videoExtensions.test(url);
  // const imageExtensions = /\.(jpg|jpeg|png|gif|bmp|webp)$/i;
  // return imageExtensions.test(url);
}
