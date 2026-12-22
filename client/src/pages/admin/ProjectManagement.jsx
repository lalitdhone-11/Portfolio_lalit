import { useState, useEffect, useCallback } from 'react';
import {
  listAdminProjects,
  createProject,
  updateProject,
  deleteProject,
  setProjectPublication,
  setProjectFeatured,
  reorderProjects,
} from '../../services/adminProjectsApi';
import { projectCategories } from '../../data/projects';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Textarea } from '../../components/ui/Textarea';
import { Icon } from '../../components/ui/Icon';
import { Modal } from '../../components/ui/Modal';
import { Skeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { MediaUploadButton } from '../../components/ui/MediaUploadButton';
import { cn } from '../../utils/cn';

const EMPTY_PROJECT = {
  title: '',
  slug: '',
  summary: '',
  description: '',
  thumbnail: '',
  technologies: '',
  category: 'Full Stack',
  status: 'Completed',
  githubUrl: '',
  liveDemoUrl: '',
  problemStatement: '',
  solution: '',
  featured: false,
  displayOrder: 0,
  publicationStatus: 'draft',
};

function toFormState(project) {
  return {
    title: project.title || '',
    slug: project.slug || '',
    summary: project.summary || '',
    description: project.description || '',
    thumbnail: project.thumbnail || '',
    technologies: (project.technologies || []).join(', '),
    category: project.category || 'Full Stack',
    status: project.status || 'Completed',
    githubUrl: project.githubUrl || '',
    liveDemoUrl: project.liveDemoUrl || '',
    problemStatement: project.problemStatement || '',
    solution: project.solution || '',
    featured: Boolean(project.featured),
    displayOrder: project.displayOrder ?? 0,
    publicationStatus: project.publicationStatus || 'draft',
  };
}

function toApiPayload(form) {
  return {
    title: form.title.trim(),
    slug: form.slug.trim().toLowerCase(),
    summary: form.summary.trim(),
    description: form.description.trim(),
    thumbnail: form.thumbnail.trim(),
    technologies: form.technologies
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean),
    category: form.category,
    status: form.status,
    githubUrl: form.githubUrl.trim(),
    liveDemoUrl: form.liveDemoUrl.trim(),
    problemStatement: form.problemStatement.trim(),
    solution: form.solution.trim(),
    featured: Boolean(form.featured),
    displayOrder: Number(form.displayOrder) || 0,
    publicationStatus: form.publicationStatus,
  };
}

export function ProjectManagement() {
  useDocumentTitle('Project Management — DevStudio CMS');
  const [projects, setProjects] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [filterCategory, setFilterCategory] = useState('All');
  const [filterStatus, setFilterStatus] = useState('all');

  const [selectedId, setSelectedId] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [form, setForm] = useState(EMPTY_PROJECT);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState({ tone: '', text: '' });
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadProjects = useCallback(
    async (signal) => {
      setLoading(true);
      setError('');
      try {
        const res = await listAdminProjects(
          { category: filterCategory, publicationStatus: filterStatus, page, limit: 20 },
          { signal }
        );
        setProjects(res.projects);
        setPagination(res.pagination);
        if (!isCreating) {
          setSelectedId((prev) => {
            const match = res.projects.find((p) => p.id === prev) || res.projects[0];
            if (match) setForm(toFormState(match));
            return match?.id || '';
          });
        }
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError(err.message || 'Unable to load projects.');
      } finally {
        setLoading(false);
      }
    },
    [filterCategory, filterStatus, page, isCreating]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadProjects(controller.signal);
    return () => controller.abort();
  }, [loadProjects]);

  const selectProject = (project) => {
    setIsCreating(false);
    setSelectedId(project.id);
    setForm(toFormState(project));
    setNotice({ tone: '', text: '' });
  };

  const startNewProject = () => {
    setIsCreating(true);
    setSelectedId('');
    setForm({ ...EMPTY_PROJECT, displayOrder: projects.length + 1 });
    setNotice({ tone: '', text: '' });
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setNotice({ tone: '', text: '' });
    try {
      const payload = toApiPayload(form);
      if (isCreating) {
        const created = await createProject(payload);
        setIsCreating(false);
        setSelectedId(created.id);
        setForm(toFormState(created));
        setNotice({ tone: 'success', text: `Created "${created.title}".` });
      } else {
        const updated = await updateProject(selectedId, payload);
        setForm(toFormState(updated));
        setNotice({ tone: 'success', text: `Saved "${updated.title}".` });
      }
      await loadProjects();
    } catch (err) {
      const msg =
        err.status === 409
          ? 'A project with this slug already exists. Choose a unique slug.'
          : err.errors?.[0]
            ? `${err.errors[0].path}: ${err.errors[0].message}`
            : err.message || 'Failed to save project.';
      setNotice({ tone: 'error', text: msg });
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async () => {
    if (!selectedId || isCreating) return;
    const nextStatus = form.publicationStatus === 'published' ? 'draft' : 'published';
    try {
      const updated = await setProjectPublication(selectedId, nextStatus);
      setForm(toFormState(updated));
      setNotice({ tone: 'success', text: `Project is now ${nextStatus}.` });
      await loadProjects();
    } catch (err) {
      setNotice({ tone: 'error', text: err.message });
    }
  };

  const handleToggleFeature = async () => {
    if (!selectedId || isCreating) return;
    try {
      const updated = await setProjectFeatured(selectedId, !form.featured);
      setForm(toFormState(updated));
      setNotice({
        tone: 'success',
        text: updated.featured ? 'Marked as featured.' : 'Removed from featured.',
      });
      await loadProjects();
    } catch (err) {
      setNotice({ tone: 'error', text: err.message });
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteProject(deleteTarget.id);
      setDeleteTarget(null);
      setSelectedId('');
      setNotice({ tone: 'success', text: `Deleted "${deleteTarget.title}".` });
      await loadProjects();
    } catch (err) {
      setNotice({ tone: 'error', text: err.message });
    }
  };

  const handleMove = async (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= projects.length) return;
    const copy = [...projects];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    const items = copy.map((p, idx) => ({ id: p.id, displayOrder: idx }));
    try {
      await reorderProjects(items);
      await loadProjects();
    } catch (err) {
      setNotice({ tone: 'error', text: err.message });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-label-sm uppercase tracking-wider text-primary">Content CMS</p>
          <h1 className="mt-1 font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
            Project Management
          </h1>
          <p className="mt-1 text-body-sm text-on-surface-variant">
            Manage case studies, thumbnails, featured status, ordering, and draft/publish state.
          </p>
        </div>
        <Button icon="add" onClick={startNewProject}>
          New Project
        </Button>
      </div>

      <Card variant="default" padding="p-4" className="flex flex-wrap items-center gap-3">
        <select
          value={filterCategory}
          onChange={(e) => {
            setFilterCategory(e.target.value);
            setPage(1);
          }}
          aria-label="Filter projects by category"
          className="rounded bg-surface-container-lowest border border-outline-variant px-3 py-2 text-body-sm text-on-surface"
        >
          {projectCategories.map((c) => (
            <option key={c} value={c}>{c === 'All' ? 'All Categories' : c}</option>
          ))}
        </select>
        <select
          value={filterStatus}
          onChange={(e) => {
            setFilterStatus(e.target.value);
            setPage(1);
          }}
          aria-label="Filter projects by publication status"
          className="rounded bg-surface-container-lowest border border-outline-variant px-3 py-2 text-body-sm text-on-surface"
        >
          <option value="all">All Statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
        <span className="ml-auto font-mono text-label-sm text-outline tabular-nums">
          {pagination.total} total
        </span>
      </Card>

      {notice.text && (
        <div
          role={notice.tone === 'error' ? 'alert' : 'status'}
          className={cn(
            'rounded border px-4 py-3 text-body-sm flex items-center gap-2',
            notice.tone === 'error'
              ? 'border-error/40 bg-error-container/50 text-error'
              : 'border-success/30 bg-success/10 text-success'
          )}
        >
          <Icon name={notice.tone === 'error' ? 'error' : 'check_circle'} size={18} />
          <span>{notice.text}</span>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6" aria-busy="true">
          <Skeleton className="h-80 xl:col-span-5 rounded-md" />
          <Skeleton className="h-96 xl:col-span-7 rounded-md" />
        </div>
      ) : error ? (
        <EmptyState
          icon="cloud_off"
          title="Unable to load projects"
          description={error}
          action={<Button variant="secondary" icon="refresh" onClick={() => loadProjects()}>Retry</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <Card variant="default" padding="p-4" className="xl:col-span-5 space-y-3">
            {projects.length === 0 ? (
              <p className="text-body-sm text-on-surface-variant text-center py-8">
                No projects match these filters.
              </p>
            ) : (
              <div className="space-y-2.5">
                {projects.map((project, idx) => (
                  <div
                    key={project.id}
                    className={cn(
                      'flex gap-3 p-3 rounded border transition-colors',
                      !isCreating && project.id === selectedId
                        ? 'border-primary bg-secondary-container/25'
                        : 'border-outline-variant bg-surface-container-lowest hover:border-outline'
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => selectProject(project)}
                      className="text-left flex-1 min-w-0 space-y-1.5"
                    >
                      <p className="font-label text-label-lg text-on-surface truncate">
                        {project.title}
                      </p>
                      <p className="font-mono text-[11px] text-outline truncate">{project.slug}</p>
                      <div className="flex flex-wrap gap-1.5">
                        <Badge tone={project.publicationStatus === 'published' ? 'success' : 'warning'} dot>
                          {project.publicationStatus === 'published' ? 'Published' : 'Draft'}
                        </Badge>
                        {project.featured && <Badge tone="primary">Featured</Badge>}
                      </div>
                    </button>
                    <div className="flex flex-col justify-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleMove(idx, -1)}
                        disabled={idx === 0}
                        aria-label="Move project up"
                        className="p-1 text-on-surface-variant hover:text-on-surface disabled:opacity-30"
                      >
                        <Icon name="arrow_upward" size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMove(idx, 1)}
                        disabled={idx === projects.length - 1}
                        aria-label="Move project down"
                        className="p-1 text-on-surface-variant hover:text-on-surface disabled:opacity-30"
                      >
                        <Icon name="arrow_downward" size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {pagination.totalPages > 1 && (
              <div className="pt-3 border-t border-outline-variant flex items-center justify-between">
                <Button variant="ghost" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                  Prev
                </Button>
                <span className="font-mono text-[11px] text-outline">
                  {pagination.page} / {pagination.totalPages}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            )}
          </Card>

          {(isCreating || selectedId) && (
            <Card variant="elevated" className="xl:col-span-7">
              <form onSubmit={handleSave} className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-outline-variant">
                  <h2 className="font-headline text-headline-sm text-on-surface">
                    {isCreating ? 'New Project' : `Edit: ${form.title}`}
                  </h2>
                  {!isCreating && (
                    <div className="flex flex-wrap gap-2">
                      <Button variant="secondary" size="sm" icon="star" onClick={handleToggleFeature}>
                        {form.featured ? 'Unfeature' : 'Feature'}
                      </Button>
                      <Button
                        variant={form.publicationStatus === 'published' ? 'outline' : 'primary'}
                        size="sm"
                        icon="publish"
                        onClick={handleTogglePublish}
                      >
                        {form.publicationStatus === 'published' ? 'Unpublish' : 'Publish'}
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        icon="delete"
                        onClick={() => setDeleteTarget({ id: selectedId, title: form.title })}
                      >
                        Delete
                      </Button>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    id="proj-title"
                    label="Title"
                    value={form.title}
                    onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                    required
                  />
                  <Input
                    id="proj-slug"
                    label="Unique URL slug"
                    placeholder="my-project-slug"
                    value={form.slug}
                    onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="proj-cat" className="block font-label text-label-lg text-on-surface">
                      Category
                    </label>
                    <select
                      id="proj-cat"
                      value={form.category}
                      onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                      className="w-full rounded bg-surface-container-lowest border border-outline-variant px-3.5 py-2.5 text-body-md text-on-surface"
                    >
                      {projectCategories.filter((c) => c !== 'All').map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="proj-stat" className="block font-label text-label-lg text-on-surface">
                      Build status
                    </label>
                    <select
                      id="proj-stat"
                      value={form.status}
                      onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
                      className="w-full rounded bg-surface-container-lowest border border-outline-variant px-3.5 py-2.5 text-body-md text-on-surface"
                    >
                      <option value="Completed">Completed</option>
                      <option value="In Progress">In Progress</option>
                    </select>
                  </div>
                </div>

                <Textarea
                  id="proj-summary"
                  label="Summary"
                  rows={2}
                  value={form.summary}
                  onChange={(e) => setForm((p) => ({ ...p, summary: e.target.value }))}
                  required
                />
                <Textarea
                  id="proj-desc"
                  label="Full description"
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                />
                <Input
                  id="proj-tech"
                  label="Technologies (comma-separated)"
                  placeholder="React, Node.js, MongoDB"
                  value={form.technologies}
                  onChange={(e) => setForm((p) => ({ ...p, technologies: e.target.value }))}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    id="proj-github"
                    label="GitHub URL"
                    value={form.githubUrl}
                    onChange={(e) => setForm((p) => ({ ...p, githubUrl: e.target.value }))}
                  />
                  <Input
                    id="proj-demo"
                    label="Live Demo URL"
                    value={form.liveDemoUrl}
                    onChange={(e) => setForm((p) => ({ ...p, liveDemoUrl: e.target.value }))}
                  />
                </div>

                <div className="space-y-2">
                  <Input
                    id="proj-thumb"
                    label="Thumbnail URL"
                    value={form.thumbnail}
                    onChange={(e) => setForm((p) => ({ ...p, thumbnail: e.target.value }))}
                  />
                  <MediaUploadButton
                    label="Upload Thumbnail"
                    accept="image/jpeg,image/png,image/webp"
                    onUploaded={(asset) => setForm((p) => ({ ...p, thumbnail: asset.secureUrl }))}
                  />
                </div>

                <div className="pt-2 flex justify-end gap-3">
                  <Button type="submit" icon="save" disabled={saving}>
                    {saving ? 'Saving...' : isCreating ? 'Create Project' : 'Save Changes'}
                  </Button>
                </div>
              </form>
            </Card>
          )}
        </div>
      )}

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Project?"
        description={`Permanently delete "${deleteTarget?.title}"? This action cannot be undone.`}
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button variant="danger" onClick={handleDelete}>Delete</Button>
          </>
        }
      >
        <p className="text-body-sm text-on-surface-variant">
          The project will be removed immediately from both Admin and public endpoints.
        </p>
      </Modal>
    </div>
  );
}
