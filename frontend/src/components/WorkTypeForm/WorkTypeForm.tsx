import { useState, type FormEvent } from 'react';
import type { CreateWorkTypePayload, WorkType } from '../../types';
import styles from '../forms/forms.module.css';

type WorkTypeFormProps = {
  initialValues?: WorkType;
  submitLabel: string;
  onSubmit: (payload: CreateWorkTypePayload) => Promise<void>;
  onCancel: () => void;
};

export const WorkTypeForm = ({
  initialValues,
  submitLabel,
  onSubmit,
  onCancel,
}: WorkTypeFormProps) => {
  const [name, setName] = useState(initialValues?.name ?? '');
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    if (!name.trim() || name.trim().length < 2) {
      setFieldError('Название — минимум 2 символа');
      return;
    }

    setFieldError(null);
    setIsSubmitting(true);

    try {
      await onSubmit({ name: name.trim() });
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : 'Не удалось сохранить вид работ',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      {formError && <p className={styles.formError}>{formError}</p>}

      <div className={styles.field}>
        <label htmlFor="workTypeName">Название вида работ</label>
        <input
          id="workTypeName"
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Кладка перегородок"
        />
        {fieldError && <p className={styles.error}>{fieldError}</p>}
      </div>

      <div className={styles.actions}>
        <button type="button" className={styles.secondaryButton} onClick={onCancel}>
          Отмена
        </button>
        <button type="submit" className={styles.primaryButton} disabled={isSubmitting}>
          {isSubmitting ? 'Сохранение…' : submitLabel}
        </button>
      </div>
    </form>
  );
};
