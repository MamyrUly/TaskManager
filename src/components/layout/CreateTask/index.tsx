import { COLUMNS } from 'components/layout/ProjectPage';
import { type FC, useState } from 'react';

export const CreateTaskModal: FC<{
  onClose: () => void;
  onCreate: (title: string, status: string) => void;
  isLoading?: boolean;
}> = ({ onClose, onCreate, isLoading }) => {
  const [title, setTitle] = useState('');
  const [status, setStatus] = useState<string>('To Do');
  const [localError, setLocalError] = useState<string | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (!title.trim()) {
      setLocalError('Название задачи обязательно');

      return;
    }

    onCreate(title.trim(), status);
    setTitle('');
  };

  return (
    <div className="create-task-container">
      <div className="modalStyle">
        <h2>Создать задачу</h2>
        <form onSubmit={submit}>
          <div className="input-div">
            <input
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Название задачи"
              value={title}
            />
          </div>

          <div className="input-select">
            <select onChange={(e) => setStatus(e.target.value)} value={status}>
              {COLUMNS.map((col) => (
                <option key={col} value={col}>
                  {col}
                </option>
              ))}
            </select>
          </div>

          {localError && <p className="error">{localError}</p>}

          <div className="task-create-buttons">
            <button onClick={onClose} type="button">
              Отмена
            </button>
            <button disabled={isLoading} type="submit">
              {isLoading ? 'Создаём...' : 'Создать'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
