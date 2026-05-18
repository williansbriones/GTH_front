import { useQuery } from '@tanstack/react-query';
import { apiGet } from './useApi';

export function useDisponibilidad(fecha) {
  const path = fecha ? `/disponibilidad?fecha=${fecha}` : '/disponibilidad';
  return useQuery({
    queryKey: ['disponibilidad', fecha ?? 'auto'],
    queryFn: () => apiGet(path, 25000),
    staleTime: 2 * 60 * 1000,
    retry: 1,
  });
}
