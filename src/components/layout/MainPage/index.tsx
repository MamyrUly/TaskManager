import { CreateProject } from 'components/layout/CreateProject';
import { ProjectsList } from 'components/layout/ProjectsList';
import { type FC, useState } from 'react';
import { useNavigate } from 'react-router-dom';

export const MainPage: FC = () => {
  const [isCreateOpen, setCreateOpen] = useState(false);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  return (
    <div className="main-layout">
      <header className="header">
        <div className="logo">Project Manager</div>

        <input
          className="search"
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
          placeholder="Поиск проектов..."
          value={search}
        />

        <button className="profile" onClick={() => navigate('/profile')}>
          👤 Профиль
        </button>
      </header>

      <main>
        <div className="controls">
          <button onClick={() => setCreateOpen(true)}>+ Создать проект</button>
        </div>

        <ProjectsList search={search} />

        <CreateProject isOpen={isCreateOpen} onClose={() => setCreateOpen(false)} />
      </main>
    </div>
  );
};
