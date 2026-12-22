import { type FC, type ReactNode, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from 'store/hooks';
import { logout } from 'store/authSlice';
import { LINKS } from 'constants/routes';
import { layoutMenuGroups, layoutMenuItems, SITE_URL, type LayoutMenuItem } from './config';

interface LayoutProps {
  children: ReactNode;
}

const Layout: FC<LayoutProps> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setIsSidebarOpen(false);
    setIsUserMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    dispatch(logout());
    navigate(LINKS.loginLink);
  };

  const isActive = (item: LayoutMenuItem) =>
    item.isActive ? item.isActive(location.pathname) : location.pathname === item.path;

  const activeItem = layoutMenuItems.find((item) => isActive(item));
  const activeGroup = layoutMenuGroups.find((group) => group.items.some((item) => isActive(item)));

  const displayName =
    user && (user.first_name || user.last_name)
      ? `${user.first_name ?? ''} ${user.last_name ?? ''}`.trim()
      : user?.username || 'Администратор';

  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-2.5 border-b border-gray-200 px-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-700 text-white shadow-sm shadow-brand-700/30">
          <span className="material-symbols-outlined text-[20px]">verified</span>
        </div>
        <div className="leading-tight">
          <p className="text-base font-bold tracking-tight text-gray-900">Q-Manager</p>
          <p className="text-[11px] font-medium text-gray-500">Панель управления</p>
        </div>
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        {layoutMenuGroups.map((group) => (
          <div key={group.id}>
            <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const active = isActive(item);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      active
                        ? 'bg-brand-50 text-brand-700'
                        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                    }`}
                  >
                    <span
                      className={`material-symbols-outlined text-[20px] ${
                        active ? 'icon-filled text-brand-700' : 'text-gray-400 group-hover:text-gray-600'
                      }`}
                    >
                      {item.icon}
                    </span>
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-gray-200 p-3">
        <a
          href={SITE_URL}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900"
        >
          <span className="material-symbols-outlined text-[20px] text-gray-400">open_in_new</span>
          <span>Открыть сайт</span>
        </a>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-gray-200 bg-white lg:block">
        {sidebar}
      </aside>

      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-gray-950/50 backdrop-blur-sm lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] border-r border-gray-200 bg-white shadow-2xl transition-transform duration-300 lg:hidden ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {sidebar}
      </aside>

      <div className="flex min-h-screen flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-gray-200 bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              aria-label="Открыть меню"
              onClick={() => setIsSidebarOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 lg:hidden"
            >
              <span className="material-symbols-outlined text-[20px]">menu</span>
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1 text-xs font-medium text-gray-400">
                <span>{activeGroup?.label ?? 'Обзор'}</span>
                <span className="material-symbols-outlined text-[14px]">chevron_right</span>
                <span className="truncate text-gray-600">{activeItem?.label ?? 'Дашборд'}</span>
              </div>
              <h1 className="truncate text-base font-bold tracking-tight text-gray-900 sm:text-lg">
                {activeItem?.label ?? 'Дашборд'}
              </h1>
            </div>
          </div>

          <div className="relative" ref={userMenuRef}>
            <button
              type="button"
              onClick={() => setIsUserMenuOpen((open) => !open)}
              className="flex items-center gap-2.5 rounded-lg border border-gray-200 py-1.5 pl-1.5 pr-2.5 transition-colors hover:bg-gray-50"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-brand-700 text-xs font-bold text-white">
                {initials || 'A'}
              </span>
              <span className="hidden text-left leading-tight sm:block">
                <span className="block max-w-[160px] truncate text-sm font-semibold text-gray-900">
                  {displayName}
                </span>
                <span className="block text-[11px] text-gray-500">Администратор</span>
              </span>
              <span className="material-symbols-outlined text-[18px] text-gray-400">expand_more</span>
            </button>

            {isUserMenuOpen && (
              <div className="absolute right-0 mt-2 w-60 animate-fade-in overflow-hidden rounded-xl border border-gray-200 bg-white py-1.5 shadow-xl">
                <div className="border-b border-gray-100 px-4 pb-2.5 pt-1.5">
                  <p className="truncate text-sm font-semibold text-gray-900">{displayName}</p>
                  {user?.email && <p className="truncate text-xs text-gray-500">{user.email}</p>}
                </div>
                <a
                  href={SITE_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2.5 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  <span className="material-symbols-outlined text-[18px] text-gray-400">language</span>
                  Перейти на сайт
                </a>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50"
                >
                  <span className="material-symbols-outlined text-[18px]">logout</span>
                  Выйти
                </button>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-[1400px]">{children}</div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
