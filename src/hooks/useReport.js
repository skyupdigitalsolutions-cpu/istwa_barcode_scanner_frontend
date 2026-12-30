import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getReport } from '../api/reports.api.js';

export const useReport = (range) => useQuery({
  queryKey: ['reports', range],
  queryFn: () => getReport(range),
  placeholderData: keepPreviousData,
  staleTime: 0,
});
