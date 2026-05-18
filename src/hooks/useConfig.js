import { useQuery } from '@tanstack/react-query';
import { apiGet } from './useApi';

export function useConfig() {
  return useQuery({
    queryKey: ['config'],
    queryFn: () => apiGet('/config'),
    staleTime: 10 * 60 * 1000,
    retry: 2,
  });
}
