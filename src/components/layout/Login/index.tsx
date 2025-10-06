import { yupResolver } from '@hookform/resolvers/yup';
import { useLocalStorage } from '@uidotdev/usehooks';
import PmIcon from 'assets/icons/projectManagerIcon.svg?react';
import axios from 'axios';
import { type FC, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import * as yup from 'yup';

const validation = yup.object({
  username: yup.string().required('Email обязателен'),
  password: yup.string().required('Пароль обязателен'),
});

type FormType = yup.InferType<typeof validation>;

export const Login: FC = () => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormType>({
    resolver: yupResolver(validation),
  });

  const [, setToken] = useLocalStorage<string | null>('token', null);

  const [, setUserid] = useLocalStorage<string | null>('userid', null);

  const navigate = useNavigate();

  const [apiError, setApiError] = useState<string | null>(null);

  const [count, setCount] = useState(0);

  const inc = () => {
    setCount(count + 1);
    setCount((prev) => prev + 1);
  };

  const login = async (data: FormType) => {
    try {
      const result = await axios.post('https://master.dev.solvatech.kz/lab-api/login', data);

      setToken(result.data.token);
      setUserid(result.data.user.id);

      navigate('/');
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        setApiError(error.response?.data?.message || 'Ошибка входа');
      } else {
        setApiError('Непонятная ошибка');
      }
    }
  };

  return (
    <div className="login-container">
      <div className="login-left-part-photo">
        <PmIcon className="login-right-part-photo" />
      </div>
      <div className="login-component">
        <button onClick={inc}>{count}</button>

        <form className="login-inputs" onSubmit={handleSubmit(login)}>
          <p className="login-p">🔒 Вход</p>
          <div className="form-group">
            <label htmlFor="username">📧 Email:</label>
            <input
              id="username"
              placeholder="Введите username"
              type="text"
              {...register('username')}
            />
            {errors.username && <p className="error-inputs">{errors.username.message}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="password">🔑 Пароль:</label>
            <input
              id="password"
              placeholder="Введите пароль"
              type="password"
              {...register('password')}
            />
            {errors.password && <p className="error-inputs">{errors.password.message}</p>}
          </div>

          <button className="login-button" disabled={isSubmitting} type="submit">
            {isSubmitting ? 'Загрузка...' : 'Войти'}
          </button>
          {apiError && <p className="error-inputs">{apiError}</p>}

          <button className="forget-password-button" type="button">
            Забыли пароль ?
          </button>
        </form>
      </div>
    </div>
  );
};
