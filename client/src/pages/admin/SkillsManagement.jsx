import { useState, useEffect, useCallback } from 'react';
import {
  listAdminSkills,
  createSkill,
  updateSkill,
  deleteSkill,
  reorderSkills,
} from '../../services/adminSkillsApi';
import { skillCategories } from '../../data/skills';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { DataTable } from '../../components/ui/DataTable';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Textarea } from '../../components/ui/Textarea';
import { Icon } from '../../components/ui/Icon';
import { Skeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';

const EMPTY_SKILL = {
  name: '',
  category: skillCategories[0],
  icon: 'code',
  description: '',
  experienceLevel: '',
  displayOrder: 0,
  isVisible: true,
};

export function SkillsManagement() {
  useDocumentTitle('Skills Management — DevStudio CMS');
  const [skills, setSkills] = useState([]);
  const [filterCategory, setFilterCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState('');
  const [form, setForm] = useState(EMPTY_SKILL);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadSkills = useCallback(
    async (signal) => {
      setLoading(true);
      setError('');
      try {
        const data = await listAdminSkills({ category: filterCategory }, { signal });
        setSkills(data);
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError(err.message || 'Unable to load skills.');
      } finally {
        setLoading(false);
      }
    },
    [filterCategory]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadSkills(controller.signal);
    return () => controller.abort();
  }, [loadSkills]);

  const openCreate = () => {
    setEditingId('');
    setForm({ ...EMPTY_SKILL, displayOrder: skills.length });
    setModalOpen(true);
  };

  const openEdit = (row) => {
    setEditingId(row.id);
    setForm({
      name: row.name,
      category: row.category,
      icon: row.icon || 'code',
      description: row.description || '',
      experienceLevel: row.experienceLevel || '',
      displayOrder: row.displayOrder ?? 0,
      isVisible: Boolean(row.isVisible),
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setNotice('');
    try {
      const payload = { ...form, displayOrder: Number(form.displayOrder) || 0 };
      if (editingId) {
        await updateSkill(editingId, payload);
        setNotice(`Updated "${form.name}".`);
      } else {
        await createSkill(payload);
        setNotice(`Added "${form.name}".`);
      }
      setModalOpen(false);
      await loadSkills();
    } catch (err) {
      setError(err.message || 'Failed to save skill.');
    } finally {
      setSaving(false);
    }
  };

  const toggleVisibility = async (row) => {
    try {
      await updateSkill(row.id, {
        name: row.name,
        category: row.category,
        icon: row.icon || 'code',
        description: row.description || '',
        experienceLevel: row.experienceLevel || '',
        displayOrder: row.displayOrder ?? 0,
        isVisible: !row.isVisible,
      });
      await loadSkills();
    } catch (err) {
      setError(err.message);
    }
  };

  const moveSkill = async (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= skills.length) return;
    const copy = [...skills];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    try {
      await reorderSkills(copy.map((s, idx) => ({ id: s.id, displayOrder: idx })));
      await loadSkills();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteSkill(deleteTarget.id);
      setDeleteTarget(null);
      await loadSkills();
    } catch (err) {
      setError(err.message);
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Skill',
      render: (row) => (
        <div className="flex items-center gap-3">
          <span className="w-8 h-8 rounded bg-surface-container-lowest border border-outline-variant flex items-center justify-center text-primary">
            <Icon name={row.icon || 'code'} size={17} />
          </span>
          <div>
            <p className="font-medium text-on-surface">{row.name}</p>
            <p className="text-[12px] text-on-surface-variant max-w-xs truncate">{row.description}</p>
          </div>
        </div>
      ),
    },
    { key: 'category', header: 'Category', render: (row) => <Badge tone="neutral">{row.category}</Badge> },
    {
      key: 'order',
      header: 'Order',
      render: (row) => {
        const idx = skills.findIndex((s) => s.id === row.id);
        return (
          <div className="inline-flex items-center gap-1">
            <span className="font-mono text-label-sm text-outline tabular-nums w-6">#{row.displayOrder}</span>
            <button type="button" onClick={() => moveSkill(idx, -1)} disabled={idx <= 0} aria-label="Move up" className="text-outline hover:text-on-surface disabled:opacity-30">
              <Icon name="arrow_upward" size={15} />
            </button>
            <button type="button" onClick={() => moveSkill(idx, 1)} disabled={idx >= skills.length - 1} aria-label="Move down" className="text-outline hover:text-on-surface disabled:opacity-30">
              <Icon name="arrow_downward" size={15} />
            </button>
          </div>
        );
      },
    },
    {
      key: 'status',
      header: 'Visibility',
      render: (row) => (
        <Badge tone={row.isVisible ? 'success' : 'neutral'} dot>
          {row.isVisible ? 'Visible' : 'Hidden'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="inline-flex items-center gap-1">
          <Button variant="ghost" size="sm" icon={row.isVisible ? 'visibility_off' : 'visibility'} onClick={() => toggleVisibility(row)} />
          <Button variant="ghost" size="sm" icon="edit" onClick={() => openEdit(row)} />
          <Button variant="ghost" size="sm" icon="delete" onClick={() => setDeleteTarget(row)} />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-label-sm uppercase tracking-wider text-primary">Content CMS</p>
          <h1 className="mt-1 font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
            Skills Management
          </h1>
          <p className="mt-1 text-body-sm text-on-surface-variant">
            Manage skills across all seven PRD categories.
          </p>
        </div>
        <Button icon="add" onClick={openCreate}>Add Skill</Button>
      </div>

      {notice && (
        <div role="status" className="rounded border border-success/30 bg-success/10 px-4 py-2.5 text-body-sm text-success">
          {notice}
        </div>
      )}

      <Card variant="default" padding="p-4" className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <span className="font-label text-label-md text-on-surface-variant">Filter by category</span>
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          aria-label="Filter skills by category"
          className="rounded bg-surface-container-lowest border border-outline-variant px-3.5 py-2 text-body-sm text-on-surface"
        >
          <option value="All">All Categories</option>
          {skillCategories.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </Card>

      {loading ? (
        <Skeleton className="h-64 w-full rounded-md" />
      ) : error ? (
        <EmptyState
          icon="cloud_off"
          title="Unable to load skills"
          description={error}
          action={<Button variant="secondary" icon="refresh" onClick={() => loadSkills()}>Retry</Button>}
        />
      ) : (
        <DataTable columns={columns} rows={skills} />
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Skill' : 'Add Skill'}
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" form="skill-form" disabled={saving}>
              {saving ? 'Saving...' : 'Save Skill'}
            </Button>
          </>
        }
      >
        <form id="skill-form" onSubmit={handleSubmit} className="space-y-4">
          <Input id="sk-name" label="Skill name" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} required />
          <div className="space-y-1.5">
            <label htmlFor="sk-cat" className="block font-label text-label-lg text-on-surface">Category</label>
            <select
              id="sk-cat"
              value={form.category}
              onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
              className="w-full rounded bg-surface-container-lowest border border-outline-variant px-3.5 py-2.5 text-body-md text-on-surface"
            >
              {skillCategories.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input id="sk-icon" label="Material Icon name" value={form.icon} onChange={(e) => setForm((p) => ({ ...p, icon: e.target.value }))} />
            <Input id="sk-level" label="Experience label (optional)" value={form.experienceLevel} onChange={(e) => setForm((p) => ({ ...p, experienceLevel: e.target.value }))} />
          </div>
          <Textarea id="sk-desc" label="Description" rows={3} value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} />
        </form>
      </Modal>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Skill?"
        description={`Remove "${deleteTarget?.name}" permanently?`}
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
