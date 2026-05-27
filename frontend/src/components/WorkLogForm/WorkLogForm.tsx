import { useState, type FormEvent } from 'react';
import { WORK_UNITS } from '../../types';
import type { CreateWorkLogPayload, WorkLog, WorkType } from '../../types';
import styles from '../forms/forms.module.css';

type WorkLogFormProps = {
  workTypes: WorkType[];
  initialValues?: WorkLog;
  submitLabel: string;
  onSubmit: (payload: CreateWorkLogPayload) => Promise<void>;
  onCancel: () => void;
};

const getToday = () => new Date().toISOString().slice(0, 10);

export const WorkLogForm = ({
  workTypes,
  initialValues,
  submitLabel,
  onSubmit,
  onCancel,
}: WorkLogFormProps) => {
  const [workDate, setWorkDate] = useState(initialValues?.workDate ?? getToday());
  const [workTypeId, setWorkTypeId] = useState(initialValues?.workTypeId ?? '');
  const [volume, setVolume] = useState(initialValues?.volume ?? '');
  const [unit, setUnit] = useState(initialValues?.unit ?? WORK_UNITS[0]);
  const [executorName, setExecutorName] = useState(initialValues?.executorName ?? '');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = (): boolean => {
    const errors: Record<string, string> = {};
    const parsedVolume = Number(volume);

    if (!workDate) {
      errors.workDate = 'Укажите дату';
    }

    if (!workTypeId) {
      errors.workTypeId = 'Выберите вид работ';
    }

    if (!volume || Number.isNaN(parsedVolume) || parsedVolume <= 0) {
      errors.volume = 'Объём должен быть больше 0';
    }

    if (!executorName.trim() || executorName.trim().length < 2) {
      errors.executorName = 'ФИО исполнителя — минимум 2 символа';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    if (!validate()) {
      return;
    }

    setIsSubmitting(true);

    try {
      await onSubmit({
        workDate,
        workTypeId,
        volume: Number(volume),
        unit,
        executorName: executorName.trim(),
      });
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : 'Не удалось сохранить запись',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      {formError && <p className={styles.formError}>{formError}</p>}

      <div className={styles.field}>
        <label htmlFor="workDate">Дата выполнения</label>
        <input
          id="workDate"
          type="date"
          value={workDate}
          max={getToday()}
          onChange={(event) => setWorkDate(event.target.value)}
        />
        {fieldErrors.workDate && <p className={styles.error}>{fieldErrors.workDate}</p>}
      </div>

      <div className={styles.field}>
        <label htmlFor="workTypeId">Вид работ</label>
        <select
          id="workTypeId"
          value={workTypeId}
          onChange={(event) => setWorkTypeId(event.target.value)}
        >
          <option value="">Выберите вид работ</option>
          {workTypes.map((workType) => (
            <option key={workType.id} value={workType.id}>
              {workType.name}
            </option>
          ))}
        </select>
        {fieldErrors.workTypeId && (
          <p className={styles.error}>{fieldErrors.workTypeId}</p>
        )}
      </div>

      <div className={styles.volumeRow}>
        <div className={styles.field}>
          <label htmlFor="volume">Объём</label>
          <input
            id="volume"
            type="number"
            min="0.01"
            step="0.01"
            value={volume}
            onChange={(event) => setVolume(event.target.value)}
          />
          {fieldErrors.volume && <p className={styles.error}>{fieldErrors.volume}</p>}
        </div>

        <div className={styles.field}>
          <label htmlFor="unit">Единица</label>
          <select
            id="unit"
            value={unit}
            onChange={(event) => setUnit(event.target.value as typeof unit)}
          >
            {WORK_UNITS.map((workUnit) => (
              <option key={workUnit} value={workUnit}>
                {workUnit}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className={styles.field}>
        <label htmlFor="executorName">ФИО исполнителя</label>
        <input
          id="executorName"
          type="text"
          value={executorName}
          onChange={(event) => setExecutorName(event.target.value)}
          placeholder="Иванов И.И."
        />
        {fieldErrors.executorName && (
          <p className={styles.error}>{fieldErrors.executorName}</p>
        )}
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
