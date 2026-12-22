import { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch, setToken } from '../../api/client';

export default function AdminLogin({ onSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: { email: email.trim(), password },
      });
      setToken(res.token);
      onSuccess(res.admin);
    } catch (err) {
      setError(err.message || 'Неверный email или пароль');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="admin-shell" style={{ display: 'flex', alignItems: 'center', minHeight: '100vh' }}>
      <div className="container" style={{ maxWidth: 440 }}>
        <form className="form-card" onSubmit={handleSubmit}>
          <span className="section-eyebrow">Панель управления</span>
          <h1 style={{ margin: '0 0 8px', fontSize: '1.6rem' }}>Вход для администратора</h1>
          <p className="section-subtitle" style={{ marginTop: 0, marginBottom: 22 }}>
            Введите данные учётной записи студии «Модуль».
          </p>

          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}

          <div className="form-field" style={{ marginBottom: 16 }}>
            <label htmlFor="admin-email" className="form-label">
              Email
            </label>
            <input
              id="admin-email"
              type="email"
              className="form-input"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@modul.studio"
            />
          </div>

          <div className="form-field" style={{ marginBottom: 22 }}>
            <label htmlFor="admin-password" className="form-label">
              Пароль
            </label>
            <input
              id="admin-password"
              type="password"
              className="form-input"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Выполняется вход…' : 'Войти'}
          </button>

          <div style={{ textAlign: 'center', marginTop: 18 }}>
            <Link to="/" style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)' }}>
              ← Вернуться на сайт
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
