import { configureStore } from '@reduxjs/toolkit';
import { api } from 'store/apiSlice';

export const store = configureStore({
  reducer: {
    [api.reducerPath]: api.reducer,
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(api.middleware),
});

export type RootState = ReturnType<typeof store.getState>;

export type AppDispatch = typeof store.dispatch;

// сделать поиск
// сделать один компонент для загрузки один для ошибки и тд
