import { Link } from 'react-router-dom';
import { useStudioData } from '../hooks/useStudioData';

export default function Footer() {
  const { data } = useStudioData();
  const contacts = data?.studio?.contacts;
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link to="/" className="brand-logo" style={{ marginBottom: 12 }}>
              <span>Модуль</span>
            </Link>
            <p className="section-subtitle" style={{ margin: 0, maxWidth: '38ch' }}>
              Независимая дизайн-студия системных визуальных решений: брендинг, веб-сайты,
              интерфейсы и полиграфия.
            </p>
          </div>

          <div>
            <h3 className="footer-title">Контакты</h3>
            <ul className="footer-list">
              <li>
                <a href={`mailto:${contacts?.email || 'hello@modul.studio'}`}>
                  {contacts?.email || 'hello@modul.studio'}
                </a>
              </li>
              <li>
                <a href="tel:+73432894110">{contacts?.phone || '+7 (343) 289-41-10'}</a>
              </li>
              <li>{contacts?.address || 'г. Екатеринбург, ул. Малышева, 51, офис 408'}</li>
            </ul>
          </div>

          <div>
            <h3 className="footer-title">Соцсети и разделы</h3>
            <ul className="footer-list">
              {(contacts?.socials || [
                { name: 'Behance', url: 'https://behance.net/modul-studio-demo' },
                { name: 'Telegram', url: 'https://t.me/modul_studio_demo' },
                { name: 'VK', url: 'https://vk.com/modul_studio_demo' },
              ]).map((social) => (
                <li key={social.name}>
                  <a href={social.url} target="_blank" rel="noreferrer">
                    {social.name} ↗
                  </a>
                </li>
              ))}
              <li>
                <Link to="/admin">Панель управления</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {year} Дизайн-студия «Модуль». Все проекты и названия вымышлены.</span>
          <span>Сделано с вниманием к типографике и сеткам</span>
        </div>
      </div>
    </footer>
  );
}
