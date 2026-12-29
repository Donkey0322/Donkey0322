import { useId } from "react";

import type { CSSProperties, ReactNode } from "react";

import styles from "@/components/seasons/SeasonPlay.module.css";

export function Reflection({ children }: { children: ReactNode }) {
  const id = useId();
  return (
    <>
      <svg
        aria-hidden="true"
        width="0"
        height="0"
        className={styles.refraction}
      >
        <defs>
          <filter
            id={id}
            x="-12%"
            y="-16%"
            width="124%"
            height="132%"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency=".019 .048"
              numOctaves="2"
              seed="19"
              result="current"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="current"
              scale="17"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>
      <div
        className={styles.reflection}
        style={{ "--refraction": `url("#${id}")` } as CSSProperties}
        aria-hidden="true"
      >
        <div>{children}</div>
      </div>
    </>
  );
}
