import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import {
  createWorkType,
  deleteWorkType,
  fetchWorkTypes,
  updateWorkType,
} from '../../api/workTypes';
import { ConfirmDialog } from '../../components/ConfirmDialog/ConfirmDialog';
import { Modal } from '../../components/Modal/Modal';
import { WorkTypeForm } from '../../components/WorkTypeForm/WorkTypeForm';
import type { WorkType } from '../../types';
import styles from '../pages.module.css';

export const WorkTypesPage = () => {
  const queryClient = useQueryClient();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingType, setEditingType] = useState<WorkType | null>(null);
  const [deletingType, setDeletingType] = useState<WorkType | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const workTypesQuery = useQuery({
    queryKey: ['work-types'],
    queryFn: fetchWorkTypes,
  });

  const invalidateTypes = () =>
    queryClient.invalidateQueries({ queryKey: ['work-types'] });

  const createMutation = useMutation({
    mutationFn: createWorkType,
    onSuccess: async () => {
      await invalidateTypes();
      setIsCreateOpen(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: { name: string } }) =>
      updateWorkType(id, payload),
    onSuccess: async () => {
      await invalidateTypes();
      setEditingType(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteWorkType,
    onSuccess: async () => {
      await invalidateTypes();
      setDeletingType(null);
      setDeleteError(null);
    },
    onError: (error) => {
      setDeleteError(
        error instanceof Error ? error.message : 'Не удалось удалить вид работ',
      );
    },
  });

  return (
    <section className={styles.panel}>
      <div className={styles.panelHeader}>
        <h2>Справочник видов работ</h2>
        <button
          type="button"
          className={styles.primaryButton}
          onClick={() => setIsCreateOpen(true)}
        >
          Добавить вид работ
        </button>
      </div>

      <div className={styles.tableWrapper}>
        {workTypesQuery.isLoading && (
          <p className={styles.loadingState}>Загрузка справочника…</p>
        )}

        {workTypesQuery.isError && (
          <p className={styles.errorState}>
            {workTypesQuery.error instanceof Error
              ? workTypesQuery.error.message
              : 'Не удалось загрузить справочник'}
          </p>
        )}

        {workTypesQuery.isSuccess && workTypesQuery.data.length === 0 && (
          <p className={styles.emptyState}>Справочник пуст</p>
        )}

        {workTypesQuery.isSuccess && workTypesQuery.data.length > 0 && (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Название</th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              {workTypesQuery.data.map((workType) => (
                <tr key={workType.id}>
                  <td>{workType.name}</td>
                  <td>
                    <div className={styles.actionsCell}>
                      <button
                        type="button"
                        className={styles.iconButton}
                        onClick={() => setEditingType(workType)}
                      >
                        Изменить
                      </button>
                      <button
                        type="button"
                        className={`${styles.iconButton} ${styles.iconButtonDanger}`}
                        onClick={() => {
                          setDeleteError(null);
                          setDeletingType(workType);
                        }}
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
        title="Новый вид работ"
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
      >
        <WorkTypeForm
          submitLabel="Создать"
          onCancel={() => setIsCreateOpen(false)}
          onSubmit={async (payload) => {
            await createMutation.mutateAsync(payload);
          }}
        />
      </Modal>

      <Modal
        title="Редактирование вида работ"
        isOpen={Boolean(editingType)}
        onClose={() => setEditingType(null)}
      >
        {editingType && (
          <WorkTypeForm
            initialValues={editingType}
            submitLabel="Сохранить"
            onCancel={() => setEditingType(null)}
            onSubmit={async (payload) => {
              await updateMutation.mutateAsync({
                id: editingType.id,
                payload,
              });
            }}
          />
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingType)}
        title="Удалить вид работ?"
        message={
          deleteError ??
          `Вид работ «${deletingType?.name ?? ''}» будет удалён, если не используется в журнале.`
        }
        onCancel={() => {
          setDeletingType(null);
          setDeleteError(null);
        }}
        onConfirm={() => {
          if (deletingType) {
            deleteMutation.mutate(deletingType.id);
          }
        }}
        isLoading={deleteMutation.isPending}
      />
    </section>
  );
};
