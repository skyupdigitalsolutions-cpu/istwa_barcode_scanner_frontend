import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getReport } from '../api/reports.api.js';

export const useReport = (range) => useQuery({
  queryKey: ['reports', range],
  // The dates stay with their numbers, also while the next report is loading.
  queryFn: async () => ({ ...(await getReport(range)), range }),
  placeholderData: keepPreviousData,
  staleTime: 0,
});
