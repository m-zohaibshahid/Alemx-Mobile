import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';

dayjs.extend(utc);

export function getConversationHistoryTime(UTCTime: string) {
  let offset = dayjs().utcOffset();

  return dayjs.utc(UTCTime).utcOffset(offset).format('HH:mm');
}

export function changeTimeFormat(time: number) {
  if (!time) {
    return '';
  } else if (time.toString().length === 16) {
    return dayjs((time / 1000000) * 1000)
      .utc()
      .format('YYYY-MM-DD HH:mm:ss.SSS');
  } else {
    return dayjs(time).utc().format('YYYY-MM-DD HH:mm:ss.SSS');
  }
}
