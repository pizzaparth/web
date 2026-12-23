import type { Project } from "../../../shared/content";
import { SAMPLES, outline, toPath, type Term } from "../garden/fourier";

/** A five-fold flower curve, a little different for each project. */
function curve(seed: string) {
  let h = 7;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) % 100003;
  const terms: Term[] = [
    [1, 135, 0],
    [-4, 70 + (h % 40), 0],
    [h % 2 ? 6 : -9, 25 + (h % 23), 0],
  ];
  return toPath(outline({ center: [500, 312], terms }, 3), SAMPLES);
}

const PHONES = [
  ["registry", "UrbanFix public registry listing road damage complaints"],
  ["home", "UrbanFix home screen with counts of filed, resolved and open complaints"],
  ["triage", "UrbanFix supervisor view of one complaint with its questionnaire"],
];

/** Every project picture shares one 16:10 frame. */
export default function ProjectArt({ project, lazy }: { project: Project; lazy?: boolean }) {
  const loading = lazy ? "lazy" : "eager";
  if (project.slug === "urbanfix") {
    return (
      <div className="art art-phones">
        {PHONES.map(([name, alt]) => (
          <img
            key={name}
            src={`/images/work/urbanfix-${name}.webp`}
            alt={alt}
            width={620}
            height={1302}
            loading={loading}
          />
        ))}
      </div>
    );
  }
  if (project.image) {
    return (
      <div className="art">
        <img {...project.image} loading={loading} />
      </div>
    );
  }
  return (
    <svg className="art" viewBox="0 0 1000 625" aria-hidden="true">
      <path d={curve(project.slug)} fill="none" stroke="var(--rose)" strokeWidth="3" />
    </svg>
  );
}
