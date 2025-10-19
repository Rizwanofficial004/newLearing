import React, { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useNotificationStore } from '../store/notificationStore';
import { useNavigate } from 'react-router-dom';

const SignUpPage = () => {
  const { signUpSuperUser } = useAuthStore();
  const addNotification = useNotificationStore((state) => state.addNotification);
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
        addNotification({ type: 'error', message: 'Password must be at least 8 characters.' });
        return;
    }
    setLoading(true);
    const { error } = await signUpSuperUser(email, password, fullName);
    setLoading(false);
    if (error) {
      addNotification({ type: 'error', message: error.message || 'Failed to create account.' });
    } else {
      addNotification({ type: 'success', message: 'Super user account created!' });
      setIsSuccess(true);
    }
  };

  if (isSuccess) {
    return (
      <div className="flex min-h-screen flex-1 flex-col justify-center px-6 py-12 lg:px-8 bg-background">
        <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
            <ShieldCheck className="mx-auto h-12 w-auto text-green-500" />
            <h2 className="mt-6 text-center text-2xl font-bold leading-9 tracking-tight text-foreground">
                System Initialized
            </h2>
            <p className="mt-4 text-muted-foreground">
                The Super User account has been created successfully.
            </p>
            <p className="mt-2 text-muted-foreground">
                Please refresh this page to access the login screen.
            </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-1 flex-col justify-center px-6 py-12 lg:px-8 bg-background">
      <div className="sm:mx-auto sm:w-full sm:max-w-sm">
        <ShieldCheck className="mx-auto h-12 w-auto text-primary" />
        <h2 className="mt-6 text-center text-2xl font-bold leading-9 tracking-tight text-foreground">
          Create Super User Account
        </h2>
        <p className="mt-2 text-center text-sm text-muted-foreground">
            This will be the root administrator account for the system.
        </p>
      </div>

      <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-sm">
        <form className="space-y-6" onSubmit={handleSignUp}>
          <Input id="full_name" name="full_name" type="text" label="Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
          <Input id="email" name="email" type="email" label="Email address" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <Input id="password" name="password" type="password" label="Password (min. 8 characters)" value={password} onChange={(e) => setPassword(e.target.value)} required />

          <div>
            <button
              type="submit"
              disabled={loading}
              className="flex w-full justify-center rounded-md bg-primary px-3 py-1.5 text-sm font-semibold leading-6 text-primary-foreground shadow-sm hover:bg-primary/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50"
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const Input = ({ label, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) => (
    <div>
      <label htmlFor={props.id} className="block text-sm font-medium leading-6 text-foreground">
        {label}
      </label>
      <div className="mt-2">
        <input
          {...props}
          className="block w-full rounded-md border-0 bg-white/5 py-1.5 text-white shadow-sm ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-inset focus:ring-primary sm:text-sm sm:leading-6"
        />
      </div>
    </div>
);

export default SignUpPage;
