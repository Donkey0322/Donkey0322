import type { Metadata } from "next";

import CurtainLink from "@/components/navigation/CurtainLink";
import ClientResume from "@/components/resume/ClientResume";
import { KoiArrow, Postage } from "@/components/shared/Stationery";
import { PROFILE } from "@/lib/site/profile";

import styles from "@/components/resume/Resume.module.css";
import stationery from "@/components/shared/Stationery.module.css";

export const metadata: Metadata = {
  title: "Résumé",
  description: `Résumé of ${PROFILE.name}, software engineer based in ${PROFILE.location}.`,
  alternates: { canonical: "/resume" },
};

export default function ResumePage() {
  return (
    <main tabIndex={-1} className={`${styles.resumeRoom} isolate`}>
      <nav
        className={`${styles.resumeNav} justify-between`}
        aria-label="Portfolio"
      >
        <CurtainLink href="/">
          <KoiArrow back /> Home
        </CurtainLink>
        <CurtainLink href="/#explore">
          Explore the pond <KoiArrow />
        </CurtainLink>
      </nav>
      <div
        className={`${styles.resumeDesk} grid grid-cols-[37%_1fr] items-start gap-[4%] max-[821px]:block`}
      >
        <aside className="sticky top-[5vh] text-center max-[821px]:static max-[821px]:grid max-[821px]:grid-cols-[29%_1fr] max-[821px]:items-center">
          <div className={styles.signatureSticker} aria-hidden="true">
            <i data-avatar="" className={`${stationery.koiPerson} block`} />
          </div>
          <div className={styles.resumeHeading}>
            <h1>
              <span>Résumé</span>
              {PROFILE.name}
            </h1>
            <p>
              {PROFILE.title} · {PROFILE.location}
            </p>
          </div>
          <div className={`${styles.resumeActions} justify-center`}>
            <a href={PROFILE.resumeHref} download="Yun-Chen-Lee-Resume.pdf">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                width="20"
                height="20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              >
                <path d="M12 2v13m-5-5 5 5 5-5M3 15v6h18v-6" />
              </svg>
              Download PDF
            </a>
            <a href={PROFILE.resumeHref} target="_blank" rel="noreferrer">
              Open PDF
            </a>
          </div>
          <Postage resume={false} />
        </aside>
        <section
          className={`${styles.resumeScroll} relative min-w-0`}
          aria-label="Résumé preview"
        >
          <ClientResume src={PROFILE.resumeHref} />
        </section>
      </div>
    </main>
  );
}
