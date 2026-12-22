import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useStudioData } from '../hooks/useStudioData';

export default function ServicesPage() {
  useDocumentTitle(
    'Услуги',
    'Услуги дизайн-студии «Модуль»: брендинг, веб-сайты, UI/UX-проектирование, упаковка и дизайн-поддержка.'
  );

  const { data, loading } = useStudioData();
  const services = data?.services || [];

  return (
    <section className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">Услуги</span>
            <h1 className="section-title">Что мы делаем и сколько это стоит</h1>
            <p className="section-subtitle">
              Работаем по прозрачным этапам и фиксированной оценке. Выберите направление, чтобы
              перейти к оформлению заявки.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="state-box">Загружаем услуги…</div>
        ) : (
          <div className="services-grid">
            {services.map((srv) => (
              <article key={srv.id} className="service-card">
                <div>
                  <h2>{srv.title}</h2>
                  <p>{srv.description}</p>
                  {srv.includes?.length > 0 && (
                    <ul className="service-includes">
                      {srv.includes.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="service-footer">
                  <div>
                    <div className="service-price">{srv.priceFrom}</div>
                    <div className="service-duration">Срок: {srv.duration}</div>
                  </div>
                  <Link
                    to={`/contacts?service=${encodeURIComponent(srv.title)}#brief`}
                    className="btn btn-primary btn-sm"
                  >
                    Заказать
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
