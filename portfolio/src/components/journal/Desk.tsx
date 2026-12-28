import { useRef, useState } from "react";

import { usePond } from "@/components/discoveries/discoveries";
import { PROFILE, PROJECTS } from "@/lib/site/profile";

import styles from "@/components/journal/Desk.module.css";
import journal from "@/components/journal/Journal.module.css";
import stationery from "@/components/shared/Stationery.module.css";

const commands = {
  help: "Try whoami or projects. The koi don’t know any shell commands.",
  whoami: PROFILE.name + " · " + PROFILE.title + " · " + PROFILE.location,
  projects: PROJECTS.map((p) => p.title).join(" / "),
  clear: "",
};

function Terminal({ close }: { close: () => void }) {
  const { discover } = usePond();
  const [input, type] = useState("");
  const [output, print] = useState("Welcome to the pond. Type help to start.");
  function run(command: string) {
    const cmd = command.trim().toLowerCase();
    if (Object.hasOwn(commands, cmd)) {
      print(commands[cmd as keyof typeof commands]);
      if (cmd !== "clear") discover("code");
    } else print("Try help, whoami, projects or clear.");
    type("");
  }
  return (
    <form
      className={`${styles.pondTerminal} absolute`}
      aria-label="Pond terminal"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          close();
        }
      }}
      onSubmit={(e) => {
        e.preventDefault();
        run(input);
      }}
    >
      <button type="button" aria-label="Close terminal" onClick={close}>
        ×
      </button>
      <strong>donkey@pond ~</strong>
      <output aria-live="polite">{output}</output>
      <div>
        ❯{" "}
        <input
          autoFocus
          value={input}
          autoComplete="off"
          spellCheck={false}
          aria-label="Command"
          onChange={(e) => type(e.target.value)}
        />
      </div>
      {Object.keys(commands).map((cmd) => (
        <button key={cmd} type="button" onClick={() => run(cmd)}>
          {cmd}
        </button>
      ))}
    </form>
  );
}

export default function Desk() {
  const { discover } = usePond();
  const [pokes, poke] = useState(0);
  const [empty, sip] = useState(false);
  const [hits, hit] = useState(0);
  const [angle, spin] = useState(0);
  const [message, say] = useState("What else do I like?");
  const [terminal, show] = useState(false);
  const laptop = useRef<HTMLButtonElement>(null);
  const start = useRef(0);
  const moved = useRef(false);
  return (
    <div
      className={`${journal.leftLeaf} ${styles.portrait} flex flex-col justify-center min-w-0`}
    >
      <div className={`${styles.desk} relative`}>
        <button
          aria-label="Discover an interest"
          className={styles.person}
          onClick={() => {
            poke(pokes + 1);
            say(
              pokes % 5 === 4
                ? "Hey! That tickles."
                : PROFILE.interests[(pokes % 5) % PROFILE.interests.length]
            );
          }}
        >
          <span
            key={pokes}
            data-avatar=""
            className={`${stationery.koiPerson} ${styles.face} block`}
            data-tickle={pokes > 0 && pokes % 5 === 0}
          />
        </button>
        <button
          className={styles.laptop}
          aria-label="Open laptop"
          ref={laptop}
          onClick={() => show(true)}
        >
          <span aria-hidden="true">&gt;_</span>
        </button>
        <button
          className={styles.teacup}
          data-empty={empty}
          aria-label={empty ? "Refill tea" : "Drink tea"}
          onClick={() => {
            sip(!empty);
            if (empty) discover("tea");
            say(empty ? "Another cup? Thanks!" : "Ahh… a refill, please?");
          }}
        >
          <i />
          <i />
        </button>
        <button
          className={styles.shuttle}
          aria-label="Bounce the shuttlecock"
          onClick={() => {
            hit(hits + 1);
            say(["Your serve!", "Nice shot!", "One more rally?"][hits % 3]);
          }}
        >
          <i key={hits} className={hits ? styles.toss : ""} />
        </button>
        <button
          className={styles.vase}
          aria-label="Turn the porcelain vase"
          onPointerDown={(e) => {
            start.current = e.clientX - angle;
            moved.current = false;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
            moved.current = true;
            spin(e.clientX - start.current);
          }}
          onClick={(e) => {
            if (!e.detail || !moved.current) spin(angle + 180);
            say("A little koi under the glaze.");
          }}
        >
          <i style={{ transform: "rotateY(" + angle + "deg)" }} />
        </button>
        {terminal && (
          <Terminal
            close={() => {
              show(false);
              laptop.current?.focus();
            }}
          />
        )}
      </div>
      <span className={styles.interest} aria-live="polite">
        {message}
      </span>
    </div>
  );
}
