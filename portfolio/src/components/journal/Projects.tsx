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

const rounds = [
  {
    label: "Describe it",
    clue: "“A London detective who lives on Baker Street with Dr. Watson.”",
  },
  { label: "One word", clue: "“Elementary.”" },
  {
    label: "Act it out",
    clue: <em>Peers at footprints through an invisible magnifying glass.</em>,
  },
];

function FishbowlRounds() {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  return (
    <div className="w-full">
      <div className={`${styles.art} ${preview.bowl} relative overflow-hidden`}>
        <span className={preview.caption} aria-live="polite">
          {revealed ? "Sherlock Holmes" : rounds[index].clue}
        </span>
      </div>
      <div
        className={`${preview.rounds} mt-2 grid grid-cols-3 gap-x-2`}
        role="group"
        aria-label="Same name, three rounds"
      >
        {rounds.map((round, i) => (
          <button
            key={round.label}
            aria-pressed={i === index}
            onClick={() => {
              setIndex(i);
              setRevealed(false);
            }}
          >
            {round.label}
          </button>
        ))}
      </div>
      <button
        className={`${preview.hint} mx-auto block min-h-11`}
        onClick={() => setRevealed(!revealed)}
      >
        {revealed ? "Hide the name" : "Show the name"}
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
          <FishbowlRounds />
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
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {project.site && (
              <a
                className={`${stationery.stampLink} inline-flex min-h-11 items-center`}
                href={project.site}
                target="_blank"
                rel="noreferrer"
              >
                <KoiArrow /> Play online
              </a>
            )}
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
          </div>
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
