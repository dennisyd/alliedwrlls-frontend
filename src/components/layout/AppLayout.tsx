import { NavLink, Outlet } from 'react-router-dom';
import clsx from 'clsx';

import { APP_TITLE } from '@/config';
import { useAuth } from '@/features/auth/AuthProvider';

const navItems = [
  { to: '/', label: 'Dashboard' },
  { to: '/purchase-orders', label: 'Purchase Orders' },
  { to: '/vendors', label: 'Vendors' },
  { to: '/reports', label: 'Reports' }
];

const adminNavItems = [
  { to: '/settings/companies', label: 'Companies' },
  { to: '/settings/users', label: 'Users' }
];

export const AppLayout = () => {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
  };

  return (
    <div className="flex min-h-screen bg-slate-100">
      <aside className="hidden w-64 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="flex h-16 items-center border-b border-slate-200 px-6 text-lg font-semibold text-emerald-600">
          {APP_TITLE}
        </div>
        <nav className="flex-1 space-y-1 px-4 py-6">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                clsx(
                  'block rounded-md px-3 py-2 text-sm font-medium transition hover:bg-emerald-50',
                  isActive ? 'bg-emerald-100 text-emerald-700' : 'text-slate-600'
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
          {user?.role === 'ADMIN' && (
            <div className="pt-4">
              <p className="px-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
                Admin
              </p>
              <div className="mt-1 space-y-1">
                {adminNavItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      clsx(
                        'block rounded-md px-3 py-2 text-sm font-medium transition hover:bg-emerald-50',
                        isActive ? 'bg-emerald-100 text-emerald-700' : 'text-slate-600'
                      )
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </div>
            </div>
          )}
        </nav>
        <div className="border-t border-slate-200 p-4 text-sm text-slate-600">
          <p className="font-medium">{user?.fullName}</p>
          <p className="text-xs text-slate-400">{user?.email}</p>
        </div>
      </aside>
      <div className="flex flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6">
          <div className="lg:hidden">
            <span className="text-lg font-semibold text-emerald-600">{APP_TITLE}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-slate-600 sm:block">{user?.email}</span>
            <button
              type="button"
              className="rounded-md bg-slate-100 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200"
              onClick={handleLogout}
            >
              Sign out
            </button>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
