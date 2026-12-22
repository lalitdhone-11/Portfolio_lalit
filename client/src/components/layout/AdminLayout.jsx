import { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AdminSidebar } from './AdminSidebar';
import { MobileAdminDrawer } from './MobileAdminDrawer';
import { AdminErrorBoundary } from '../ui/AdminErrorBoundary';
import { Icon } from '../ui/Icon';

export function AdminLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    let tag = document.querySelector('meta[name="robots"]');
    if (!tag) {
      tag = document.createElement('meta');
      tag.setAttribute('name', 'robots');
      document.head.appendChild(tag);
    }
    tag.setAttribute('content', 'noindex, nofollow');
    return () => {
      tag?.setAttribute('content', 'index, follow');
    };
  }, []);

  return (
    <div className="min-h-screen flex bg-background text-on-background">
      <AdminSidebar />
      <MobileAdminDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile/tablet top bar */}
        <header className="lg:hidden sticky top-0 z-30 h-14 px-4 border-b border-outline-variant bg-surface-container-lowest flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open admin navigation"
              className="p-2 -ml-2 rounded text-on-surface hover:bg-surface-container-low"
            >
              <Icon name="menu" size={22} />
            </button>
            <span className="font-headline text-title-md text-on-surface">DevStudio CMS</span>
          </div>
          <span className="font-mono text-label-sm text-outline">Admin</span>
        </header>

        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            <AdminErrorBoundary key={pathname}>
              <Outlet />
            </AdminErrorBoundary>
          </div>
        </main>
      </div>
    </div>
  );
}
