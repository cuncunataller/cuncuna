import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Blob from '../../components/ui/Blob';
import Logo from '../../components/ui/Logo';
import { authService } from '../../services/media.service';
import { useAuthStore } from '../../store/authStore';
import { useNoIndex } from '../../hooks/useNoIndex';
import { errorMessage } from '../../lib/alerts';

const schema = z.object({
  email: z.string().trim().email('Correo electrónico inválido'),
  password: z.string().min(1, 'Ingresá la contraseña'),
});

export default function AdminLogin() {
  useNoIndex('Ingresar · Panel Cuncuna');
  const token = useAuthStore((s) => s.token);
  const setSession = useAuthStore((s) => s.setSession);
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState('');
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  if (token) return <Navigate to="/admin" replace />;

  const onSubmit = async ({ email, password }) => {
    setServerError('');
    try {
      const session = await authService.login(email, password);
      setSession(session);
      navigate(location.state?.from || '/admin', { replace: true });
    } catch (err) {
      setServerError(errorMessage(err, 'No se pudo ingresar'));
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-cuncuna-cream px-4">
      <Blob shape={1} color="yellow" className="absolute -left-20 -top-20 h-96 w-96" />
      <Blob shape={4} color="pink" className="absolute -bottom-24 -right-16 h-96 w-96" opacity={0.6} />
      <Blob shape={6} color="blue" className="absolute bottom-20 left-10 h-40 w-40" opacity={0.7} />

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="relative w-full max-w-sm rounded-[2rem] bg-white p-8 shadow-soft">
        <div className="mb-6 flex justify-center">
          <Logo height={64} />
        </div>
        <h1 className="mb-6 text-center text-xl font-bold">Panel de contenido</h1>

        <label htmlFor="email" className="admin-label">
          Correo electrónico
        </label>
        <input id="email" type="email" autoComplete="username" className="admin-input" {...register('email')} aria-invalid={!!errors.email} />
        {errors.email && <p className="mt-1 text-xs text-cuncuna-pink-dark">{errors.email.message}</p>}

        <label htmlFor="password" className="admin-label mt-4">
          Contraseña
        </label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          className="admin-input"
          {...register('password')}
          aria-invalid={!!errors.password}
        />
        {errors.password && <p className="mt-1 text-xs text-cuncuna-pink-dark">{errors.password.message}</p>}

        {serverError && (
          <p className="mt-4 rounded-xl bg-cuncuna-pink-light px-3 py-2 text-sm text-cuncuna-pink-dark" role="alert">
            {serverError}
          </p>
        )}

        <button type="submit" disabled={isSubmitting} className="admin-btn-primary mt-6 w-full !py-3">
          {isSubmitting ? 'Ingresando…' : 'Ingresar'}
        </button>
      </form>
    </main>
  );
}
