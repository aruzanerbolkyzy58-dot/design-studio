import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../api/client';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useStudioData } from '../hooks/useStudioData';
import ProjectCard from '../components/ProjectCard';
import AnimatedCounter from '../components/AnimatedCounter';

const PROCESS_STEPS = [
  {
    num: '01',
    title: 'Бриф',
    text: 'Изучаем продукт, аудиторию и бизнес-цели. Фиксируем задачи, метрики успеха и ограничения.',
  },
  {
    num: '02',
    title: 'Концепция',
    text: 'Формулируем визуальную гипотезу, собираем структуру прототипа и определяем характер бренда.',
  },
  {
    num: '03',
    title: 'Дизайн',
    text: 'Прорабатываем макеты, дизайн-систему, иллюстрации и адаптивные состояния для всех экранов.',
  },
  {
    num: '04',
    title: 'Запуск',
    text: 'Готовим гайдлайны или передаём проект в разработку, сопровождаем публикацию и первые тесты.',
  },
];

export default function HomePage() {
  useDocumentTitle(
    'Главная — Дизайн-студия Модуль',
    'Дизайн-студия «Модуль»: брендинг, веб-дизайн, UI/UX и графический дизайн. Портфолио проектов и заказ дизайна.'
  );

  const { data: studioData } = useStudioData();
  const [featured, setFeatured] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch('/api/projects?featured=true&limit=6')
      .then((res) => {
        if (active) setFeatured(res.items || []);
      })
      .catch(() => {
        if (active) setFeatured([]);
      })
      .finally(() => {
        if (active) setLoadingProjects(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const services = (studioData?.services || []).slice(0, 4);
  const stats = studioData?.studio?.stats || [];

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="section-eyebrow">Дизайн-студия «Модуль»</span>
            <h1 className="hero-title">Проектируем бренды и цифровые продукты, которые работают</h1>
            <p className="hero-subtitle">
              Соединяем ясную типографику, модульные сетки и инженерный подход: от логотипа и
              упаковки до сложных веб-сервисов.
            </p>
            <div className="hero-actions">
              <Link to="/works" className="btn btn-primary">
                Смотреть работы
              </Link>
              <Link to="/contacts#brief" className="btn btn-outline">
                Обсудить проект
              </Link>
            </div>
          </div>

          <div className="hero-visual" aria-hidden="true">
            <div className="hero-orbit" />
            <div style={{ position: 'relative', zIndex: 1 }}>
              <span style={{ fontSize: '0.82rem', color: '#cbd5e1', letterSpacing: '0.08em' }}>
                СИСТЕМНЫЙ ПОДХОД
              </span>
              <h2 style={{ margin: '8px 0 0', fontSize: '1.6rem', lineHeight: 1.2 }}>
                Брендинг · Веб · UI/UX · Графика
              </h2>
            </div>

            <div className="hero-visual-grid">
              <div className="hero-chip">
                <strong>64+</strong>
                <span>реализованных кейсов</span>
              </div>
              <div className="hero-chip">
                <strong>4–8 нед.</strong>
                <span>средний срок запуска</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">Портфолио</span>
              <h2 className="section-title">Избранные работы</h2>
              <p className="section-subtitle">
                Проекты, в которых мы выстроили целостный образ и измеримый пользовательский опыт.
              </p>
            </div>
            <Link to="/works" className="btn btn-outline">
              Все работы →
            </Link>
          </div>

          {loadingProjects ? (
            <div className="projects-grid">
              {[1, 2, 3].map((item) => (
                <div key={item} className="skeleton-card">
                  <div className="skeleton-media" />
                  <div className="skeleton-line" />
                  <div className="skeleton-line short" />
                </div>
              ))}
            </div>
          ) : (
            <div className="projects-grid">
              {featured.map((project, idx) => (
                <ProjectCard key={project.id} project={project} lazy={idx >= 3} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">Компетенции</span>
              <h2 className="section-title">Чем мы помогаем бизнесу</h2>
            </div>
            <Link to="/services" className="btn btn-outline">
              Все услуги →
            </Link>
          </div>

          <div className="services-grid">
            {services.map((srv) => (
              <article key={srv.id} className="service-card">
                <div>
                  <h3>{srv.title}</h3>
                  <p>{srv.description}</p>
                </div>
                <div className="service-footer">
                  <div>
                    <div className="service-price">{srv.priceFrom}</div>
                    <div className="service-duration">Срок: {srv.duration}</div>
                  </div>
                  <Link
                    to={`/contacts?service=${encodeURIComponent(srv.title)}#brief`}
                    className="btn btn-outline btn-sm"
                  >
                    Заказать
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {stats.length > 0 && (
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="container">
            <div className="stats-band">
              {stats.map((stat) => (
                <div key={stat.label}>
                  <div className="stat-value">
                    <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                  </div>
                  <div className="stat-label">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">Процесс</span>
              <h2 className="section-title">Как строится работа</h2>
            </div>
          </div>

          <div className="steps-grid">
            {PROCESS_STEPS.map((step) => (
              <div key={step.num} className="step-card">
                <span className="step-num">{step.num}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="cta-box">
            <div>
              <h2>Есть задача по брендингу или цифровым продуктам?</h2>
              <p>
                Опишите проект в коротком брифе — предложим формат работы, команду и прозрачную
                оценку.
              </p>
            </div>
            <Link to="/contacts#brief" className="btn btn-primary">
              Обсудить проект
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
