import { useSearchParams } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useStudioData } from '../hooks/useStudioData';
import ContactForm from '../components/ContactForm';

export default function ContactsPage() {
  useDocumentTitle(
    'Контакты',
    'Свяжитесь с дизайн-студией «Модуль»: адрес в Екатеринбурге, телефон, почта и форма заявки на проект.'
  );

  const [searchParams] = useSearchParams();
  const initialService = searchParams.get('service') || '';

  const { data } = useStudioData();
  const contacts = data?.studio?.contacts;
  const services = data?.services || [];
  const budgetOptions = data?.budgetOptions || [];

  return (
    <section className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">Контакты</span>
            <h1 className="section-title">Давайте обсудим ваш проект</h1>
            <p className="section-subtitle">
              Отвечаем на заявки в течение рабочего дня. Можем встретиться в офисе или созвониться
              онлайн.
            </p>
          </div>
        </div>

        <div className="contacts-grid">
          <div style={{ display: 'grid', gap: 20 }}>
            <div className="work-meta-card">
              <div className="work-meta-item">
                <span>Электронная почта</span>
                <strong>
                  <a href={`mailto:${contacts?.email || 'hello@modul.studio'}`}>
                    {contacts?.email || 'hello@modul.studio'}
                  </a>
                </strong>
              </div>
              <div className="work-meta-item">
                <span>Телефон</span>
                <strong>
                  <a href="tel:+73432894110">{contacts?.phone || '+7 (343) 289-41-10'}</a>
                </strong>
              </div>
              <div className="work-meta-item">
                <span>Адрес студии</span>
                <strong>{contacts?.address || 'г. Екатеринбург, ул. Малышева, 51, офис 408'}</strong>
              </div>
              <div className="work-meta-item">
                <span>График работы</span>
                <strong>{contacts?.schedule || 'Пн–Пт, 10:00 – 19:00'}</strong>
              </div>
            </div>

            <div className="work-cover-wrap" style={{ marginBottom: 0 }}>
              <img
                src={contacts?.mapImage || '/images/studio-map.webp'}
                alt="Схема расположения офиса дизайн-студии Модуль на ул. Малышева, 51"
                loading="lazy"
              />
            </div>
          </div>

          <div id="brief">
            <ContactForm
              services={services}
              budgetOptions={budgetOptions}
              initialService={initialService}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
