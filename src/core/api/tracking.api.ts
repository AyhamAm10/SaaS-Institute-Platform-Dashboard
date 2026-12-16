import { useQuery } from '@tanstack/react-query';
import { apiClient } from './client';

export interface LocationPoint {
  latitude: number;
  longitude: number;
  capturedAt: number;
  accuracy: number;
}

export function mapUrl({ latitude: y, longitude: x }: LocationPoint) {
  const box = [x - 0.006, y - 0.004, x + 0.006, y + 0.004].join(',');
  return 'https://www.openstreetmap.org/export/embed.html?layer=mapnik&bbox=' + box + '&marker=' + y + ',' + x;
}

interface Result { enabled: boolean; point: LocationPoint | null }

export function useTrackingStatus(scope: number, active: boolean) {
  return useQuery({
    queryKey: ['tracking', scope, 'status'], enabled: active, staleTime: 0, gcTime: 0, retry: false,
    queryFn: async ({ signal }) =>
      (await apiClient.get<{ enabled: boolean }>('/tracking/status', { signal })).data.enabled,
  });
}

export function useTeacherLocation(scope: number, teacherId: number, enabled: boolean) {
  return useQuery<Result>({
    queryKey: ['tracking', scope, 'teacher', teacherId], enabled,
    gcTime: 0, staleTime: 0, retry: false,
    refetchInterval: q => q.state.data?.enabled && !q.state.error ? 60000 : false,
    queryFn: async ({ signal }) =>
      (await apiClient.get<Result>('/tracking/teachers/' + teacherId, { signal })).data,
  });
}
