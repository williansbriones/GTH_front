import { useQuery } from '@tanstack/react-query';
import { apiGet } from './useApi';

export function useProximaReserva() {
  return useQuery({
    queryKey: ['proxima-reserva'],
    queryFn: () => apiGet('/proxima-reserva'),
    staleTime: 5 * 60 * 1000,
    retry: 2,
  });
}
