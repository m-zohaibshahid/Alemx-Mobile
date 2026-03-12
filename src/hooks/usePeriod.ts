import { useMemo } from 'react';
import { PeriodParams, PeriodTab } from 'services/influencer/types';

type CustomRange = {
  startDate: string;
  endDate: string;
} | null;

function usePeriod(
  activeTab: PeriodTab,
  customRange: CustomRange
): PeriodParams {
  return useMemo(() => {
    if (!customRange?.startDate || !customRange?.endDate) {
      switch (activeTab) {
        case 'this_year':
          return { date_range: 'last_year' };
        case 'this_month':
          return { date_range: 'last_month' };
        default:
          return { date_range: 'all_time' };
      }
    }

    return {
      date_range: 'custom',
      start_date: customRange.startDate,
      end_date: customRange.endDate,
    };
  }, [activeTab, customRange]);
}

export default usePeriod;

export function isVideoUrl(url?: string) {
  if (!url) return false;
  return /\.(mp4|mov|webm)$/i.test(url);
};

export function formatShareDate(dateString: string) {
    return new Date(dateString).toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
    });
}
