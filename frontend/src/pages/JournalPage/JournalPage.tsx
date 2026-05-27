import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import {
  createWorkLog,
  deleteWorkLog,
  fetchWorkLogs,
  updateWorkLog,
} from '../../api/workLogs';
import { fetchWorkTypes } from '../../api/workTypes';
import { ConfirmDialog } from '../../components/ConfirmDialog/ConfirmDialog';
import { Modal } from '../../components/Modal/Modal';
import { WorkLogForm } from '../../components/WorkLogForm/WorkLogForm';
import type { WorkLog, WorkLogFilters } from '../../types';
import styles from '../pages.module.css';

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

export const JournalPage = () => {
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState<WorkLogFilters>({ sort: 'desc' });
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingLog, setEditingLog] = useState<WorkLog | null>(null);
  const [deletingLog, setDeletingLog] = useState<WorkLog | null>(null);

  const workLogsQuery = useQuery({
    queryKey: ['work-logs', filters],
    queryFn: () => fetchWorkLogs(filters),
  });

  const workTypesQuery = useQuery({
    queryKey: ['work-types'],
    queryFn: fetchWorkTypes,
  });

  const invalidateLogs = () =>
    queryClient.invalidateQueries({ queryKey: ['work-logs'] });

  const createMutation = useMutation({
    mutationFn: createWorkLog,
    onSuccess: async () => {
      await invalidateLogs();
      setIsCreateOpen(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Parameters<typeof updateWorkLog>[1] }) =>
      updateWorkLog(id, payload),
    onSuccess: async () => {
      await invalidateLogs();
      setEditingLog(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteWorkLog,
    onSuccess: async () => {
      await invalidateLogs();
      setDeletingLog(null);
    },
  });

  const workTypes = workTypesQuery.data ?? [];

  const periodButtons = useMemo(
    () =>
      [
        { key: undefined, label: 'Все' },
        { key: 'today' as const, label: 'Сегодня' },
        { key: 'week' as const, label: 'Неделя' },
        { key: 'month' as const, label: 'Месяц' },
      ] as const,
    [],
  );

  return (
    <section className={styles.panel}>
      <div className={styles.panelHeader}>
        <h2>Журнал работ</h2>
        <button
          type="button"
          className={styles.primaryButton}
          onClick={() => setIsCreateOpen(true)}
        >
          Добавить запись
        </button>
      </div>

      <div className={styles.filters}>
        <div className={styles.quickFilters}>
          {periodButtons.map((button) => (
            <button
              key={button.label}
              type="button"
              className={
                filters.period === button.key
                  ? styles.filterButtonActive
                  : styles.filterButton
              }
              onClick={() =>
                setFilters((current) => ({
                  ...current,
                  period: button.key,
                  from: undefined,
                  to: undefined,
                }))
              }
            >
              {button.label}
            </button>
          ))}
        </div>

        <div className={styles.dateRange}>
          <label>
            С
            <input
              type="date"
              value={filters.from ?? ''}
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  from: event.target.value || undefined,
                  period: undefined,
                }))
              }
            />
          </label>
          <label>
            По
            <input
              type="date"
              value={filters.to ?? ''}
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  to: event.target.value || undefined,
                  period: undefined,
                }))
              }
            />
          </label>
        </div>

        <div className={styles.sortRow}>
          <label htmlFor="sort">Сортировка по дате</label>
          <select
            id="sort"
            value={filters.sort ?? 'desc'}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                sort: event.target.value as 'asc' | 'desc',
              }))
            }
          >
            <option value="desc">Сначала новые</option>
            <option value="asc">Сначала старые</option>
          </select>
        </div>
      </div>

      <div className={styles.tableWrapper}>
        {workLogsQuery.isLoading && (
          <p className={styles.loadingState}>Загрузка записей…</p>
        )}

        {workLogsQuery.isError && (
          <p className={styles.errorState}>
            {workLogsQuery.error instanceof Error
              ? workLogsQuery.error.message
              : 'Не удалось загрузить журнал'}
          </p>
        )}

        {workLogsQuery.isSuccess && workLogsQuery.data.length === 0 && (
          <p className={styles.emptyState}>Записей пока нет</p>
        )}

        {workLogsQuery.isSuccess && workLogsQuery.data.length > 0 && (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Дата</th>
                <th>Вид работ</th>
                <th>Объём</th>
                <th>Исполнитель</th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              {workLogsQuery.data.map((workLog) => (
                <tr key={workLog.id}>
                  <td>{formatDate(workLog.workDate)}</td>
                  <td>{workLog.workType.name}</td>
                  <td>
                    {workLog.volume} {workLog.unit}
                  </td>
                  <td>{workLog.executorName}</td>
                  <td>
                    <div className={styles.actionsCell}>
                      <button
                        type="button"
                        className={styles.iconButton}
                        onClick={() => setEditingLog(workLog)}
                      >
                        Изменить
                      </button>
                      <button
                        type="button"
                        className={`${styles.iconButton} ${styles.iconButtonDanger}`}
                        onClick={() => setDeletingLog(workLog)}
                      >
                        Удалить
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Modal
        title="Новая запись"
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
      >
        <WorkLogForm
          workTypes={workTypes}
          submitLabel="Создать"
          onCancel={() => setIsCreateOpen(false)}
          onSubmit={async (payload) => {
            await createMutation.mutateAsync(payload);
          }}
        />
      </Modal>

      <Modal
        title="Редактирование записи"
        isOpen={Boolean(editingLog)}
        onClose={() => setEditingLog(null)}
      >
        {editingLog && (
          <WorkLogForm
            workTypes={workTypes}
            initialValues={editingLog}
            submitLabel="Сохранить"
            onCancel={() => setEditingLog(null)}
            onSubmit={async (payload) => {
              await updateMutation.mutateAsync({
                id: editingLog.id,
                payload,
              });
            }}
          />
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingLog)}
        title="Удалить запись?"
        message="Запись будет удалена без возможности восстановления."
        onCancel={() => setDeletingLog(null)}
        onConfirm={() => {
          if (deletingLog) {
            deleteMutation.mutate(deletingLog.id);
          }
        }}
        isLoading={deleteMutation.isPending}
      />
    </section>
  );
};
