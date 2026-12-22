import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiFetch } from '../api/client';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import Lightbox from '../components/Lightbox';
import ProjectCard from '../components/ProjectCard';
import NotFoundPage from './NotFoundPage';

export default function WorkDetailPage() {
  const { slug } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState('');
  const [lightboxIndex, setLightboxIndex] = useState(null);

  useDocumentTitle(
    project ? `${project.title} — Работы` : 'Проект',
    project ? project.shortDescription : 'Кейс дизайн-студии «Модуль».'
  );

  useEffect(() => {
    let active = true;
    setLoading(true);
    setNotFound(false);
    setError('');
    setLightboxIndex(null);

    apiFetch(`/api/projects/${slug}`)
      .then((res) => {
        if (active) setProject(res);
      })
      .catch((err) => {
        if (!active) return;
        if (err.status === 404) {
          setNotFound(true);
        } else {
          setError(err.message);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <section className="section">
        <div className="container">
          <div className="skeleton-card">
            <div className="skeleton-media" />
            <div className="skeleton-line" />
            <div className="skeleton-line short" />
          </div>
        </div>
      </section>
    );
  }

  if (notFound) {
    return <NotFoundPage />;
  }

  if (error || !project) {
    return (
      <section className="section">
        <div className="container">
          <div className="state-box">
            <p>{error || 'Не удалось загрузить проект'}</p>
            <Link to="/works" className="btn btn-outline">
              Вернуться к работам
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const galleryImages = project.images?.length ? project.images : [project.cover];

  return (
    <section className="section">
      <div className="container">
        <div style={{ marginBottom: 20 }}>
          <Link to="/works" style={{ color: 'var(--ink-secondary)', fontWeight: 600 }}>
            ← Все работы
          </Link>
        </div>

        <div className="work-hero">
          <div>
            <span className="section-eyebrow">{project.category}</span>
            <h1 className="section-title" style={{ marginBottom: 14 }}>
              {project.title}
            </h1>
            <p className="section-subtitle" style={{ fontSize: '1.1rem' }}>
              {project.shortDescription}
            </p>
          </div>

          <div className="work-meta-card">
            <div className="work-meta-item">
              <span>Клиент</span>
              <strong>{project.client || 'Коммерческий проект'}</strong>
            </div>
            <div className="work-meta-item">
              <span>Год</span>
              <strong>{project.year}</strong>
            </div>
            <div className="work-meta-item">
              <span>Направление</span>
              <strong>{project.category}</strong>
            </div>
            {project.tags?.length > 0 && (
              <div className="work-meta-item">
                <span>Теги</span>
                <div className="tags-list" style={{ marginTop: 6 }}>
                  {project.tags.map((tag) => (
                    <span key={tag} className="tag-pill">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="work-cover-wrap">
          <img src={project.cover} alt={project.title} />
        </div>

        <div className="work-story-grid">
          <div className="story-block">
            <h2>Задача</h2>
            <p>{project.description?.task || 'Описание задачи готовится.'}</p>
          </div>
          <div className="story-block">
            <h2>Решение</h2>
            <p>{project.description?.solution || 'Описание решения готовится.'}</p>
          </div>
          <div className="story-block">
            <h2>Результат</h2>
            <p>{project.description?.result || 'Итоговые показатели проекта.'}</p>
          </div>
        </div>

        <h2 style={{ marginBottom: 18 }}>Галерея проекта</h2>
        <div className="gallery-grid">
          {galleryImages.map((imgUrl, index) => (
            <button
              key={imgUrl}
              type="button"
              className="gallery-item"
              aria-label={`Открыть изображение ${index + 1} в полном размере`}
              onClick={() => setLightboxIndex(index)}
            >
              <img
                src={imgUrl}
                alt={`${project.title} — изображение ${index + 1}`}
                loading="lazy"
              />
            </button>
          ))}
        </div>

        <div className="prev-next-nav">
          <div>
            {project.prev && (
              <Link to={`/works/${project.prev.slug}`} className="btn btn-outline">
                ← {project.prev.title}
              </Link>
            )}
          </div>
          <div>
            {project.next && (
              <Link to={`/works/${project.next.slug}`} className="btn btn-outline">
                {project.next.title} →
              </Link>
            )}
          </div>
        </div>

        {project.related?.length > 0 && (
          <div>
            <h2 style={{ marginBottom: 22 }}>Другие работы</h2>
            <div className="projects-grid">
              {project.related.map((item) => (
                <ProjectCard key={item.id} project={item} lazy />
              ))}
            </div>
          </div>
        )}
      </div>

      <Lightbox
        images={galleryImages}
        activeIndex={lightboxIndex}
        title={project.title}
        onClose={() => setLightboxIndex(null)}
        onChange={setLightboxIndex}
      />
    </section>
  );
}
