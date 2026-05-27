import { Modal } from '../Modal/Modal';
import styles from './ConfirmDialog.module.css';

type ConfirmDialogProps = {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  isLoading?: boolean;
};

export const ConfirmDialog = ({
  isOpen,
  title,
  message,
  confirmLabel = 'Удалить',
  onConfirm,
  onCancel,
  isLoading = false,
}: ConfirmDialogProps) => (
  <Modal title={title} isOpen={isOpen} onClose={onCancel}>
    <p className={styles.message}>{message}</p>
    <div className={styles.actions}>
      <button type="button" className={styles.secondaryButton} onClick={onCancel}>
        Отмена
      </button>
      <button
        type="button"
        className={styles.dangerButton}
        onClick={onConfirm}
        disabled={isLoading}
      >
        {isLoading ? 'Удаление…' : confirmLabel}
      </button>
    </div>
  </Modal>
);
