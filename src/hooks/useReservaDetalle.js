import { useQuery } from '@tanstack/react-query';
import { apiGet } from './useApi';

export function useReservaDetalle(id) {
  return useQuery({
    queryKey: ['reserva', id],
    queryFn: () => apiGet(`/reserva/${id}`),
    enabled: !!id,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
}
