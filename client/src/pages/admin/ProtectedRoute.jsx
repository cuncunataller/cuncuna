import { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { authService } from '../../services/media.service';
import PageLoader from '../../components/ui/PageLoader';

/** Guards /admin/* — verifies the JWT once with /auth/me. */
export default function ProtectedRoute({ children }) {
  const token = useAuthStore((s) => s.token);
  const setUser = useAuthStore((s) => s.setUser);
  const logout = useAuthStore((s) => s.logout);
  const location = useLocation();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (!token) return;
    let alive = true;
    authService
      .me()
      .then((user) => alive && setUser(user))
      .catch((err) => {
        // 401 is handled by the interceptor; anything else (offline) keeps the session.
        if (err?.response?.status === 401) logout();
      })
      .finally(() => alive && setChecked(true));
    return () => {
      alive = false;
    };
  }, [token, setUser, logout]);

  if (!token) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  if (!checked) return <PageLoader label="Verificando sesión…" />;
  return children;
}
