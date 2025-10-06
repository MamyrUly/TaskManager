import { CreateTaskModal } from 'components/layout/CreateTask';
import { type FC, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  type Task,
  useCreateTaskMutation,
  useGetProjectByIdQuery,
  useGetTasksByProjectQuery,
  useUpdateTaskStatusMutation,
} from 'store/apiSlice';

type Params = { id: string };

export const COLUMNS = ['To Do', 'In Progress', 'Done'] as const;

export const ProjectPage: FC = () => {
  const { id } = useParams<Params>();
  const navigate = useNavigate();

  const projectId = id || '';
  const skip = !id;

  const {
    data: project,
    isLoading: isProjectLoading,
    isError: isProjectError,
  } = useGetProjectByIdQuery(projectId, { skip });

  const {
    data: tasksData,
    isLoading: isTasksLoading,
    isError: isTasksError,
    refetch: refetchTasks,
  } = useGetTasksByProjectQuery(projectId, { skip });

  const [createTask, { isLoading: isCreating }] = useCreateTaskMutation();
  const [updateTaskStatus] = useUpdateTaskStatusMutation();

  const [isCreateOpen, setCreateOpen] = useState(false);
  const [dragOverColumn, setDragOverColumn] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (skip) {
    return <h1>напревильный id</h1>;
  }

  if (isProjectLoading || isTasksLoading) {
    return <p>Загрузка...</p>;
  }
  if (isProjectError) {
    return <p>Ошибка загрузки проекта</p>;
  }
  if (!project) {
    return <p>Проект не найден</p>;
  }

  const tasks: Task[] = tasksData && Array.isArray(tasksData) ? tasksData : [];

  const onDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData('taskId', String(taskId));
    e.dataTransfer.effectAllowed = 'move';
  };

  const onDragOver = (e: React.DragEvent, col: string) => {
    e.preventDefault();
    setDragOverColumn(col);
  };

  const onDragLeave = () => {
    setDragOverColumn(null);
  };

  const onDrop = async (e: React.DragEvent, newStatus: string) => {
    e.preventDefault();
    setDragOverColumn(null);

    const taskId = e.dataTransfer.getData('taskId');

    if (!taskId) {
      return;
    }

    const task = tasks.find((t) => t.id === taskId);

    if (!task) {
      return;
    }

    if (task.status === newStatus) {
      return;
    }

    try {
      await updateTaskStatus({ id: taskId, status: newStatus, projectId }).unwrap();
      // await refetchTasks();
    } catch (err) {
      console.error('Ошибка обновления статуса задачи', err);
      setError('Не удалось обновить статус задачи');
    }
  };

  if (isTasksError) {
    return <p>Ошибка загрузки задач</p>;
  }

  const handleCreateTask = async (title: string, status: string) => {
    setError(null);
    try {
      await createTask({ projectId, title, status }).unwrap();
      setCreateOpen(false);
      refetchTasks();
    } catch (err) {
      console.error('Ошибка создания задачи', err);
      setError('Не удалось создать задачу');
    }
  };

  return (
    <div className="project-container">
      <header className="project-header">
        <Link to="/">← Назад</Link>
        <div>
          <h1>{project.name}</h1>
          <p>{project.description}</p>
        </div>
        <div>
          <button onClick={() => setCreateOpen(true)}>+ Добавить задачу</button>
        </div>
      </header>

      {error && <p className="error">{error}</p>}
      <button onClick={() => refetchTasks()}>🔄 Обновить задачи</button>

      <div className="board">
        {COLUMNS.map((col) => (
          <div
            key={col}
            className={`column ${dragOverColumn === col ? 'drag-over' : ''}`}
            onDragLeave={onDragLeave}
            onDragOver={(e) => onDragOver(e, col)}
            onDrop={(e) => onDrop(e, col)}
            style={{
              flex: 1,
              minHeight: 200,
              padding: 12,
              border: '1px solid #ddd',
              borderRadius: 8,
              background: dragOverColumn === col ? '#f0f8ff' : '#fff',
            }}
          >
            <h3>{col}</h3>
            <div className="columns-div">
              {tasks
                .filter((t) => t.status === col)
                .map((t) => (
                  <button
                    key={t.id}
                    className="task-card"
                    draggable
                    onClick={() => navigate(`/project/${projectId}/task/${t.id}`)}
                    onDragStart={(e) => onDragStart(e, t.id)}
                    style={{
                      padding: 10,
                      border: '1px solid #ccc',
                      borderRadius: 6,
                      background: '#fafafa',
                      cursor: 'grab',
                    }}
                  >
                    <strong>{t.title}</strong>
                  </button>
                ))}
            </div>
          </div>
        ))}
      </div>

      {isCreateOpen && (
        <CreateTaskModal
          isLoading={isCreating}
          onClose={() => setCreateOpen(false)}
          onCreate={handleCreateTask}
        />
      )}
    </div>
  );
};
