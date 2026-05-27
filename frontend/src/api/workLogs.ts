import { apiRequest } from './client';
import type {
  CreateWorkLogPayload,
  UpdateWorkLogPayload,
  WorkLog,
  WorkLogFilters,
} from '../types';

const buildQuery = (filters: WorkLogFilters): string => {
  const params = new URLSearchParams();

  if (filters.sort) {
    params.set('sort', filters.sort);
  }
  if (filters.from) {
    params.set('from', filters.from);
  }
  if (filters.to) {
    params.set('to', filters.to);
  }
  if (filters.period) {
    params.set('period', filters.period);
  }

  const query = params.toString();
  return query ? `?${query}` : '';
};

export const fetchWorkLogs = (filters: WorkLogFilters = {}) =>
  apiRequest<WorkLog[]>(`/work-logs${buildQuery(filters)}`);

export const createWorkLog = (payload: CreateWorkLogPayload) =>
  apiRequest<WorkLog>('/work-logs', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const updateWorkLog = (id: string, payload: UpdateWorkLogPayload) =>
  apiRequest<WorkLog>(`/work-logs/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });

export const deleteWorkLog = (id: string) =>
  apiRequest<{ success: boolean }>(`/work-logs/${id}`, {
    method: 'DELETE',
  });
