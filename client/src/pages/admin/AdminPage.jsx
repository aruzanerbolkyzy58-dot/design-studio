import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch, clearToken, getToken } from '../../api/client';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import ToastContainer from '../../components/Toast';
import AdminLogin from './AdminLogin';
import AdminProjectsTab from './AdminProjectsTab';
import AdminRequestsTab from './AdminRequestsTab';

export default function AdminPage() {
  useDocumentTitle('Панель управления', 'Администрирование работ и заявок дизайн-студии «Модуль».');

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [admin, setAdmin] = useState(null);
  const [activeTab, setActiveTab] = useState('projects');
  const [newCount, setNewCount] = useState(0);
  const [toasts, setToasts] = useState([]);

  const notify = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const handleLogout = useCallback(() => {
    clearToken();
    setAdmin(null);
  }, []);

  const fetchInitialNewCount = useCallback(async () => {
    try {
      const res = await apiFetch('/api/requests?status=new', { auth: true });
      setNewCount(res.newCount || 0);
    } catch {
      // Игнорируем, если токен недействителен — обработается в проверке
    }
  }, []);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setCheckingAuth(false);
      return;
    }

    apiFetch('/api/auth/me', { auth: true })
      .then((res) => {
        setAdmin(res.admin);
        fetchInitialNewCount();
      })
      .catch(() => {
        clearToken();
        setAdmin(null);
      })
      .finally(() => {
        setCheckingAuth(false);
      });
  }, [fetchInitialNewCount]);

  if (checkingAuth) {
    return (
      <div className="admin-shell" style={{ padding: 48, textAlign: 'center' }}>
        Проверяем сессию…
      </div>
    );
  }

  if (!admin) {
    return (
      <>
        <AdminLogin
          onSuccess={(loggedAdmin) => {
            setAdmin(loggedAdmin);
            fetchInitialNewCount();
            notify('Добро пожаловать в панель управления', 'success');
          }}
        />
        <ToastContainer
          toasts={toasts}
          onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
        />
      </>
    );
  }

  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <div className="container admin-topbar-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
            <strong style={{ fontSize: '1.05rem' }}>Модуль · Админ</strong>
            <nav className="admin-nav" aria-label="Разделы панели управления">
              <button
                type="button"
                className={`admin-tab${activeTab === 'projects' ? ' active' : ''}`}
                onClick={() => setActiveTab('projects')}
              >
                Работы
              </button>
              <button
                type="button"
                className={`admin-tab${activeTab === 'requests' ? ' active' : ''}`}
                onClick={() => setActiveTab('requests')}
              >
                <span>Заявки</span>
                {newCount > 0 && <span className="admin-badge">{newCount}</span>}
              </button>
            </nav>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: '0.85rem', color: '#a1a1aa' }}>{admin.email}</span>
            <Link to="/" className="btn btn-outline btn-sm" style={{ color: '#fff', borderColor: '#3f3f46' }}>
              На сайт ↗
            </Link>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              style={{ color: '#fff', borderColor: '#3f3f46' }}
              onClick={handleLogout}
            >
              Выйти
            </button>
          </div>
        </div>
      </header>

      <main className="admin-main">
        <div className="container">
          {activeTab === 'projects' ? (
            <AdminProjectsTab onNotify={notify} onAuthError={handleLogout} />
          ) : (
            <AdminRequestsTab
              onNewCountChange={setNewCount}
              onNotify={notify}
              onAuthError={handleLogout}
            />
          )}
        </div>
      </main>

      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}
