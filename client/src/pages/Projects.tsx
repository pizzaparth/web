import { useState } from "react";
import { Link } from "react-router-dom";
import { kinds, type Kind } from "../../../shared/content";
import { useContent } from "../content";

export default function Projects() {
  const { projects, alsoBuilt } = useContent();
  const [kind, setKind] = useState<Kind | null>(null);
  const shown = projects.filter((p) => !kind || p.kind === kind);

  return (
    <div className="wrap page">
      <title>Projects | Parth Pancholi</title>
      <section className="panel panel-wide" aria-labelledby="title">
        <h1 id="title">Projects</h1>
        <div className="filters" role="group" aria-label="Filter projects">
          <button type="button" aria-pressed={!kind} onClick={() => setKind(null)}>
            All
          </button>
          {kinds.map((k) => (
            <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)}>
              {k}
            </button>
          ))}
        </div>
        <p className="visually-hidden" role="status">
          {shown.length} projects shown
        </p>
        <ul className="index">
          {shown.map((p) => (
            <li key={p.slug}>
              <Link to={`/projects/${p.slug}`}>
                <span className="index-name">{p.name}</span>
                <span>{p.line}</span>
                <span className="index-kind quiet">{p.kind}</span>
              </Link>
            </li>
          ))}
        </ul>
        <h2>Smaller experiments</h2>
        <ul className="also">
          {alsoBuilt.map((item) => (
            <li key={item.name}>
              <a href={item.repo}>{item.name}</a>
              <span>{item.line}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
