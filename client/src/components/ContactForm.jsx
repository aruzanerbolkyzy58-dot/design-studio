import { useEffect, useState } from 'react';
import { apiFetch } from '../api/client';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ContactForm({ services = [], budgetOptions = [], initialService = '' }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    service: initialService || services[0]?.title || '',
    budget: budgetOptions[1] || budgetOptions[0] || '',
    message: '',
    consent: false,
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      service: initialService || prev.service || services[0]?.title || '',
      budget: prev.budget || budgetOptions[1] || budgetOptions[0] || '',
    }));
  }, [initialService, services, budgetOptions]);

  function validate() {
    const nextErrors = {};
    if (!form.name.trim()) {
      nextErrors.name = 'Укажите ваше имя';
    }
    if (!form.email.trim()) {
      nextErrors.email = 'Укажите email для связи';
    } else if (!EMAIL_REGEX.test(form.email.trim())) {
      nextErrors.email = 'Введите корректный email (например, name@example.com)';
    }
    if (form.message.trim().length < 10) {
      nextErrors.message = 'Опишите задачу подробнее (минимум 10 символов)';
    }
    if (!form.consent) {
      nextErrors.consent = 'Необходимо согласие на обработку персональных данных';
    }
    return nextErrors;
  }

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (serverError) setServerError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSuccessMessage('');
    setServerError('');

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    try {
      await apiFetch('/api/requests', {
        method: 'POST',
        body: {
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          service: form.service,
          budget: form.budget,
          message: form.message.trim(),
        },
      });

      setSuccessMessage('Спасибо! Мы свяжемся с вами в течение дня');
      setForm({
        name: '',
        email: '',
        phone: '',
        service: initialService || services[0]?.title || '',
        budget: budgetOptions[1] || budgetOptions[0] || '',
        message: '',
        consent: false,
      });
      setErrors({});
    } catch (err) {
      // При ошибке сервера введённые данные сохраняются
      setServerError(err.message);
      if (err.field) {
        setErrors((prev) => ({ ...prev, [err.field]: err.message }));
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="form-card" onSubmit={handleSubmit} noValidate>
      <h2 style={{ marginTop: 0, marginBottom: 8 }}>Обсудить проект</h2>
      <p className="section-subtitle" style={{ marginTop: 0, marginBottom: 22 }}>
        Расскажите о задаче — мы подготовим оценку по срокам и стоимости.
      </p>

      {successMessage && (
        <div className="alert alert-success" role="status">
          {successMessage}
        </div>
      )}
      {serverError && (
        <div className="alert alert-error" role="alert">
          {serverError}
        </div>
      )}

      <div className="form-grid">
        <div className="form-field">
          <label htmlFor="req-name" className="form-label">
            Имя *
          </label>
          <input
            id="req-name"
            type="text"
            className={`form-input${errors.name ? ' error' : ''}`}
            placeholder="Алексей Петров"
            value={form.name}
            onChange={(e) => handleChange('name', e.target.value)}
          />
          {errors.name && <span className="field-error">{errors.name}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="req-email" className="form-label">
            Email *
          </label>
          <input
            id="req-email"
            type="email"
            className={`form-input${errors.email ? ' error' : ''}`}
            placeholder="name@company.ru"
            value={form.email}
            onChange={(e) => handleChange('email', e.target.value)}
          />
          {errors.email && <span className="field-error">{errors.email}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="req-phone" className="form-label">
            Телефон (необязательно)
          </label>
          <input
            id="req-phone"
            type="tel"
            className="form-input"
            placeholder="+7 (900) 000-00-00"
            value={form.phone}
            onChange={(e) => handleChange('phone', e.target.value)}
          />
        </div>

        <div className="form-field">
          <label htmlFor="req-service" className="form-label">
            Услуга
          </label>
          <select
            id="req-service"
            className="form-select"
            value={form.service}
            onChange={(e) => handleChange('service', e.target.value)}
          >
            {services.map((srv) => (
              <option key={srv.id} value={srv.title}>
                {srv.title}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field full">
          <label htmlFor="req-budget" className="form-label">
            Ориентировочный бюджет
          </label>
          <select
            id="req-budget"
            className="form-select"
            value={form.budget}
            onChange={(e) => handleChange('budget', e.target.value)}
          >
            {budgetOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field full">
          <label htmlFor="req-message" className="form-label">
            Описание задачи *
          </label>
          <textarea
            id="req-message"
            rows={4}
            className={`form-textarea${errors.message ? ' error' : ''}`}
            placeholder="Кратко опишите продукт, цели и желаемые сроки..."
            value={form.message}
            onChange={(e) => handleChange('message', e.target.value)}
          />
          {errors.message && <span className="field-error">{errors.message}</span>}
        </div>

        <div className="form-field full">
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={form.consent}
              onChange={(e) => handleChange('consent', e.target.checked)}
            />
            <span>Я согласен(а) на обработку персональных данных для ответа на заявку</span>
          </label>
          {errors.consent && <span className="field-error">{errors.consent}</span>}
        </div>

        <div className="form-field full">
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Отправляем заявку…' : 'Отправить заявку'}
          </button>
        </div>
      </div>
    </form>
  );
}
