import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useStudioData } from '../hooks/useStudioData';

export default function AboutPage() {
  useDocumentTitle(
    'О студии',
    'История дизайн-студии «Модуль», наш подход к работе и команда специалистов.'
  );

  const { data, loading } = useStudioData();
  const studio = data?.studio;
  const team = data?.team || [];

  return (
    <section className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">О студии</span>
            <h1 className="section-title">Системный дизайн без лишнего шума</h1>
          </div>
        </div>

        {loading || !studio ? (
          <div className="state-box">Загружаем информацию о студии…</div>
        ) : (
          <>
            <div className="story-block" style={{ marginBottom: 36 }}>
              <h2>История</h2>
              {studio.history.map((paragraph) => (
                <p key={paragraph} style={{ marginTop: 10 }}>
                  {paragraph}
                </p>
              ))}
            </div>

            <h2 style={{ marginBottom: 18 }}>Наш подход</h2>
            <div className="work-story-grid" style={{ marginBottom: 56 }}>
              {studio.approach.map((item, idx) => (
                <div key={item.title} className="story-block">
                  <span className="step-num">0{idx + 1}</span>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </div>
              ))}
            </div>

            <div className="section-header">
              <div>
                <span className="section-eyebrow">Команда</span>
                <h2 className="section-title">Люди, которые делают проекты</h2>
              </div>
              <Link to="/contacts#brief" className="btn btn-primary">
                Познакомиться и обсудить задачу
              </Link>
            </div>

            <div className="team-grid">
              {team.map((member) => (
                <article key={member.id} className="team-card">
                  <img src={member.photo} alt={`${member.name} — ${member.role}`} loading="lazy" />
                  <div className="team-card-body">
                    <h3>{member.name}</h3>
                    <div className="team-role">{member.role}</div>
                    <p style={{ margin: 0, color: 'var(--ink-secondary)', fontSize: '0.92rem' }}>
                      {member.bio}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
