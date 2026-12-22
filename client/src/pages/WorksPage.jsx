import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { apiFetch } from '../api/client';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import ProjectCard from '../components/ProjectCard';

const PAGE_LIMIT = 6;

export default function WorksPage() {
  useDocumentTitle(
    'Работы — Портфолио',
    'Портфолио дизайн-студии «Модуль»: проекты по брендингу, веб-дизайну, UI/UX и графическому дизайну.'
  );

  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get('category') || 'all';

  const [categories, setCategories] = useState([]);
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [projects, setProjects] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch('/api/categories')
      .then((res) => setCategories(res || []))
      .catch(() => setCategories([]));
  }, []);

  // Дебаунс для поиска по названию и тегам
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(searchInput.trim());
    }, 280);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadProjects = useCallback(
    async ({ targetPage, append }) => {
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }
      setError('');

      try {
        const params = new URLSearchParams();
        if (activeCategory && activeCategory !== 'all') {
          params.set('category', activeCategory);
        }
        if (searchQuery) {
          params.set('q', searchQuery);
        }
        params.set('page', String(targetPage));
        params.set('limit', String(PAGE_LIMIT));

        const res = await apiFetch(`/api/projects?${params.toString()}`);
        setProjects((prev) => (append ? [...prev, ...(res.items || [])] : res.items || []));
        setHasMore(Boolean(res.hasMore));
        setPage(targetPage);
        if (activeCategory === 'all' && !searchQuery) {
          setTotalCount(res.total || 0);
        }
      } catch (err) {
        setError(err.message || 'Не удалось загрузить работы');
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [activeCategory, searchQuery]
  );

  useEffect(() => {
    loadProjects({ targetPage: 1, append: false });
  }, [loadProjects]);

  function handleCategoryChange(slug) {
    if (slug === 'all') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', slug);
    }
    setSearchParams(searchParams);
  }

  const allProjectsCount =
    categories.reduce((sum, c) => sum + (c.count || 0), 0) || totalCount;

  return (
    <section className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">Портфолио</span>
            <h1 className="section-title">Наши работы</h1>
            <p className="section-subtitle">
              Фильтруйте кейсы по направлениям или ищите по названию и тегам.
            </p>
          </div>
        </div>

        <div className="works-controls">
          <div className="tabs-row" role="tablist" aria-label="Категории работ">
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === 'all'}
              className={`tab-btn${activeCategory === 'all' ? ' active' : ''}`}
              onClick={() => handleCategoryChange('all')}
            >
              <span>Все</span>
              {allProjectsCount > 0 && <span className="tab-count">{allProjectsCount}</span>}
            </button>

            {categories.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                role="tab"
                aria-selected={activeCategory === cat.slug}
                className={`tab-btn${activeCategory === cat.slug ? ' active' : ''}`}
                onClick={() => handleCategoryChange(cat.slug)}
              >
                <span>{cat.name}</span>
                <span className="tab-count">{cat.count}</span>
              </button>
            ))}
          </div>

          <input
            type="search"
            className="search-input"
            aria-label="Поиск по названию и тегам"
            placeholder="Поиск по названию или тегам…"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="projects-grid">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div key={idx} className="skeleton-card">
                <div className="skeleton-media" />
                <div className="skeleton-line" />
                <div className="skeleton-line short" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="state-box">
            <p style={{ marginTop: 0, fontWeight: 700 }}>{error}</p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => loadProjects({ targetPage: 1, append: false })}
            >
              Повторить
            </button>
          </div>
        ) : projects.length === 0 ? (
          <div className="state-box">
            <h2 style={{ marginTop: 0 }}>Ничего не найдено</h2>
            <p className="section-subtitle" style={{ margin: '0 auto 20px' }}>
              Попробуйте изменить поисковый запрос или выбрать другую категорию.
            </p>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                setSearchInput('');
                handleCategoryChange('all');
              }}
            >
              Сбросить фильтры
            </button>
          </div>
        ) : (
          <>
            <div className="projects-grid">
              {projects.map((project, idx) => (
                <ProjectCard key={project.id} project={project} lazy={idx >= 3} />
              ))}
            </div>

            {hasMore && (
              <div style={{ textAlign: 'center', marginTop: 36 }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  disabled={loadingMore}
                  onClick={() => loadProjects({ targetPage: page + 1, append: true })}
                >
                  {loadingMore ? 'Загружаем…' : 'Показать ещё'}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
