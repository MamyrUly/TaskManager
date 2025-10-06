import { Login } from 'components/layout/Login';
import { MainPage } from 'components/layout/MainPage';
import { ProfilePage } from 'components/layout/ProfilePage';
import { ProjectPage } from 'components/layout/ProjectPage';
import TaskPage from 'components/layout/TaskPage';
import { type FC } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';

const App: FC = () => (
  <main className="main-container">
    <BrowserRouter>
      <Routes>
        <Route element={<MainPage />} path="/" />
        <Route element={<Login />} path="/login" />
        <Route element={<ProjectPage />} path="/project/:id" />
        <Route element={<TaskPage />} path="/project/:id/task/:taskId" />
        <Route element={<ProfilePage />} path="/profile" />
      </Routes>
    </BrowserRouter>
  </main>
);

export default App;
