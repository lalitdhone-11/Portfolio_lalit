import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../app/AuthContext';
import { Icon } from '../ui/Icon';
import { cn } from '../../utils/cn';

const adminNavGroups = [
  {
    label: 'Overview',
    items: [
      { to: '/admin/dashboard', label: 'Dashboard', icon: 'dashboard' },
      { to: '/admin/analytics', label: 'Analytics', icon: 'monitoring' },
    ],
  },
  {
    label: 'Content CMS',
    items: [
      { to: '/admin/pages', label: 'Pages', icon: 'layers' },
      { to: '/admin/projects', label: 'Projects', icon: 'work' },
      { to: '/admin/skills', label: 'Skills', icon: 'code' },
    ],
  },
  {
    label: 'Operations',
    items: [
      { to: '/admin/messages', label: 'Messages', icon: 'mail' },
      { to: '/admin/settings', label: 'Settings', icon: 'settings' },
    ],
  },
];

export function AdminSidebarContent({ onNavigate }) {
  const navigate = useNavigate();
  const { admin, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    onNavigate?.();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="flex flex-col h-full bg-surface-container-lowest">
      {/* Brand */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-outline-variant">
        <Link
          to="/admin/dashboard"
          onClick={onNavigate}
          className="flex items-center gap-3 text-on-surface"
        >
          <span className="w-8 h-8 rounded bg-primary-container text-on-primary-container flex items-center justify-center font-mono text-label-sm font-semibold">
            DS
          </span>
          <div className="leading-tight">
            <span className="block font-headline text-title-md text-on-surface">DevStudio CMS</span>
            <span className="block font-mono text-[11px] text-outline">Admin Console</span>
          </div>
        </Link>
      </div>

      {/* Nav links */}
      <nav aria-label="Admin navigation" className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
        {adminNavGroups.map((group) => (
          <div key={group.label}>
            <p className="px-3 mb-2 font-mono text-[11px] uppercase tracking-wider text-outline">
              {group.label}
            </p>
            <ul className="space-y-1">
              {group.items.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-3 px-3 py-2 rounded font-label text-label-lg transition-colors duration-state-change',
                        isActive
                          ? 'bg-secondary-container/60 text-primary border border-primary/20'
                          : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low border border-transparent'
                      )
                    }
                  >
                    <Icon name={item.icon} size={19} />
                    <span>{item.label}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {/* Bottom utilities */}
      <div className="p-3 border-t border-outline-variant space-y-1">
        {admin?.email && (
          <p className="px-3 pb-1.5 font-mono text-[11px] text-outline truncate" title={admin.email}>
            {admin.email}
          </p>
        )}
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-3 px-3 py-2 rounded font-label text-label-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors duration-state-change"
        >
          <Icon name="open_in_new" size={18} />
          <span>View Public Site</span>
        </a>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded font-label text-label-md text-on-surface-variant hover:text-error hover:bg-error-container/30 transition-colors duration-state-change"
        >
          <Icon name="logout" size={18} />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
}

export function AdminSidebar() {
  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-r border-outline-variant sticky top-0 h-screen">
      <AdminSidebarContent />
    </aside>
  );
}
