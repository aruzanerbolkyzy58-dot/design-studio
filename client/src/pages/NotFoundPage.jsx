import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function NotFoundPage() {
  useDocumentTitle('Страница не найдена (404)', 'Запрашиваемая страница не найдена.');

  return (
    <section className="section">
      <div className="container">
        <div className="state-box" style={{ padding: '64px 24px' }}>
          <span className="section-eyebrow">Ошибка 404</span>
          <h1 className="section-title" style={{ marginBottom: 12 }}>
            Страница не найдена
          </h1>
          <p className="section-subtitle" style={{ margin: '0 auto 28px' }}>
            Возможно, адрес был изменён или страница была удалена. Вернитесь на главную или
            посмотрите наше портфолио.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
            <Link to="/" className="btn btn-primary">
              На главную
            </Link>
            <Link to="/works" className="btn btn-outline">
              Смотреть работы
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
