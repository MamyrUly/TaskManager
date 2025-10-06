import { yupResolver } from '@hookform/resolvers/yup';
import { type FC } from 'react';
import { type Resolver, useForm } from 'react-hook-form';
import { useCreateProjectMutation } from 'store/apiSlice';
import * as yup from 'yup';

interface CreateProjectProps {
  isOpen: boolean;
  onClose: () => void;
}

export type CreateProjectDto = {
  name: string;
  description?: string;
};

const schema = yup.object({
  name: yup.string().required('Название обязательно'),
  description: yup.string().optional(),
});

type CreateProjectResolver = Resolver<CreateProjectDto>;

export const CreateProject: FC<CreateProjectProps> = ({ isOpen, onClose }) => {
  const [createProject, { isLoading, isError }] = useCreateProjectMutation();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateProjectDto>({
    resolver: yupResolver(schema) as CreateProjectResolver,
    defaultValues: { name: '', description: '' },
  });

  const onSubmit = async (data: CreateProjectDto) => {
    try {
      await createProject(data).unwrap();
      reset();
      onClose();
    } catch (e) {
      console.error('Ошибка создания проекта', e);
    }
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div className="modal">
      <form className="modal-form" noValidate onSubmit={handleSubmit(onSubmit)}>
        <h2>Создать проект</h2>

        <div className="form-group">
          <input placeholder="Название проекта" {...register('name')} />
          {errors.name && <p className="error">{errors.name.message}</p>}
        </div>

        <div className="form-group">
          <textarea placeholder="Описание" {...register('description')} />
          {errors.description && <p className="error">{errors.description.message}</p>}
        </div>

        <div className="form-actions">
          <button disabled={isLoading} type="submit">
            {isLoading ? 'Создаём...' : 'Создать'}
          </button>
          <button
            onClick={(e) => {
              e.preventDefault();
              onClose();
            }}
            type="button"
          >
            Отмена
          </button>
        </div>

        {isError && <p className="error">Ошибка при создании</p>}
      </form>
    </div>
  );
};
