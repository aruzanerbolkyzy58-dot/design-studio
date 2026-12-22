import { Link } from 'react-router-dom';

export default function ProjectCard({ project, lazy = true }) {
  return (
    <Link to={`/works/${project.slug}`} className="project-card">
      <div className="project-card-media">
        <img
          src={project.cover}
          alt={`${project.title} — ${project.category}`}
          loading={lazy ? 'lazy' : 'eager'}
        />
      </div>
      <div className="project-card-body">
        <div className="project-card-meta">
          <span>{project.category}</span>
          <span>{project.year}</span>
        </div>
        <h3 className="project-card-title">{project.title}</h3>
        {project.shortDescription && (
          <p className="project-card-desc">{project.shortDescription}</p>
        )}
      </div>
    </Link>
  );
}
