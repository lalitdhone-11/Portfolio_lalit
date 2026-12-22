import { useEffect } from 'react';
import { AdminSidebarContent } from './AdminSidebar';
import { Icon } from '../ui/Icon';

export function MobileAdminDrawer({ open, onClose }) {
  useEffect(() => {
    if (!open) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden flex" role="dialog" aria-modal="true" aria-label="Admin menu">
      <div
        className="fixed inset-0 bg-scrim/75"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-64 max-w-[85vw] h-full border-r border-outline-variant flex flex-col">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close admin menu"
          className="absolute top-3.5 right-3 z-20 p-1.5 rounded text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high"
        >
          <Icon name="close" size={20} />
        </button>
        <AdminSidebarContent onNavigate={onClose} />
      </div>
    </div>
  );
}
