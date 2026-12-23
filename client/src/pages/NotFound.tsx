import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="wrap page">
      <title>Page not found | Parth Pancholi</title>
      <section className="panel">
        <h1>No path here</h1>
        <p className="lead">This page does not exist. The link may be old.</p>
        <p className="row">
          <Link to="/" className="button">
            Go to the home page
          </Link>
          <Link to="/projects">See all projects</Link>
        </p>
      </section>
    </div>
  );
}
