import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import Modal from '../../components/ui/Modal';
import { UserProfile, UserCreate, UserUpdate } from '../../types';
import { useUserStore } from '../../store/userStore';
import { usePermissionStore } from '../../store/permissionStore';
import { useNotificationStore } from '../../store/notificationStore';

interface UserFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile | null;
}

const schema = yup.object().shape({
  full_name: yup.string().required('Name is required'),
  email: yup.string().email('Invalid email format').when('$isCreating', {
    is: true,
    then: (s) => s.required('Email is required'),
    otherwise: (s) => s.optional(),
  }),
  role_id: yup.string().required('Role is required'),
  status: yup.string().oneOf(['active', 'inactive']).required(),
  password: yup.string().when('$isCreating', {
    is: true,
    then: (s) => s.required('Password is required').min(8, 'Password must be at least 8 characters'),
    otherwise: (s) => s.optional().min(8, 'Password must be at least 8 characters if provided'),
  }),
});

const UserFormModal: React.FC<UserFormModalProps> = ({ isOpen, onClose, user }) => {
  const { createUser, updateUser } = useUserStore();
  const { roles, fetchRoles } = usePermissionStore();
  const addNotification = useNotificationStore(state => state.addNotification);
  const isCreating = !user;

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: yupResolver(schema),
    context: { isCreating },
  });

  useEffect(() => {
    if (roles.length === 0) {
      fetchRoles();
    }
  }, [roles, fetchRoles]);

  useEffect(() => {
    if (isOpen) {
      if (user) {
        reset({
          full_name: user.full_name,
          email: user.email,
          role_id: user.role.id,
          status: user.status,
          password: '',
        });
      } else {
        reset({
          full_name: '',
          email: '',
          role_id: '',
          status: 'active',
          password: '',
        });
      }
    }
  }, [user, reset, isOpen]);

  const onSubmit = async (data: any) => {
    try {
      if (isCreating) {
        const payload: UserCreate = data;
        const { error } = await createUser(payload);
        if (error) throw error;
        addNotification({ type: 'success', message: 'User created successfully!' });
      } else if (user) {
        const payload: UserUpdate = {
            full_name: data.full_name,
            role_id: data.role_id,
            status: data.status,
        };
        const { error } = await updateUser(user.id, payload);
        if (error) throw error;
        addNotification({ type: 'success', message: 'User updated successfully!' });
      }
      onClose();
    } catch (e: any) {
        addNotification({ type: 'error', message: e.message || 'An error occurred.' });
    }
  };

  const Input = ({ label, name, error, ...props }: any) => (
    <div>
      <label htmlFor={name} className="block text-sm font-medium leading-6 text-foreground">{label}</label>
      <div className="mt-2">
        <input
          id={name}
          {...register(name)}
          {...props}
          className="block w-full rounded-md border-0 bg-white/5 py-1.5 text-white shadow-sm ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-inset focus:ring-primary sm:text-sm sm:leading-6"
        />
      </div>
      {error && <p className="mt-2 text-sm text-red-500">{error.message}</p>}
    </div>
  );

  const Select = ({ label, name, error, children, ...props }: any) => (
    <div>
        <label htmlFor={name} className="block text-sm font-medium leading-6 text-foreground">{label}</label>
        <div className="mt-2">
            <select
                id={name}
                {...register(name)}
                {...props}
                className="block w-full rounded-md border-0 bg-white/5 py-2 pl-3 pr-10 text-white shadow-sm ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-inset focus:ring-primary sm:text-sm sm:leading-6"
            >
                {children}
            </select>
        </div>
        {error && <p className="mt-2 text-sm text-red-500">{error.message}</p>}
    </div>
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isCreating ? 'Create New User' : 'Edit User'}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="p-6 space-y-4">
          <Input label="Full Name" name="full_name" error={errors.full_name} />
          <Input label="Email Address" name="email" type="email" error={errors.email} disabled={!isCreating} />
          {isCreating && <Input label="Password" name="password" type="password" error={errors.password} />}
          <Select label="Role" name="role_id" error={errors.role_id}>
            <option value="">Select a role</option>
            {roles.sort((a,b) => b.level - a.level).map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
          </Select>
           <Select label="Status" name="status" error={errors.status}>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </Select>
        </div>
        <div className="bg-secondary/50 px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6">
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex w-full justify-center rounded-md bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/80 sm:ml-3 sm:w-auto disabled:opacity-50"
          >
            {isSubmitting ? 'Saving...' : 'Save'}
          </button>
          <button
            type="button"
            className="mt-3 inline-flex w-full justify-center rounded-md bg-secondary px-3 py-2 text-sm font-semibold text-foreground shadow-sm ring-1 ring-inset ring-border hover:bg-muted sm:mt-0 sm:w-auto"
            onClick={onClose}
          >
            Cancel
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default UserFormModal;
