export function getVideoDuration(time: number) {
  const minutes = time >= 60 ? Math.floor(time / 60) : 0;
  const seconds = Math.floor(time - minutes * 60);

  return `${minutes}:${
    seconds >= 10 ? seconds : '0' + seconds
  }`;
}
