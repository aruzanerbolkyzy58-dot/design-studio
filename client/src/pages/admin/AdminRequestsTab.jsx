import { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '../../api/client';
import ConfirmModal from '../../components/ConfirmModal';

const STATUS_LABELS = {
  new: 'Новая',
  in_progress: 'В работе',
  done: 'Завершена',
};

function formatDate(iso) {
  if (!iso) return '—';
  const date = new Date(iso.endsWith('Z') ? iso : `${iso.replace(' ', 'T')}Z`);
  return Number.isNaN(date.getTime())
    ? iso
    : date.toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' });
}

export default function AdminRequestsTab({ onNewCountChange, onNotify, onAuthError }) {
  const [requests, setRequests] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const [selectedRequest, setSelectedRequest] = useState(null);
  const [deletingRequest, setDeletingRequest] = useState(null);
  const [deletingBusy, setDeletingBusy] = useState(false);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') {
        params.set('status', statusFilter);
      }
      const res = await apiFetch(`/api/requests?${params.toString()}`, { auth: true });
      setRequests(res.items || []);
      onNewCountChange(res.newCount || 0);
    } catch (err) {
      if (err.status === 401) return onAuthError();
      onNotify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, onNewCountChange, onNotify, onAuthError]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  async function handleStatusChange(reqId, nextStatus) {
    try {
      const updated = await apiFetch(`/api/requests/${reqId}`, {
        method: 'PATCH',
        auth: true,
        body: { status: nextStatus },
      });
      setRequests((prev) => prev.map((r) => (r.id === reqId ? updated : r)));
      if (selectedRequest?.id === reqId) {
        setSelectedRequest(updated);
      }
      onNotify(`Статус обновлён: ${STATUS_LABELS[nextStatus]}`, 'success');
      // Обновляем точный счётчик новых заявок
      const fresh = await apiFetch('/api/requests', { auth: true });
      onNewCountChange(fresh.newCount || 0);
    } catch (err) {
      if (err.status === 401) return onAuthError();
      onNotify(err.message, 'error');
    }
  }

  async function confirmDelete() {
    if (!deletingRequest) return;
    setDeletingBusy(true);
    try {
      await apiFetch(`/api/requests/${deletingRequest.id}`, {
        method: 'DELETE',
        auth: true,
      });
      setRequests((prev) => prev.filter((r) => r.id !== deletingRequest.id));
      if (selectedRequest?.id === deletingRequest.id) {
        setSelectedRequest(null);
      }
      onNotify('Заявка удалена', 'success');
      setDeletingRequest(null);
      const fresh = await apiFetch('/api/requests', { auth: true });
      onNewCountChange(fresh.newCount || 0);
    } catch (err) {
      if (err.status === 401) return onAuthError();
      onNotify(err.message, 'error');
    } finally {
      setDeletingBusy(false);
    }
  }

  return (
    <div>
      <div className="admin-toolbar">
        <div className="tabs-row">
          {[
            { value: 'all', label: 'Все' },
            { value: 'new', label: 'Новые' },
            { value: 'in_progress', label: 'В работе' },
            { value: 'done', label: 'Завершены' },
          ].map((tab) => (
            <button
              key={tab.value}
              type="button"
              className={`tab-btn${statusFilter === tab.value ? ' active' : ''}`}
              onClick={() => setStatusFilter(tab.value)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="state-box">Загружаем заявки…</div>
      ) : requests.length === 0 ? (
        <div className="state-box">Заявок с выбранным статусом нет.</div>
      ) : (
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Дата</th>
                <th>Имя</th>
                <th>Email</th>
                <th>Услуга</th>
                <th>Бюджет</th>
                <th>Статус</th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((item) => (
                <tr
                  key={item.id}
                  className="clickable"
                  onClick={() => setSelectedRequest(item)}
                >
                  <td>{formatDate(item.createdAt)}</td>
                  <td>
                    <strong>{item.name}</strong>
                  </td>
                  <td>{item.email}</td>
                  <td>{item.service || '—'}</td>
                  <td>{item.budget || '—'}</td>
                  <td onClick={(e) => e.stopPropagation()}>
                    <select
                      aria-label={`Статус заявки от ${item.name}`}
                      className="form-select"
                      style={{ padding: '6px 10px', width: 'auto' }}
                      value={item.status}
                      onChange={(e) => handleStatusChange(item.id, e.target.value)}
                    >
                      <option value="new">Новая</option>
                      <option value="in_progress">В работе</option>
                      <option value="done">Завершена</option>
                    </select>
                  </td>
                  <td onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      style={{ color: 'var(--danger)' }}
                      onClick={() => setDeletingRequest(item)}
                    >
                      Удалить
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedRequest && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={() => setSelectedRequest(null)}>
          <div className="modal-card narrow" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Заявка #{selectedRequest.id}</h2>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setSelectedRequest(null)}
              >
                ✕
              </button>
            </div>

            <div style={{ display: 'grid', gap: 12 }}>
              <div>
                <strong>От:</strong> {selectedRequest.name} ({selectedRequest.email})
              </div>
              {selectedRequest.phone && (
                <div>
                  <strong>Телефон:</strong> {selectedRequest.phone}
                </div>
              )}
              <div>
                <strong>Услуга:</strong> {selectedRequest.service || 'Не указана'}
              </div>
              <div>
                <strong>Бюджет:</strong> {selectedRequest.budget || 'Не указан'}
              </div>
              <div>
                <strong>Статус:</strong>{' '}
                <span className={`status-pill status-${selectedRequest.status}`}>
                  {STATUS_LABELS[selectedRequest.status]}
                </span>
              </div>
              <div>
                <strong>Сообщение:</strong>
                <p
                  style={{
                    margin: '8px 0 0',
                    padding: 14,
                    borderRadius: 8,
                    background: 'var(--bg)',
                    border: '1px solid var(--border)',
                    whiteSpace: 'pre-wrap',
                  }}
                >
                  {selectedRequest.message}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deletingRequest)}
        title="Удалить заявку?"
        message={
          deletingRequest
            ? `Заявка от ${deletingRequest.name} будет удалена без возможности восстановления.`
            : ''
        }
        busy={deletingBusy}
        onCancel={() => setDeletingRequest(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
