import SeasonPicker from "@/components/seasons/SeasonPicker";
import { KoiArrow } from "@/components/shared/Stationery";
import { PROFILE } from "@/lib/site/profile";

import styles from "@/components/pond/Cover.module.css";

export function Cover() {
  return (
    <>
      <header>
        <span className={styles.signature}>{PROFILE.alias} Lee</span>
        <nav aria-label="Portfolio" className="flex gap-[2.45vw] max-[591px]:gap-[3.6vw] max-[381px]:gap-[9px]">
          <a href="#about">About</a>
          <a href="#projects">Work</a>
          <a href="#contact">Contact</a>
          <a href="/resume">Résumé</a>
        </nav>
      </header>
      <a data-enter="" className={`${styles.enter} absolute inset-0 w-full h-full`} href="#explore" aria-label="Explore my work" draggable={false}>
        <div data-identity="" className={`${styles.identity} text-center absolute w-full whitespace-nowrap`}>
          <h1>{PROFILE.name}</h1>
          <p>{PROFILE.title}</p>
          <small>AI · Graphics · Web</small>
        </div>
        <span className={`${styles.invitation} absolute whitespace-nowrap`}>Explore my work <span aria-hidden="true"><KoiArrow /></span></span>
      </a>
      <footer>
        <span className="max-[851px]:hidden">{PROFILE.location}</span>
        <SeasonPicker />
      </footer>
    </>
  );
}

export function Curtain({ opening, advance }: { opening: boolean; advance: () => void }) {
  return (
    <div data-curtain="" className={`${styles.curtain} absolute inset-0 overflow-hidden`} aria-hidden="true" data-opening={opening}>
      <div className={`${styles.fusuma} ${styles.left} absolute h-full overflow-hidden`} onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) advance();
      }}>
        <i className={`${styles.doorSeal} absolute`} />
      </div>
      <div className={`${styles.fusuma} ${styles.right} absolute h-full overflow-hidden`}><i className={`${styles.doorSeal} absolute`} /></div>
    </div>
  );
}
