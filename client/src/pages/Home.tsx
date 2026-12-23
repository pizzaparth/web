import { Link } from "react-router-dom";
import { hasApi } from "../api";
import ContactForm from "../components/ContactForm";
import Copy from "../components/Copy";
import ProjectArt from "../components/ProjectArt";
import { useContent } from "../content";
import styles from "./Home.module.css";

const FEATURED = ["rivet", "urbanfix", "suryastra", "state"];

export default function Home() {
  const { profile, skills, experience, education, awards, projects, questions } = useContent();
  const featured = FEATURED.flatMap((slug) => projects.filter((p) => p.slug === slug));

  return (
    <>
      <title>Parth Pancholi</title>

      <section className={`wrap ${styles.hero}`} aria-labelledby="name">
        <h1 id="name">
          Parth <br />
          Pancholi
        </h1>
        <p className={styles.intro}>{profile.intro}</p>
        <p className="row no-print">
          <Link to="/#projects" className="button">
            See projects
          </Link>
          <Link to="/#contact" className="button button-light">
            Write to me
          </Link>
        </p>
        <p className="print-only">
          {profile.email}, {profile.github.replace("https://", "")},{" "}
          {profile.linkedin.replace("https://", "")}
        </p>
      </section>

      <div className={`wrap ${styles.walk}`}>
        <section id="about" className={`panel ${styles.about}`} aria-labelledby="about-title">
          <img
            className={styles.portrait}
            src="/portrait-disc.webp"
            alt="Parth Pancholi, smiling, in a black T-shirt"
            width={1000}
            height={1000}
          />
          <h2 id="about-title">About</h2>
          <p className="lead">{profile.about}</p>
          <dl className={styles.skills}>
            {skills.map(({ group, items }) => (
              <div key={group}>
                <dt>{group}</dt>
                <dd>{items}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="experience" className="panel panel-right" aria-labelledby="experience-title">
          <h2 id="experience-title">Experience</h2>
          <ol className={styles.entries}>
            {experience.map((job) => (
              <li key={job.place}>
                <h3>{job.role}</h3>
                <p>{job.place}</p>
                <p className="quiet">
                  <Copy>{job.dates}</Copy>
                </p>
                <ul className={styles.points}>
                  {job.points.map((point) => (
                    <li key={point}>
                      <Copy>{point}</Copy>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
          <button type="button" className="text-button no-print" onClick={() => window.print()}>
            Print this page as a résumé
          </button>
        </section>

        <section id="education" className="panel" aria-labelledby="education-title">
          <h2 id="education-title">Education</h2>
          <ol className={styles.entries}>
            {education.map((school) => (
              <li key={school.place}>
                <h3>{school.place}</h3>
                <p>{school.what}</p>
                <p className="quiet">
                  {school.dates}, {school.where}
                </p>
                {school.result && <p className={styles.result}>{school.result}</p>}
              </li>
            ))}
            <li>
              <h3>Awards</h3>
              {awards.map((award) => (
                <p key={award}>{award}</p>
              ))}
            </li>
          </ol>
        </section>

        <section id="projects" className={styles.projects} aria-labelledby="projects-title">
          <div className={`panel ${styles.projectsHead}`}>
            <h2 id="projects-title">Projects</h2>
            <Link to="/projects" className="no-print">
              See all {projects.length} projects
            </Link>
          </div>
          <ul className={styles.grid}>
            {featured.map((project) => (
              <li key={project.slug}>
                <Link to={`/projects/${project.slug}`} className={styles.card}>
                  <ProjectArt project={project} lazy />
                  <h3>{project.name}</h3>
                  <p>{project.line}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section id="research" className="panel" aria-labelledby="research-title">
          <h2 id="research-title">Research</h2>
          <p className="lead">
            My research looks at markets, networks and risk through public data. These are the
            questions I want to answer next.
          </p>
          <ul className={styles.questions}>
            {questions.map(({ q, data }) => (
              <li key={q}>
                {q}
                <span className="quiet">{data}</span>
              </li>
            ))}
          </ul>
        </section>

        <section id="contact" className="panel panel-right no-print" aria-labelledby="contact-title">
          <h2 id="contact-title">{hasApi ? "Leave a note" : "Write to me"}</h2>
          <p>
            {hasApi ? "Write here, or email " : "Email me at "}
            <a href={`mailto:${profile.email}`}>{profile.email}</a>. I am also on{" "}
            <a href={profile.github}>GitHub</a> and <a href={profile.linkedin}>LinkedIn</a>.
          </p>
          {hasApi ? (
            <ContactForm />
          ) : (
            <p>
              <a href={`mailto:${profile.email}`} className="button">
                Send an email
              </a>
            </p>
          )}
        </section>
      </div>
    </>
  );
}
