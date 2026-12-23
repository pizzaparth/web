import { Link, useParams } from "react-router-dom";
import FourierPortrait from "../components/FourierPortrait";
import ProjectArt from "../components/ProjectArt";
import { useContent } from "../content";
import NotFound from "./NotFound";

export default function Project() {
  const { slug } = useParams();
  const { projects } = useContent();
  const i = projects.findIndex((p) => p.slug === slug);
  if (i < 0) return <NotFound />;
  const project = projects[i];
  const next = projects[(i + 1) % projects.length];

  return (
    <div className="wrap page">
      <title>{`${project.name} | Parth Pancholi`}</title>
      <article className="panel panel-wide">
        <Link to="/projects">All projects</Link>
        <h1>{project.name}</h1>
        <p className="lead">{project.line}</p>
        {(project.live || project.repo) && (
          <p className="row">
            {project.live && (
              <a href={project.live} className="button">
                Open the live site
              </a>
            )}
            {project.repo && (
              <a href={project.repo} className={project.live ? undefined : "button"}>
                View code on GitHub
              </a>
            )}
          </p>
        )}

        {slug === "fourier" ? (
          <div className="toy">
            <FourierPortrait />
          </div>
        ) : (
          <ProjectArt project={project} />
        )}

        <div className="project-body">
          <div className="prose">
            {project.body.map(({ heading, text }) => (
              <section key={heading}>
                <h2>{heading}</h2>
                <p>{text}</p>
              </section>
            ))}
          </div>
          <dl className="facts">
            <div>
              <dt>Year</dt>
              <dd>{project.year}</dd>
            </div>
            <div>
              <dt>Type</dt>
              <dd>{project.kind}</dd>
            </div>
            <div>
              <dt>Built with</dt>
              <dd>{project.stack.join(", ")}</dd>
            </div>
          </dl>
        </div>
      </article>

      <Link to={`/projects/${next.slug}`} className="panel panel-wide next">
        <span className="quiet">Next project</span>
        <strong>{next.name}</strong>
        <span>{next.line}</span>
      </Link>
    </div>
  );
}
