export function formatSortReelsType(type: string) {
  switch (type) {
    case 'RECOMMENDED':
      return 'Recommended';
    case 'FRIENDS':
      return 'Friends';
    case 'NEAR_YOU':
      return 'Near You';
    case 'MY_REELS':
      return 'My reels';
    case 'SAVE':
      return 'Save';
    case 'NOT_INTERESTED':
      return 'I’m not interested';
    case 'REPORT':
      return 'Report';
    default:
      return type;
  }
}

export function formatWhoCanSeeReel(type: string) {
  switch (type) {
    case 'EVERYONE':
      return 'Everyone';
    case 'FOLLOWERS':
      return 'Followers';
    case 'CLOSE_FRIENDS':
      return 'Close friends';
    default:
      return type;
  }
}
