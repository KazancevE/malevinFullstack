import { apiRequest } from './client';
import type {
  CreateWorkTypePayload,
  UpdateWorkTypePayload,
  WorkType,
} from '../types';

export const fetchWorkTypes = () => apiRequest<WorkType[]>('/work-types');

export const createWorkType = (payload: CreateWorkTypePayload) =>
  apiRequest<WorkType>('/work-types', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const updateWorkType = (id: string, payload: UpdateWorkTypePayload) =>
  apiRequest<WorkType>(`/work-types/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });

export const deleteWorkType = (id: string) =>
  apiRequest<{ success: boolean }>(`/work-types/${id}`, {
    method: 'DELETE',
  });
