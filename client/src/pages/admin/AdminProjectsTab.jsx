import { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '../../api/client';
import ConfirmModal from '../../components/ConfirmModal';
import ProjectFormModal from './ProjectFormModal';

export default function AdminProjectsTab({ onNotify, onAuthError }) {
  const [projects, setProjects] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [formOpen, setFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);

  const [deletingProject, setDeletingProject] = useState(null);
  const [deletingBusy, setDeletingBusy] = useState(false);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: '100' });
      if (search.trim()) {
        params.set('q', search.trim());
      }
      const res = await apiFetch(`/api/projects?${params.toString()}`);
      setProjects(res.items || []);
    } catch (err) {
      onNotify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [search, onNotify]);

  useEffect(() => {
    const timer = setTimeout(loadProjects, 220);
    return () => clearTimeout(timer);
  }, [loadProjects]);

  async function confirmDelete() {
    if (!deletingProject) return;
    setDeletingBusy(true);
    try {
      await apiFetch(`/api/projects/${deletingProject.id}`, {
        method: 'DELETE',
        auth: true,
      });
      setProjects((prev) => prev.filter((p) => p.id !== deletingProject.id));
      onNotify(`Работа «${deletingProject.title}» удалена`, 'success');
      setDeletingProject(null);
    } catch (err) {
      if (err.status === 401) return onAuthError();
      onNotify(err.message, 'error');
    } finally {
      setDeletingBusy(false);
    }
  }

  return (
    <div>
      <div className="admin-toolbar">
        <input
          type="search"
          className="search-input"
          placeholder="Поиск работ по названию и тегам…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => {
            setEditingProject(null);
            setFormOpen(true);
          }}
        >
          + Добавить работу
        </button>
      </div>

      {loading ? (
        <div className="state-box">Загружаем работы…</div>
      ) : projects.length === 0 ? (
        <div className="state-box">Работы не найдены.</div>
      ) : (
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Обложка</th>
                <th>Название</th>
                <th>Категория</th>
                <th>Год</th>
                <th>На главной</th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((project) => (
                <tr key={project.id}>
                  <td>
                    <img src={project.cover} alt={project.title} className="admin-thumb" />
                  </td>
                  <td>
                    <strong>{project.title}</strong>
                    <div style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
                      /{project.slug}
                    </div>
                  </td>
                  <td>{project.category}</td>
                  <td>{project.year}</td>
                  <td>{project.isFeatured ? 'Да' : 'Нет'}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => {
                          setEditingProject(project);
                          setFormOpen(true);
                        }}
                      >
                        Редактировать
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        style={{ color: 'var(--danger)' }}
                        onClick={() => setDeletingProject(project)}
                      >
                        Удалить
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ProjectFormModal
        open={formOpen}
        initialProject={editingProject}
        onClose={() => setFormOpen(false)}
        onNotify={onNotify}
        onAuthError={onAuthError}
        onSaved={(saved, isEdit) => {
          setFormOpen(false);
          onNotify(isEdit ? 'Работа обновлена' : 'Работа добавлена', 'success');
          if (isEdit) {
            setProjects((prev) => prev.map((p) => (p.id === saved.id ? saved : p)));
          } else {
            setProjects((prev) => [saved, ...prev]);
          }
        }}
      />

      <ConfirmModal
        open={Boolean(deletingProject)}
        title="Удалить работу?"
        message={
          deletingProject
            ? `Работа «${deletingProject.title}» будет удалена без возможности восстановления.`
            : ''
        }
        busy={deletingBusy}
        onCancel={() => setDeletingProject(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
