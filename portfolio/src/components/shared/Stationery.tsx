import CurtainLink from "@/components/navigation/CurtainLink";
import { PROFILE } from "@/lib/site/profile";

import styles from "@/components/shared/Stationery.module.css";

type Motif = "github" | "linkedin" | "email" | "resume";

export function Stamp({ motif }: { motif: Motif }) {
  return (
    <i
      className={`${styles.stamp} relative`}
      data-motif={motif}
      aria-hidden="true"
    />
  );
}

export function Postage({ resume = true }: { resume?: boolean }) {
  return (
    <nav
      data-postage=""
      className={`${styles.postage} flex justify-center`}
      aria-label="Contact links"
    >
      {PROFILE.contact.map(({ label, kind, href }) => {
        if (kind === "resume") {
          return resume ? (
            <CurtainLink key={kind} href="/resume">
              <Stamp motif={kind} />
              {label}
            </CurtainLink>
          ) : null;
        }
        const external = kind === "github" || kind === "linkedin";
        return (
          <a
            key={kind}
            href={href}
            target={external ? "_blank" : undefined}
            rel={external ? "noreferrer" : undefined}
          >
            <Stamp motif={kind} />
            {label}
          </a>
        );
      })}
    </nav>
  );
}

export function KoiArrow({ back = false }: { back?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className={back ? `${styles.koiArrow} ${styles.back}` : styles.koiArrow}
      viewBox="0 0 56 24"
      width="45"
      height="20"
      fill="none"
    >
      <path
        d="M2 5c13 0 11 10 24 8S41 5 51 11c-5 9-18 9-27 5C15 12 12 13 3 19l4-8Z"
        fill="#b54426"
      />
      <path d="M25 13q11 1 12-5l3 2-1 8h-7Z" fill="#ffe9c5" />
      <path d="m32 10-3-6 10 4m-4 9-1 5 7-5" fill="#d88655" />
      <path
        d="M1 10q10-1 17 4m-8 5 7-4"
        stroke="#743120"
        strokeWidth=".9"
        strokeLinecap="round"
      />
      <circle cx="46" cy="11" r="1.35" fill="#2d1912" />
    </svg>
  );
}
