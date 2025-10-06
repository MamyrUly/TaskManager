import { type FC, useState } from 'react';
import { Link } from 'react-router-dom';
import { type Task, useChangePasswordMutation, useGetUserByIdQuery } from 'store/apiSlice';

export const ProfilePage: FC = () => {
  const userid = localStorage.getItem('userid');
  let uid: string;

  try {
    uid = JSON.parse(userid);
  } catch (e) {
    uid = userid;
  }

  const { data: user, isLoading, isError } = useGetUserByIdQuery(uid, { skip: !userid });
  const [changePassword, { isLoading: isPCLoading, isError: isPCError }] =
    useChangePasswordMutation();

  const [oldPassword, setOldPassword] = useState<string>('');
  const [newPassword, setNewPassword] = useState<string>('');
  const [message, setMessage] = useState<string>('');

  if (isLoading) {
    return <p>Загрузка...</p>;
  }
  if (isError || !user) {
    return <p>Ошибка загрузки профиля</p>;
  }

  const handlePasswordChange = async () => {
    try {
      const res = await changePassword({
        id: user.id,
        oldPassword,
        newPassword,
      }).unwrap();

      setMessage(res.message ? res.message : 'Ошибка при смене пароля');
      setOldPassword('');
      setNewPassword('');
    } catch (err: any) {
      if (err?.status) {
        setMessage(`Ошибка ${err.status}: ${err.data?.message || 'Не удалось сменить пароль'}`);
      } else {
        setMessage(`Ошибка при смене пароля: ${err.message || 'Неизвестная ошибка'}`);
      }
    }
  };

  return (
    <div className="profile-page">
      <Link to="/">← Назад</Link>
      <header className="profile-header">
        <img alt={user.username} className="profile-avatar" />
        <h2>{user.username}</h2>
        <button className="edit-btn" type="button">
          ✏️ Редактировать
        </button>
      </header>

      <section className="profile-info">
        <p>
          📧 Email:
          {user.username}
        </p>
      </section>

      <section className="profile-password">
        <h3>🔑 Смена пароля</h3>
        <input
          onChange={(e) => setOldPassword(e.target.value)}
          placeholder="Старый пароль"
          type="password"
          value={oldPassword}
        />
        <input
          onChange={(e) => setNewPassword(e.target.value)}
          placeholder="Новый пароль"
          type="password"
          value={newPassword}
        />
        <button onClick={handlePasswordChange}>
          {' '}
          {isPCLoading ? 'Изменение...' : 'Изменить'}{' '}
        </button>
        {isPCError || null}
        {message && <p className="message">{message}</p>}
      </section>

      <section className="profile-tasks">
        <h3>📌 Мои задачи</h3>
        <ul>
          {user.assignedTasks?.map((t: Task) => (
            <li key={t.id}>
              {t.status === 'Done' ? '✅' : '🔄'} {t.title} ( {t.projectId} )
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};
