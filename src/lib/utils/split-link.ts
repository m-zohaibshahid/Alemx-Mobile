export function getImageFormat(uri: string): string {
  const extension = uri.split('.').pop();
  return extension ? extension.toLowerCase() : '';
}

export function getFileNameWithType(uri: string): string {
  const segments = uri.split('/');
  const fileName = segments.pop();
  return fileName ? fileName : '';
}
