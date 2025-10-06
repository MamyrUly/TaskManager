import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const DEFAULT_LIMIT = 10;

export interface Project {
  id: string;
  name: string;
  description: string;
  createdAt: string;
}

export interface TaskFile {
  id: string;
  filename: string;
  originalName: string;
  uploadedAt: string;
}

export interface TaskComment {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description: string;
  status: string;
  dueDate: string | null;
  assigneeId: string | null;
  createdAt: string;
  updatedAt?: string;
  comments: TaskComment[];
  files: TaskFile[];
}

export interface User {
  id: string;
  username: string;
  createdAt?: string;
  assignedTasks?: Task[];
}

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: 'https://master.dev.solvatech.kz/lab-api/',
    prepareHeaders: (headers) => {
      const token = localStorage.getItem('token');

      if (token) {
        try {
          const parsed = JSON.parse(token);

          headers.set('Authorization', `Bearer ${parsed}`);
        } catch {
          headers.set('Authorization', `Bearer ${token}`);
        }
      }

      return headers;
    },
  }),
  tagTypes: ['Projects', 'Tasks', 'Users'],
  endpoints: (builder) => ({
    getProjects: builder.query<
      { projects: Project[]; total: number },
      { page?: number; limit?: number; sort?: string }
    >({
      query: ({ page = 1, limit = DEFAULT_LIMIT, sort = 'name' }) => {
        const params = new URLSearchParams({
          page: String(page),
          limit: String(limit),
          sort,
        });

        return `projects?${params.toString()}`;
      },
      providesTags: (result) =>
        result
          ? [
              ...(result.projects ?? []).map((p) => ({
                type: 'Projects' as const,
                id: p.id,
              })),
              { type: 'Projects', id: 'LIST' },
            ]
          : [{ type: 'Projects', id: 'LIST' }],
    }),

    createProject: builder.mutation<Project, { name: string; description?: string }>({
      query: (body) => ({
        url: 'projects',
        method: 'POST',
        body,
      }),
      invalidatesTags: [{ type: 'Projects', id: 'LIST' }],
    }),

    getProjectById: builder.query<Project, string>({
      query: (id) => `projects/${id}`,
      providesTags: (result, error, id) => [{ type: 'Projects', id }],
    }),

    getTasksByProject: builder.query<{ tasks: Task[] }, string>({
      query: (projectId) => `projects/${projectId}/tasks`,
      providesTags: (result, error, projectId) =>
        result
          ? [
              ...(result.tasks ?? []).map((t) => ({
                type: 'Tasks' as const,
                id: t.id,
              })),
              { type: 'Tasks', id: `PROJECT-${projectId}` },
            ]
          : [{ type: 'Tasks', id: `PROJECT-${projectId}` }],
    }),

    createTask: builder.mutation<Task, { projectId: string; title: string; status: string }>({
      query: (body) => ({
        url: `projects/${body.projectId}/tasks`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (result, error, { projectId }) => [
        { type: 'Tasks', id: `PROJECT-${projectId}` },
      ],
    }),

    updateTaskStatus: builder.mutation<Task, { id: string; status: string; projectId: string }>({
      query: ({ id, status }) => ({
        url: `tasks/${id}`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: (result, error, { projectId }) => [
        { type: 'Tasks', id: `PROJECT-${projectId}` },
      ],
      async onQueryStarted({ id, status, projectId }, { dispatch, queryFulfilled }) {
        const patchResult = dispatch(
          api.util.updateQueryData('getTasksByProject', projectId, (draft) => {
            const task = draft.tasks.find((t) => t.id === id);

            if (task) {
              task.status = status;
            }
          })
        );

        try {
          await queryFulfilled;
        } catch {
          patchResult.undo();
        }
      },
    }),

    getTaskById: builder.query<Task, string>({
      query: (id) => `tasks/${id}`,
      providesTags: (result, error, id) => [{ type: 'Tasks', id }],
    }),

    updateTask: builder.mutation<Task, { id: string; data: Partial<Task> }>({
      query: ({ id, data }) => ({
        url: `tasks/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Tasks', id }],
    }),

    uploadTaskFile: builder.mutation<TaskFile, { id: string; file: File }>({
      query: ({ id, file }) => {
        const formData = new FormData();

        formData.append('file', file);

        return {
          url: `tasks/${id}/files`,
          method: 'POST',
          body: formData,
        };
      },
      invalidatesTags: (result, error, { id }) => [{ type: 'Tasks', id }],
    }),

    addTaskComment: builder.mutation<TaskComment, { id: string; text: string }>({
      query: ({ id, text }) => ({
        url: `tasks/${id}/comments`,
        method: 'POST',
        body: { text },
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Tasks', id }],
    }),

    getUserById: builder.query<User, string>({
      query: (id) => `users/${id}`,
      providesTags: (result, error, id) => [{ type: 'Users', id }],
    }),

    changePassword: builder.mutation<
      { message: string },
      { id: string; oldPassword: string; newPassword: string }
    >({
      query: ({ id, oldPassword, newPassword }) => ({
        url: `users/${id}/password`,
        method: 'PATCH',
        body: { oldPassword, newPassword },
      }),
    }),

    getUsers: builder.query<{ users: User[] }, void>({
      query: () => 'users',
      providesTags: (result) =>
        result
          ? [
              ...(result.users ?? []).map((u) => ({
                type: 'Users' as const,
                id: u.id,
              })),
              { type: 'Users', id: 'LIST' },
            ]
          : [{ type: 'Users', id: 'LIST' }],
    }),
  }),
});

export const {
  useGetProjectsQuery,
  useCreateProjectMutation,
  useGetProjectByIdQuery,
  useGetTasksByProjectQuery,
  useCreateTaskMutation,
  useUpdateTaskStatusMutation,
  useGetTaskByIdQuery,
  useUpdateTaskMutation,
  useUploadTaskFileMutation,
  useAddTaskCommentMutation,
  useGetUserByIdQuery,
  useChangePasswordMutation,
  useGetUsersQuery,
} = api;
