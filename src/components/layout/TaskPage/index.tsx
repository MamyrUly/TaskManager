import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  type TaskComment,
  type TaskFile,
  useAddTaskCommentMutation,
  useGetTaskByIdQuery,
  useUpdateTaskMutation,
  useUploadTaskFileMutation,
} from 'store/apiSlice';

type Params = { taskId: string };

const TaskPage = () => {
  const { taskId } = useParams<Params>();

  const { data: task, isLoading, isError } = useGetTaskByIdQuery(taskId || '');
  const [updateTask] = useUpdateTaskMutation();
  const [uploadFile] = useUploadTaskFileMutation();
  const [addComment] = useAddTaskCommentMutation();

  const [comment, setComment] = useState('');

  if (!taskId) {
    return <h1>Неверный идентификатор задачи</h1>;
  }

  if (isLoading) {
    return <p>Загрузка...</p>;
  }
  if (isError || !task) {
    return <p>Ошибка загрузки задачи</p>;
  }

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      if (!e.target.files?.length) {
        return;
      }
      await uploadFile({ id: task.id, file: e.target.files[0] }).unwrap();
    } catch (error) {
      console.log(error, 'ошибка');
    }
  };

  const handleAddComment = async () => {
    if (!comment.trim()) {
      return;
    }
    await addComment({ id: task.id, text: comment }).unwrap();
    setComment('');
  };

  return (
    <div className="task-page">
      <header className="task-header">
        <Link to={`/project/${task.projectId}`}>← Назад</Link>
        <h1>{task.title}</h1>
        <div className="task-actions">
          <select
            onChange={(e) => updateTask({ id: task.id, data: { status: e.target.value } }).unwrap()}
            value={task.status}
          >
            <option value="To Do">To Do</option>
            <option value="In Progress">In Progress</option>
            <option value="Done">Done</option>
          </select>
          <button onClick={(e) => e.preventDefault()} type="button">
            Удалить
          </button>
        </div>
      </header>

      <section>
        <h3>📝 Описание</h3>
        <p>{task.description || 'Нет описания'}</p>
      </section>

      <section>
        <p>
          🏷 Исполнитель:
          {task.assigneeId || 'Не назначен'}
        </p>
        <p>
          📅 Дедлайн:
          {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '—'}
        </p>
      </section>

      <section>
        <h3>📎 Файлы</h3>
        <input onChange={handleUpload} type="file" />
        <ul>
          {task.files?.map((f: TaskFile) => (
            <li key={f.id}>
              <div>{f.filename}</div>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h3>💬 Комментарии</h3>
        <ul>
          {task.comments?.map((c: TaskComment) => (
            <li key={c.id}>
              <img alt={c.id} loading="lazy" src="" width={30} />
              <strong>{c.author}</strong>:{c.text}{' '}
              <small>{new Date(c.createdAt).toLocaleString()}</small>
            </li>
          ))}
        </ul>
        <div>
          <input
            onChange={(e) => setComment(e.target.value)}
            placeholder="Написать комментарий..."
            type="text"
            value={comment}
          />
          <button onClick={handleAddComment}>Отправить</button>
        </div>
      </section>
    </div>
  );
};

export default TaskPage;
