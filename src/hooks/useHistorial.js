import { useQuery } from '@tanstack/react-query';
import { apiGet } from './useApi';

export function useHistorial(dias = 7) {
  return useQuery({
    queryKey: ['historial', dias],
    queryFn: () => apiGet(`/historial?dias=${dias}`),
    staleTime: 5 * 60 * 1000,
    retry: 2,
  });
}
