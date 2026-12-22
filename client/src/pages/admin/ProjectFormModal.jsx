import { useEffect, useState } from 'react';
import { apiFetch } from '../../api/client';

const CATEGORY_OPTIONS = ['Брендинг', 'Веб-дизайн', 'UI/UX', 'Графический дизайн'];

const TRANSLIT_MAP = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z',
  и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r',
  с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch',
  ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya',
};

function toSlug(text) {
  return text
    .toLowerCase()
    .split('')
    .map((ch) => (TRANSLIT_MAP[ch] !== undefined ? TRANSLIT_MAP[ch] : ch))
    .join('')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export default function ProjectFormModal({ open, initialProject, onClose, onSaved, onNotify, onAuthError }) {
  const isEdit = Boolean(initialProject);

  const [form, setForm] = useState({
    title: '',
    slug: '',
    category: CATEGORY_OPTIONS[0],
    client: '',
    year: new Date().getFullYear(),
    shortDescription: '',
    task: '',
    solution: '',
    result: '',
    cover: '',
    images: [],
    tags: '',
    isFeatured: false,
  });

  const [slugTouched, setSlugTouched] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (initialProject) {
      setForm({
        title: initialProject.title || '',
        slug: initialProject.slug || '',
        category: initialProject.category || CATEGORY_OPTIONS[0],
        client: initialProject.client || '',
        year: initialProject.year || new Date().getFullYear(),
        shortDescription: initialProject.shortDescription || '',
        task: initialProject.description?.task || '',
        solution: initialProject.description?.solution || '',
        result: initialProject.description?.result || '',
        cover: initialProject.cover || '',
        images: Array.isArray(initialProject.images) ? initialProject.images : [],
        tags: Array.isArray(initialProject.tags) ? initialProject.tags.join(', ') : '',
        isFeatured: Boolean(initialProject.isFeatured),
      });
      setSlugTouched(true);
    } else {
      setForm({
        title: '',
        slug: '',
        category: CATEGORY_OPTIONS[0],
        client: '',
        year: new Date().getFullYear(),
        shortDescription: '',
        task: '',
        solution: '',
        result: '',
        cover: '',
        images: [],
        tags: '',
        isFeatured: false,
      });
      setSlugTouched(false);
    }
    setError('');
  }, [open, initialProject]);

  if (!open) return null;

  async function uploadSingleFile(file) {
    const body = new FormData();
    body.append('image', file);
    const res = await apiFetch('/api/upload', {
      method: 'POST',
      auth: true,
      body,
    });
    return res.path;
  }

  async function handleCoverUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    try {
      const uploadedPath = await uploadSingleFile(file);
      setForm((prev) => ({ ...prev, cover: uploadedPath }));
      onNotify('Обложка загружена', 'success');
    } catch (err) {
      if (err.status === 401) return onAuthError();
      onNotify(err.message, 'error');
    } finally {
      setUploadingCover(false);
      e.target.value = '';
    }
  }

  async function handleGalleryUpload(e) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploadingGallery(true);
    try {
      const paths = [];
      for (const file of files) {
        const uploadedPath = await uploadSingleFile(file);
        paths.push(uploadedPath);
      }
      setForm((prev) => ({ ...prev, images: [...prev.images, ...paths] }));
      onNotify(`Загружено изображений: ${paths.length}`, 'success');
    } catch (err) {
      if (err.status === 401) return onAuthError();
      onNotify(err.message, 'error');
    } finally {
      setUploadingGallery(false);
      e.target.value = '';
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const payload = {
      title: form.title.trim(),
      slug: form.slug.trim(),
      category: form.category,
      client: form.client.trim(),
      year: Number(form.year) || new Date().getFullYear(),
      shortDescription: form.shortDescription.trim().slice(0, 150),
      description: {
        task: form.task.trim(),
        solution: form.solution.trim(),
        result: form.result.trim(),
      },
      cover: form.cover.trim(),
      images: form.images,
      tags: form.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      isFeatured: form.isFeatured,
    };

    setSaving(true);
    try {
      const saved = isEdit
        ? await apiFetch(`/api/projects/${initialProject.id}`, {
            method: 'PUT',
            auth: true,
            body: payload,
          })
        : await apiFetch('/api/projects', {
            method: 'POST',
            auth: true,
            body: payload,
          });
      onSaved(saved, isEdit);
    } catch (err) {
      if (err.status === 401) return onAuthError();
      setError(err.message);
      onNotify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{isEdit ? 'Редактировать работу' : 'Добавить работу'}</h2>
          <button type="button" className="btn btn-outline btn-sm" onClick={onClose}>
            ✕
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="p-title" className="form-label">
                Название *
              </label>
              <input
                id="p-title"
                className="form-input"
                required
                value={form.title}
                onChange={(e) => {
                  const val = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    title: val,
                    slug: slugTouched ? prev.slug : toSlug(val),
                  }));
                }}
              />
            </div>

            <div className="form-field">
              <label htmlFor="p-slug" className="form-label">
                Slug (URL) *
              </label>
              <input
                id="p-slug"
                className="form-input"
                required
                value={form.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setForm((prev) => ({ ...prev, slug: e.target.value }));
                }}
                placeholder="coffee-brand"
              />
            </div>

            <div className="form-field">
              <label htmlFor="p-category" className="form-label">
                Категория *
              </label>
              <select
                id="p-category"
                className="form-select"
                value={form.category}
                onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
              >
                {CATEGORY_OPTIONS.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="p-year" className="form-label">
                Год
              </label>
              <input
                id="p-year"
                type="number"
                className="form-input"
                value={form.year}
                onChange={(e) => setForm((prev) => ({ ...prev, year: e.target.value }))}
              />
            </div>

            <div className="form-field">
              <label htmlFor="p-client" className="form-label">
                Клиент
              </label>
              <input
                id="p-client"
                className="form-input"
                value={form.client}
                onChange={(e) => setForm((prev) => ({ ...prev, client: e.target.value }))}
              />
            </div>

            <div className="form-field">
              <label htmlFor="p-tags" className="form-label">
                Теги (через запятую)
              </label>
              <input
                id="p-tags"
                className="form-input"
                placeholder="айдентика, логотип, упаковка"
                value={form.tags}
                onChange={(e) => setForm((prev) => ({ ...prev, tags: e.target.value }))}
              />
            </div>

            <div className="form-field full">
              <label htmlFor="p-short" className="form-label">
                Краткое описание ({form.shortDescription.length}/150)
              </label>
              <input
                id="p-short"
                maxLength={150}
                className="form-input"
                value={form.shortDescription}
                onChange={(e) => setForm((prev) => ({ ...prev, shortDescription: e.target.value }))}
              />
            </div>

            <div className="form-field full">
              <label htmlFor="p-task" className="form-label">
                Задача
              </label>
              <textarea
                id="p-task"
                rows={2}
                className="form-textarea"
                value={form.task}
                onChange={(e) => setForm((prev) => ({ ...prev, task: e.target.value }))}
              />
            </div>

            <div className="form-field full">
              <label htmlFor="p-solution" className="form-label">
                Решение
              </label>
              <textarea
                id="p-solution"
                rows={2}
                className="form-textarea"
                value={form.solution}
                onChange={(e) => setForm((prev) => ({ ...prev, solution: e.target.value }))}
              />
            </div>

            <div className="form-field full">
              <label htmlFor="p-result" className="form-label">
                Результат
              </label>
              <textarea
                id="p-result"
                rows={2}
                className="form-textarea"
                value={form.result}
                onChange={(e) => setForm((prev) => ({ ...prev, result: e.target.value }))}
              />
            </div>

            <div className="form-field full">
              <label htmlFor="p-cover" className="form-label">
                Обложка * (загрузите файл или укажите путь)
              </label>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                <input
                  id="p-cover"
                  className="form-input"
                  style={{ flex: 1, minWidth: 220 }}
                  required
                  value={form.cover}
                  onChange={(e) => setForm((prev) => ({ ...prev, cover: e.target.value }))}
                  placeholder="/uploads/..."
                />
                <label className="btn btn-outline btn-sm">
                  {uploadingCover ? 'Загрузка…' : 'Загрузить файл'}
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp"
                    hidden
                    disabled={uploadingCover}
                    onChange={handleCoverUpload}
                  />
                </label>
              </div>
              {form.cover && (
                <div style={{ marginTop: 10 }}>
                  <img
                    src={form.cover}
                    alt="Предпросмотр обложки"
                    style={{ maxHeight: 140, borderRadius: 8, border: '1px solid var(--border)' }}
                  />
                </div>
              )}
            </div>

            <div className="form-field full">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="form-label">Галерея изображений ({form.images.length})</span>
                <label className="btn btn-outline btn-sm">
                  {uploadingGallery ? 'Загрузка…' : '+ Добавить кадры'}
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp"
                    multiple
                    hidden
                    disabled={uploadingGallery}
                    onChange={handleGalleryUpload}
                  />
                </label>
              </div>

              {form.images.length > 0 && (
                <div className="gallery-preview-grid">
                  {form.images.map((imgPath, idx) => (
                    <div key={`${imgPath}-${idx}`} className="gallery-preview-item">
                      <img src={imgPath} alt={`Кадр ${idx + 1}`} />
                      <button
                        type="button"
                        className="gallery-remove-btn"
                        aria-label="Удалить изображение из галереи"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            images: prev.images.filter((_, i) => i !== idx),
                          }))
                        }
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="form-field full">
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) => setForm((prev) => ({ ...prev, isFeatured: e.target.checked }))}
                />
                <span>Показывать в блоке «Избранные работы» на главной</span>
              </label>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 24 }}>
            <button type="button" className="btn btn-outline" onClick={onClose} disabled={saving}>
              Отмена
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Сохранение…' : isEdit ? 'Сохранить изменения' : 'Создать работу'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
