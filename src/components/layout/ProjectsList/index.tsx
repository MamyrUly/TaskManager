import { type FC, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGetProjectsQuery } from 'store/apiSlice';

type ProjectsListProps = { search: string };

type Project = {
  id: string;
  name: string;
  description: string;
  createdAt: string;
};

export const ProjectsList: FC<ProjectsListProps> = ({ search }) => {
  const [page, setPage] = useState(1);
  const limit = 6;
  const [sort, setSort] = useState<'name' | 'createdAt'>('name');
  const navigate = useNavigate();

  const { data, isLoading, isError } = useGetProjectsQuery({
    page,
    limit,
    sort,
  });

  if (isLoading) {
    return <p>`Загрузка... ${search}`</p>;
  }
  if (isError) {
    return <p>Ошибка загрузки проектов</p>;
  }

  const sorting = (project: Project[], type: 'name' | 'createdAt') => {
    if (type === 'name') {
      return [...project].sort((a, b) => a.name.localeCompare(b.name));
    }

    return [...project].sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
  };

  const filtered = (data?.projects ?? []).filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );
  const sortedProjects = filtered.length ? sorting(filtered, sort) : [];

  const total = data?.total || 0;
  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <section>
      <div className="projects-controls">
        <select onChange={(e) => setSort(e.target.value as 'name' | 'createdAt')} value={sort}>
          <option value="name">По имени</option>
          <option value="createdAt">По дате создания</option>
        </select>
      </div>

      <div className="projects-grid">
        {sortedProjects.length === 0 ? (
          <p>Нет проектов</p>
        ) : (
          sortedProjects.map((p) => (
            <button
              key={p.id}
              className="project-card"
              onClick={() => navigate(`/project/${p.id}`)}
            >
              <h3>{p.name}</h3>
              <p>{p.description}</p>
            </button>
          ))
        )}
      </div>

      <div className="pagination">
        <button disabled={page === 1} onClick={() => setPage((s) => s - 1)}>
          ◀
        </button>
        <span>
          Стр. {page} из {totalPages}
        </span>
        <button disabled={page >= totalPages} onClick={() => setPage((s) => s + 1)}>
          ▶
        </button>
      </div>
    </section>
  );
};
