import { useState, useEffect, useCallback } from 'react';
import {
  listAdminMessages,
  updateMessageStatus,
  deleteMessage,
} from '../../services/adminMessagesApi';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Skeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { cn } from '../../utils/cn';

const filters = ['all', 'unread', 'read', 'archived'];

export function Messages() {
  useDocumentTitle('Messages Inbox — DevStudio CMS');
  const [messages, setMessages] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [activeFilter, setActiveFilter] = useState('all');
  const [selectedId, setSelectedId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadMessages = useCallback(
    async (signal) => {
      setLoading(true);
      setError('');
      try {
        const res = await listAdminMessages({ status: activeFilter, page, limit: 20 }, { signal });
        setMessages(res.messages);
        setPagination(res.pagination);
        setSelectedId((prev) =>
          res.messages.some((m) => m.id === prev) ? prev : res.messages[0]?.id || ''
        );
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError(err.message || 'Unable to load messages.');
      } finally {
        setLoading(false);
      }
    },
    [activeFilter, page]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadMessages(controller.signal);
    return () => controller.abort();
  }, [loadMessages]);

  const selected = messages.find((m) => m.id === selectedId) || messages[0];

  const handleStatus = async (id, status) => {
    try {
      await updateMessageStatus(id, status);
      await loadMessages();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMessage(deleteTarget.id);
      setDeleteTarget(null);
      await loadMessages();
    } catch (err) {
      setError(err.message);
    }
  };

  const toneFor = (status) => {
    if (status === 'unread') return 'primary';
    if (status === 'archived') return 'neutral';
    return 'success';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-label-sm uppercase tracking-wider text-primary">Operations</p>
          <h1 className="mt-1 font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
            Contact Messages
          </h1>
          <p className="mt-1 text-body-sm text-on-surface-variant">
            Review, triage, archive, and delete portfolio contact submissions.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 rounded border border-outline-variant bg-surface-container-low p-1 self-start">
          {filters.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => {
                setActiveFilter(f);
                setPage(1);
              }}
              className={cn(
                'px-3 py-1.5 rounded font-label text-label-sm capitalize transition-colors',
                activeFilter === f
                  ? 'bg-primary-container text-on-primary-container'
                  : 'text-on-surface-variant hover:text-on-surface'
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <Skeleton className="h-80 w-full rounded-md" />
      ) : error ? (
        <EmptyState
          icon="cloud_off"
          title="Unable to load messages"
          description={error}
          action={<Button variant="secondary" icon="refresh" onClick={() => loadMessages()}>Retry</Button>}
        />
      ) : messages.length === 0 ? (
        <EmptyState
          icon="mail"
          title="No messages found"
          description="Try switching status filters or wait for new contact form submissions."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <Card variant="default" padding="p-3" className="lg:col-span-5 space-y-2">
            {messages.map((msg) => (
              <button
                key={msg.id}
                type="button"
                onClick={() => setSelectedId(msg.id)}
                className={cn(
                  'w-full text-left p-3.5 rounded border transition-colors duration-state-change',
                  selected?.id === msg.id
                    ? 'border-primary bg-secondary-container/25'
                    : 'border-outline-variant bg-surface-container-lowest hover:border-outline'
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-label-lg text-on-surface truncate">{msg.name}</span>
                  <Badge tone={toneFor(msg.status)} dot>{msg.status}</Badge>
                </div>
                <p className="mt-1 text-body-sm text-on-surface-variant truncate">{msg.subject}</p>
                <p className="mt-1 font-mono text-[11px] text-outline">
                  {new Date(msg.createdAt).toLocaleString()}
                </p>
              </button>
            ))}

            {pagination.totalPages > 1 && (
              <div className="pt-2 border-t border-outline-variant flex items-center justify-between">
                <Button variant="ghost" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Prev</Button>
                <span className="font-mono text-[11px] text-outline">{pagination.page} / {pagination.totalPages}</span>
                <Button variant="ghost" size="sm" disabled={page >= pagination.totalPages} onClick={() => setPage((p) => p + 1)}>Next</Button>
              </div>
            )}
          </Card>

          {selected && (
            <Card variant="elevated" className="lg:col-span-7 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-outline-variant">
                <div className="space-y-1">
                  <Badge tone={toneFor(selected.status)} dot>{selected.status}</Badge>
                  <h2 className="pt-2 font-headline text-headline-sm text-on-surface">
                    {selected.subject}
                  </h2>
                  <p className="text-body-sm text-on-surface-variant">
                    From <span className="text-on-surface font-medium">{selected.name}</span> (
                    <a href={`mailto:${selected.email}`} className="text-primary hover:underline">
                      {selected.email}
                    </a>
                    )
                  </p>
                  <p className="font-mono text-[11px] text-outline">
                    {new Date(selected.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 shrink-0">
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={selected.status === 'unread' ? 'mark_email_read' : 'mark_email_unread'}
                    onClick={() =>
                      handleStatus(selected.id, selected.status === 'unread' ? 'read' : 'unread')
                    }
                  >
                    {selected.status === 'unread' ? 'Mark Read' : 'Mark Unread'}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    icon="archive"
                    onClick={() => handleStatus(selected.id, 'archived')}
                  >
                    Archive
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    icon="delete"
                    onClick={() => setDeleteTarget(selected)}
                  >
                    Delete
                  </Button>
                </div>
              </div>

              <div className="text-body-md text-on-surface leading-relaxed whitespace-pre-wrap text-pretty">
                {selected.message}
              </div>
            </Card>
          )}
        </div>
      )}

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Message?"
        description={`Permanently delete message from "${deleteTarget?.name}"?`}
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button variant="danger" onClick={handleDelete}>Delete</Button>
          </>
        }
      >
        <p className="text-body-sm text-on-surface-variant">This action cannot be undone.</p>
      </Modal>
    </div>
  );
}
