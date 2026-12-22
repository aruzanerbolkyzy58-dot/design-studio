import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/', label: 'Главная', end: true },
  { to: '/works', label: 'Работы' },
  { to: '/services', label: 'Услуги' },
  { to: '/about', label: 'О студии' },
  { to: '/contacts', label: 'Контакты' },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link to="/" className="brand-logo" aria-label="Дизайн-студия Модуль — на главную">
          <svg width="32" height="32" viewBox="0 0 64 64" aria-hidden="true">
            <rect width="64" height="64" rx="14" fill="#141416" />
            <rect x="14" y="14" width="16" height="16" rx="3" fill="#F8F7F4" />
            <rect x="34" y="14" width="16" height="16" rx="8" fill="#E11D48" />
            <rect x="14" y="34" width="16" height="16" rx="3" fill="#F8F7F4" />
            <rect x="34" y="34" width="16" height="16" rx="3" fill="#F8F7F4" />
          </svg>
          <span>Модуль</span>
        </Link>

        <nav className="nav-links" aria-label="Основная навигация">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="header-actions">
          <Link to="/contacts#brief" className="btn btn-dark btn-sm header-cta">
            Обсудить проект
          </Link>
          <button
            type="button"
            className="burger-btn"
            aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>

      <nav className={`mobile-menu${menuOpen ? ' open' : ''}`} aria-label="Мобильное меню">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            {item.label}
          </NavLink>
        ))}
        <Link to="/contacts#brief" className="btn btn-primary" style={{ marginTop: 8 }}>
          Обсудить проект
        </Link>
      </nav>
    </header>
  );
}
