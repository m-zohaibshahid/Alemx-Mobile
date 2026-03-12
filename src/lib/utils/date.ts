import dayjs from 'dayjs';
import en from 'dayjs/locale/en';
import relativeTime from 'dayjs/plugin/relativeTime';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
dayjs.extend(relativeTime);
dayjs.extend(timezone);
dayjs.extend(utc).locale(en);

export function getFullDate(date: Date | null) {
  if (!date) return '';
  return dayjs(date).format('DD.MM.YYYY');
}

export function getDateForBirthdate(date: Date) {
  return dayjs(date).format('DD-MM-YYYY');
}

export function getLeftDaysForEarning(created: number) {
  const now = dayjs();
  const date = dayjs.unix(created);
  const differenceInDays = now.diff(date, 'day');

  return 365 - (differenceInDays ?? 0);
}

export function getNofificationCreatedDate(created: number) {
  const date = dayjs.unix(created);

  return dayjs(date).fromNow();
}

export function getLeftDateFromSeconds(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return `check again in ${
    minutes && minutes > 0 ? `${minutes} min` : ''
  } ${remainingSeconds} sec`;
}

export function getFormattedRecentChatDate(timestamp: number) {
  const date = dayjs(timestamp).format('YYYY-MM-DD HH:mm:ss');

  return dayjs(date).fromNow(true);
}

export function getDateInfoToStory(date: Date) {
  const day = dayjs(date).date();
  const month = dayjs(date).format('MMM').toUpperCase();

  return { day, month };
}

export function checkIfSameDay(currentDate: string, previousDate: string) {
  return dayjs(currentDate).isSame(dayjs(previousDate), 'day');
}

export function getDateForSectionHeader(date: string) {
  const currentDate = dayjs();
  const targetDate = dayjs(date, { format: 'YYYY-MM-DD' });
  const isPast7Days = currentDate.diff(targetDate, 'day') <= 6;

  if (!isPast7Days) {
    return targetDate.format('DD MMM YYYY');
  }

  if (currentDate.isSame(targetDate, 'day')) {
    return 'today';
  } else if (currentDate.subtract(1, 'day').isSame(targetDate, 'day')) {
    return 'yesterday';
  } else {
    return targetDate.format('dddd');
  }
}

export function millisToMinutesAndSeconds(milliseconds: number) {
  let minutes = Math.floor(milliseconds / 60000);

  // @ts-ignore
  let seconds = parseInt((milliseconds % 60000) / 1000, 10);
  return (
    (minutes < 10 ? '0' : '') +
    minutes +
    ':' +
    (seconds < 10 ? '0' : '') +
    seconds
  );
}

export function getBirthdateAge(date: Date) {
  const today = new Date();
  const birthDate = new Date(date);

  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();

  if (
    monthDiff < 0 ||
    (monthDiff === 0 && today.getDate() < birthDate.getDate())
  ) {
    age--;
  }

  return age;
}

export function timeAgo(dateString: string) {
  const userTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  return dayjs.utc(dateString).tz(userTimezone).fromNow(false);
}

/**
 * Format timestamp for profile content (Links, Voice, Files) in group and direct chat.
 * Same day: "just now", "1m ago", "2m ago", "1 hr ago" … "23 hr ago".
 * Then: "yesterday", "2 days ago", "3 days ago", "1 week ago".
 * After that: calendar date (e.g. "Jan 15, 2025").
 */
export function formatProfileContentTimestamp(timestamp: number | undefined): string {
  if (timestamp == null) return '';
  const now = Date.now();
  const diffMs = Math.max(0, now - timestamp);
  const date = new Date(timestamp);
  const nowDate = new Date(now);

  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffMs / (60 * 1000));
  const diffHr = Math.floor(diffMs / (60 * 60 * 1000));

  const isToday =
    date.getDate() === nowDate.getDate() &&
    date.getMonth() === nowDate.getMonth() &&
    date.getFullYear() === nowDate.getFullYear();
  const isYesterday =
    date.getDate() === nowDate.getDate() - 1 &&
    date.getMonth() === nowDate.getMonth() &&
    date.getFullYear() === nowDate.getFullYear();
  const daysDiff = Math.floor((nowDate.getTime() - date.getTime()) / (24 * 60 * 60 * 1000));

  if (isToday) {
    if (diffSec < 60) return 'just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffHr < 24) return `${diffHr} hr ago`;
  }

  if (isYesterday) return 'yesterday';
  if (daysDiff >= 2 && daysDiff <= 6) return `${daysDiff} days ago`;
  if (daysDiff === 7) return '1 week ago';
  return dayjs(timestamp).format('MMM D, YYYY');
}

export function formatFilterDate(inputDate: string): string {
  const date = new Date(inputDate);

  date.setUTCFullYear(date.getUTCFullYear());

  const day = date.getUTCDate();
  const month = date.toLocaleString('en-US', {
    month: 'short',
    timeZone: 'UTC'
  });
  const year = date.getUTCFullYear();

  return `${day} ${month} ${year}`;
}

export function formatDateToCustomFormat(date: Date | null): string {
  if (!date) {
    return '';
  }

  const formattedDate = dayjs(date);
  return formattedDate.format('DD-MM-YYYY');
}

export function formatDateReelsComments(input: string): string {
  const parsed = dayjs(input);
  return parsed.format('MMM D, HH:mm');
}

export function formatDraftDate(input: string): string {
  const offsetMinutes = new Date().getTimezoneOffset();

  const offsetHours = -offsetMinutes / 60;
  const newDate = dayjs(input).add(offsetHours, 'hour');

  const parsed = dayjs(newDate);

  return parsed.format('MMM D, HH:mm');
}

export function formatReelPublishDate(date: Date) {
  const now = dayjs();
  const target = dayjs(date);

  if (target.isSame(now.add(1, 'day'), 'day')) {
    return `Tomorrow at ${target.format('HH:mm')}`;
  } else if (target.isSame(now, 'day')) {
    return `Today at ${target.format('HH:mm')}`;
  } else {
    return target.format('MMM D HH:mm'); // Apr 21 09:41
  }
}

export function formatDateForStatReel(dateStr: string): string {
  const date = dayjs(dateStr);
  if (!date.isValid()) {
    throw new Error('Invalid date string');
  }
  return date.format('MMMM D, YYYY');
}

/**
 * Parse UTC timestamp from server and convert to local time
 * Ensures consistent timezone handling across the app
 * Server timestamps are always in UTC (ISO 8601 format)
 */
export function parseUTCTimestamp(timestamp: string | number | undefined): number {
  if (!timestamp) {
    return Date.now();
  }

  // If it's already a number (milliseconds), return as is
  if (typeof timestamp === 'number') {
    return timestamp;
  }

  // Check if timestamp has timezone info (Z, +HH:MM, or -HH:MM)
  const hasTimezone = timestamp.endsWith('Z') || 
                      /[+-]\d{2}:\d{2}$/.test(timestamp) ||
                      /[+-]\d{4}$/.test(timestamp);

  // If no timezone info, assume it's UTC and add Z
  const dateString = hasTimezone ? timestamp : `${timestamp}Z`;

  // Use dayjs to parse as UTC and convert to local timezone
  const utcDate = dayjs.utc(dateString);
  if (!utcDate.isValid()) {
    console.warn('Invalid timestamp format:', timestamp);
    // Fallback: try parsing as regular date
    const fallbackDate = new Date(timestamp);
    if (!isNaN(fallbackDate.getTime())) {
      return fallbackDate.getTime();
    }
    return Date.now();
  }

  // Convert UTC to local time and return as milliseconds
  // This ensures all users see the time in their local timezone
  return utcDate.local().valueOf();
}
