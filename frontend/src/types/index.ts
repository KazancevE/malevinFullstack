export const WORK_UNITS = ['м³', 'м²', 'шт.', 'п.м.', 'т'] as const;

export type WorkUnit = (typeof WORK_UNITS)[number];

export type WorkType = {
  id: string;
  name: string;
  createdAt: string;
};

export type WorkLog = {
  id: string;
  workDate: string;
  workTypeId: string;
  workType: WorkType;
  volume: string;
  unit: WorkUnit;
  executorName: string;
  createdAt: string;
  updatedAt: string;
};

export type WorkLogFilters = {
  sort?: 'asc' | 'desc';
  from?: string;
  to?: string;
  period?: 'today' | 'week' | 'month';
};

export type CreateWorkLogPayload = {
  workDate: string;
  workTypeId: string;
  volume: number;
  unit: WorkUnit;
  executorName: string;
};

export type UpdateWorkLogPayload = Partial<CreateWorkLogPayload>;

export type CreateWorkTypePayload = {
  name: string;
};

export type UpdateWorkTypePayload = Partial<CreateWorkTypePayload>;
