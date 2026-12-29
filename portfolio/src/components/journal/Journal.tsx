import { useLayoutEffect, useRef, useState } from "react";

import Desk from "@/components/journal/Desk";
import Projects from "@/components/journal/Projects";
import { KoiArrow, Postage } from "@/components/shared/Stationery";
import { EXPERIENCE, PROFILE } from "@/lib/site/profile";

import styles from "@/components/journal/Journal.module.css";

export type Chapter = "about" | "projects" | "experience" | "contact";
export interface Selection {
  chapter: Chapter;
  index: number;
}

function Intro() {
  const [page, setPage] = useState("Story");
  return (
    <>
      <Desk />
      <div
        className={`${styles.rightLeaf} flex flex-col justify-center min-w-0`}
      >
        <nav
          className={`${styles.inkLinks} flex flex-wrap items-center`}
          aria-label="Notebook pages"
        >
          {["Story", "Education", "Skills"].map((name) => (
            <button
              key={name}
              aria-pressed={page === name}
              onClick={() => setPage(name)}
            >
              {name}
            </button>
          ))}
        </nav>
        <div key={page} className={styles.inkCopy}>
          {page === "Story" && (
            <>
              <h2>Hi, I’m {PROFILE.name}.</h2>
              <p>
                I also go by {PROFILE.alias}. I’m a software engineer studying
                computer science at UW–Madison.
              </p>
              <p>{PROFILE.summary}</p>
              <Postage />
            </>
          )}
          {page === "Education" &&
            PROFILE.education.map((entry) => (
              <div key={entry.school}>
                <h3>{entry.school}</h3>
                <p>
                  {entry.degree}
                  <br />
                  {entry.dates} · {entry.detail}
                </p>
                {entry.courses && <p>{entry.courses.join(" · ")}</p>}
              </div>
            ))}
          {page === "Skills" &&
            PROFILE.skills.map((skill) => (
              <p key={skill.group}>
                <strong>{skill.group}</strong>
                <br />
                {skill.items.join(" · ")}
              </p>
            ))}
        </div>
      </div>
    </>
  );
}

function Experience({ initial }: { initial: number }) {
  const [index, setIndex] = useState(initial);
  const job = EXPERIENCE[index];
  return (
    <>
      <nav
        className={`${styles.leftLeaf} ${styles.stream} flex flex-col justify-center min-w-0`}
        aria-label="Experience"
      >
        <h2>Experience</h2>
        {EXPERIENCE.map((item, i) => (
          <button
            key={item.company}
            aria-pressed={index === i}
            onClick={() => setIndex(i)}
          >
            <span style={{ backgroundImage: `url(/pond/stone-${i % 3}.webp)` }}>
              {item.dates.slice(4, 8)}
            </span>
            {item.company.split(" — ")[0]}
          </button>
        ))}
      </nav>
      <div
        className={`${styles.rightLeaf} flex flex-col justify-center min-w-0`}
      >
        <div key={index} className={styles.inkCopy} aria-live="polite">
          <small>
            {job.dates} · {job.location}
          </small>
          <h2>{job.company}</h2>
          <p>
            <em>{job.role}</em>
          </p>
          {job.highlights.map((entry) => (
            <p key={entry}>{entry}</p>
          ))}
          <p className={styles.stack}>{job.stack.join(" · ")}</p>
          {job.href && (
            <a href={job.href} target="_blank" rel="noreferrer">
              Visit website <KoiArrow />
            </a>
          )}
        </div>
      </div>
    </>
  );
}

export default function Journal({
  selection,
  close,
}: {
  selection: Selection;
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { chapter, index } = selection;
  useLayoutEffect(() => {
    const node = dialog.current;
    node?.showModal();
    return () => node?.close();
  }, []);
  return (
    <dialog
      ref={dialog}
      data-journal=""
      className={`${styles.journal} w-full h-full`}
      aria-label={chapter === "about" ? "Intro" : chapter}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <button
        className={`${styles.return} flex items-center gap-[.55em]`}
        onClick={close}
      >
        <KoiArrow back /> Back to pond
      </button>
      <article
        className="relative m-auto grid grid-cols-[47%_53%] max-[761px]:block"
        data-chapter={chapter}
      >
        {chapter === "about" && <Intro />}
        {chapter === "experience" && <Experience initial={index} />}
        {chapter === "projects" && <Projects key={index} initial={index} />}
        {chapter === "contact" && (
          <div
            className={`${styles.letter} flex flex-col justify-center min-w-0 text-center items-center`}
          >
            <small>From {PROFILE.location}</small>
            <h2>Say hello</h2>
            <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
            <Postage />
          </div>
        )}
      </article>
    </dialog>
  );
}
