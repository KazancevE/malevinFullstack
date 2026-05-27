export const WORK_UNITS = ['м³', 'м²', 'шт.', 'п.м.', 'т'] as const;

export type WorkUnit = (typeof WORK_UNITS)[number];

export const isWorkUnit = (value: string): value is WorkUnit =>
  (WORK_UNITS as readonly string[]).includes(value);
