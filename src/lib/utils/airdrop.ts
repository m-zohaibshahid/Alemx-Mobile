export function getAirdropRemainingTime(seconds: number) {
  const hours = Math.floor(seconds / 3600);

  const remainingAfterHours = seconds % 3600;

  const minutes = Math.floor(remainingAfterHours / 60);

  const remainingSeconds = remainingAfterHours % 60;

  return `${hours} hours ${minutes} minutes ${remainingSeconds} seconds`;
}
