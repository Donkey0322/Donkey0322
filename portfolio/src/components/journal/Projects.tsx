import { useState } from "react";

import { KoiArrow, Stamp } from "@/components/shared/Stationery";
import { PROJECTS } from "@/lib/site/profile";

import styles from "@/components/journal/Journal.module.css";
import preview from "@/components/journal/Projects.module.css";
import stationery from "@/components/shared/Stationery.module.css";

const frames = [
  {
    label: "The setup",
    caption: "“Just one quick question…”",
    crop: "50% 50%",
    zoom: 1,
  },
  {
    label: "The double take",
    caption: "“You deployed on a Friday?”",
    crop: "47% 25%",
    zoom: 1.92,
  },
  {
    label: "The punchline",
    caption: "“We’re live?!”",
    crop: "51% 49%",
    zoom: 1.36,
  },
];

function ReactionStrip() {
  const [index, select] = useState(0);
  const frame = frames[index];
  return (
    <div className="w-full">
      <div className={`${styles.art} relative overflow-hidden`}>
        <div
          key={index}
          aria-hidden="true"
          className={preview.frog}
          style={{
            transformOrigin: frame.crop,
            transform: `scale(${frame.zoom})`,
          }}
        />
        <span aria-live="polite" className={preview.caption}>
          {frame.caption}
        </span>
      </div>
      <div
        className="mt-3 flex items-center justify-center gap-3 max-[420px]:gap-2 max-[360px]:flex-col"
        role="group"
        aria-label="Pick a reaction"
      >
        <span className={preview.hint}>Pick a reaction</span>
        <div className={`${preview.film} flex gap-1`}>
          {frames.map((item, i) => (
            <button
              key={item.label}
              aria-label={item.label}
              aria-pressed={i === index}
              onClick={() => select(i)}
              className="relative overflow-hidden"
            >
              <span
                className={preview.frog}
                style={{
                  transformOrigin: item.crop,
                  transform: `scale(${item.zoom})`,
                }}
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

const zoomLevels = [6, 2.65, 1];
const cities = ["Seoul", "Taipei", "Tokyo", "Hong Kong"];

function PhotoRound() {
  const [step, setStep] = useState(0);
  const [answer, setAnswer] = useState("");
  const points = (zoomLevels.length - step) * 100;
  const lastClue = step === zoomLevels.length - 1;
  return (
    <div className="w-full">
      <div className={`${styles.art} relative overflow-hidden`}>
        <div
          aria-hidden="true"
          className={preview.city}
          style={{ transform: `scale(${answer ? 1 : zoomLevels[step]})` }}
        />
        <span className={preview.caption} aria-live="polite">
          {answer
            ? answer === "Taipei"
              ? `Taipei 101! +${points} pts`
              : "It’s Taipei 101!"
            : `Which city? · ${points} pts`}
        </span>
      </div>
      <div
        className={`${preview.quiz} mt-2 grid grid-cols-2 gap-x-2 min-[500px]:max-[761px]:grid-cols-4 min-[1100px]:grid-cols-4`}
      >
        {cities.map((city) => (
          <button
            key={city}
            disabled={!!answer}
            data-correct={!!answer && city === "Taipei"}
            data-picked={answer === city}
            onClick={() => setAnswer(city)}
          >
            {city}
          </button>
        ))}
      </div>
      <button
        className={`${preview.hint} mx-auto block min-h-11`}
        disabled={!answer && lastClue}
        onClick={() => {
          if (answer) {
            setAnswer("");
            setStep(0);
          } else setStep(step + 1);
        }}
      >
        {answer
          ? "Play again"
          : lastClue
            ? "Last clue · pick a city"
            : "Zoom out (−100 pts)"}
      </button>
    </div>
  );
}

export default function Projects({ initial }: { initial: number }) {
  const [index, setIndex] = useState(initial);
  const project = PROJECTS[index];
  const count = PROJECTS.length;
  function browse(offset: number) {
    const next = (index + offset + count) % count;
    setIndex(next);
    // Keep one history entry for the whole notebook so Back returns to the pond.
    history.replaceState(history.state, "", `#projects/${PROJECTS[next].slug}`);
  }
  return (
    <>
      <div
        className={`${styles.leftLeaf} ${styles.gallery} flex min-w-0 flex-col justify-center`}
      >
        {project.slug === "kangxi-laitu" ? (
          <ReactionStrip />
        ) : project.slug === "heureuse-heure" ? (
          <PhotoRound />
        ) : (
          <div
            className={`${styles.art} w-full`}
            style={{ backgroundImage: `url(/pond/${project.slug}.webp)` }}
          />
        )}
        <nav
          aria-label="Browse projects"
          className="flex items-center justify-center gap-4 tabular-nums"
        >
          <button aria-label="Previous project" onClick={() => browse(-1)}>
            <KoiArrow back />
          </button>
          <span>
            0{index + 1} / 0{count}
          </span>
          <button aria-label="Next project" onClick={() => browse(1)}>
            <KoiArrow />
          </button>
        </nav>
      </div>
      <div
        className={`${styles.rightLeaf} flex min-w-0 flex-col justify-center`}
      >
        <div className={styles.inkCopy} key={index} aria-live="polite">
          <small>
            Projects　/　
            <span className={preview.status}>{project.status}</span>
          </small>
          <h2>{project.title}</h2>
          <p>{project.tagline}</p>
          {project.repo && (
            <a
              className={`${stationery.stampLink} inline-flex items-center`}
              href={project.repo}
              target="_blank"
              rel="noreferrer"
            >
              <Stamp motif="github" /> View on GitHub
            </a>
          )}
          <details>
            <summary>
              {project.repo ? "Read the story" : "Behind the scenes"}
            </summary>
            <p>{project.description}</p>
            <ul>
              {project.highlights.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p className={styles.stack}>{project.stack.join(" · ")}</p>
          </details>
        </div>
      </div>
    </>
  );
}
