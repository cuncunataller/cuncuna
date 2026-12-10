import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import Logo from '../../components/ui/Logo';
import { CloseIcon } from '../../components/ui/Icons';
import { useAuthStore } from '../../store/authStore';
import { useNoIndex } from '../../hooks/useNoIndex';
import { ADMIN_CATEGORIES } from './categories';
import { cn } from '../../lib/utils';

function SidebarContent({ onNavigate }) {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  return (
    <div className="flex h-full flex-col">
      <div className="px-5 pb-6 pt-6">
        <Logo height={44} />
        <p className="mt-2 text-xs font-semibold uppercase tracking-[0.2em] text-cuncuna-gray-soft">Panel de contenido</p>
      </div>
      <nav className="flex-1 overflow-y-auto px-3" aria-label="Categorías">
        <ul className="space-y-1">
          {ADMIN_CATEGORIES.filter((c) => c.inSidebar !== false).map((c) => (
            <li key={c.key}>
              <NavLink
                to={`/admin/${c.key}`}
                onClick={onNavigate}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-colors',
                    isActive ? 'bg-cuncuna-yellow text-cuncuna-gray-dark' : 'text-cuncuna-gray-dark/80 hover:bg-white'
                  )
                }
              >
                <span className="text-lg" aria-hidden="true">
                  {c.icon}
                </span>
                {c.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="space-y-2 border-t border-cuncuna-gray/30 p-4 text-sm">
        <a href="/" target="_blank" rel="noopener noreferrer" className="block rounded-xl px-3 py-2 hover:bg-white">
          🌐 Ver la web
        </a>
        {user?.email && <p className="truncate px-3 text-xs text-cuncuna-gray-soft">{user.email}</p>}
        <button type="button" onClick={logout} className="w-full rounded-xl px-3 py-2 text-left font-medium hover:bg-white">
          🚪 Cerrar sesión
        </button>
      </div>
    </div>
  );
}

export default function AdminLayout() {
  useNoIndex();
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => setOpen(false), [location.pathname]);

  return (
    <div className="min-h-screen bg-cuncuna-cream lg:grid lg:grid-cols-[17rem_1fr]">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen bg-cuncuna-cream-deep lg:block">
        <SidebarContent />
      </aside>

      {/* Mobile top bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between bg-cuncuna-cream-deep px-4 py-3 lg:hidden">
        <Logo height={36} />
        <button type="button" onClick={() => setOpen(true)} className="admin-btn-ghost" aria-expanded={open} aria-controls="admin-drawer">
          ☰ Categorías
        </button>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Categorías">
          <button type="button" className="absolute inset-0 bg-cuncuna-gray-dark/40" aria-label="Cerrar menú" onClick={() => setOpen(false)} />
          <aside id="admin-drawer" className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-cuncuna-cream-deep shadow-soft">
            <button type="button" onClick={() => setOpen(false)} aria-label="Cerrar" className="absolute right-3 top-3 rounded-full p-2 hover:bg-white">
              <CloseIcon />
            </button>
            <SidebarContent onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}

      <main className="min-w-0 px-4 py-8 sm:px-8 lg:px-12 lg:py-10">
        <Outlet />
      </main>
    </div>
  );
}
