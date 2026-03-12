export function bytesToKB(bytes: number) {
  const kb = bytes / 1024;

  return kb.toFixed(0);
}
