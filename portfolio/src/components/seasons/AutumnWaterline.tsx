import { useId } from "react";

import styles from "@/components/seasons/AutumnHideaway.module.css";

const logArtwork = "/pond/seasons/autumn-hollow-log.webp";

// Follow the low tip and the bottom of the den. The rising limb clears this plane.
const waterEdge =
  "M -30 529 C 6 523 26 523 49 526 S 111 536 154 532 C 193 528 216 535 263 533 C 319 537 381 534 438 535 C 481 534 519 531 552 525 C 592 521 624 516 652 511 S 715 500 759 494 L 1030 489";
const contact =
  "M 5 537 C 25 531 46 535 70 540 C 133 550 183 542 242 545 S 381 549 438 545 C 531 544 588 535 642 520";

export default function AutumnWaterline() {
  const base = useId();
  const id = (part: string) => base + part;
  const url = (part: string) => `url(#${id(part)})`;

  return (
    <svg
      className={styles.waterArt}
      viewBox="0 0 1000 606"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <image
          id={id("wood")}
          href={logArtwork}
          width="1000"
          height="606"
          preserveAspectRatio="none"
        />
        <filter id={id("soft")} x="-4%" y="-15%" width="108%" height="130%">
          <feGaussianBlur stdDeviation="3.8" />
        </filter>
        <mask
          id={id("dry")}
          maskUnits="userSpaceOnUse"
          x="-30"
          y="-30"
          width="1060"
          height="672"
        >
          <path
            d={waterEdge + " V -30 H -30 Z"}
            fill="white"
            filter={url("soft")}
          />
        </mask>
        <linearGradient
          id={id("wetFade")}
          gradientUnits="userSpaceOnUse"
          x1="0"
          x2="0"
          y1="519"
          y2="567"
        >
          <stop stopColor="#fff" stopOpacity=".89" />
          <stop offset=".35" stopColor="#fff" stopOpacity=".61" />
          <stop offset=".78" stopColor="#fff" stopOpacity=".14" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask
          id={id("wet")}
          maskUnits="userSpaceOnUse"
          x="-30"
          y="-30"
          width="1060"
          height="672"
        >
          <rect y="519" width="1000" height="63" fill={url("wetFade")} />
        </mask>
        <filter
          id={id("damp")}
          colorInterpolationFilters="sRGB"
          x="-6%"
          y="-8%"
          width="112%"
          height="116%"
        >
          <feColorMatrix
            type="matrix"
            values=".61 .13 .07 0 .052  .10 .66 .06 0 .068  .08 .17 .62 0 .083  0 0 0 1 0"
          />
        </filter>
        <filter
          id={id("refraction")}
          filterUnits="userSpaceOnUse"
          x="-55"
          y="512"
          width="822"
          height="112"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".015 .093"
            numOctaves="2"
            seed="27"
            result="current"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="current"
            scale="22"
            xChannelSelector="R"
            yChannelSelector="G"
            result="reflected"
          />
          <feColorMatrix
            in="current"
            type="matrix"
            values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1.9 0 0 0 -.36"
            result="light"
          />
          <feComposite in="reflected" in2="light" operator="in" />
        </filter>
        <radialGradient
          id={id("reflectFade")}
          gradientUnits="userSpaceOnUse"
          cx="324"
          cy="527"
          r="330"
          gradientTransform="translate(0 405.8) scale(1 .23)"
        >
          <stop offset=".18" stopColor="#fff" />
          <stop offset=".64" stopColor="#fff" stopOpacity=".79" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask
          id={id("reflection")}
          maskUnits="userSpaceOnUse"
          x="-40"
          y="535"
          width="790"
          height="90"
        >
          <path d={waterEdge + " V 624 H -30 Z"} fill={url("reflectFade")} />
        </mask>
        <linearGradient id={id("shallows")}>
          <stop stopColor="#adb18a" stopOpacity="0" />
          <stop offset=".18" stopColor="#b5b990" stopOpacity=".39" />
          <stop offset=".39" stopColor="#d8d3a7" stopOpacity=".25" />
          <stop offset=".66" stopColor="#a4ac83" stopOpacity=".39" />
          <stop offset=".85" stopColor="#d8d6aa" stopOpacity=".33" />
          <stop offset="1" stopColor="#c7c8a2" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={id("foam")}>
          <stop stopColor="#fbefd0" stopOpacity="0" />
          <stop offset=".24" stopColor="#fcf2d2" stopOpacity=".66" />
          <stop offset=".53" stopColor="#fff5d5" stopOpacity=".32" />
          <stop offset=".8" stopColor="#faf0c9" stopOpacity=".57" />
          <stop offset="1" stopColor="#e5d8a7" stopOpacity="0" />
        </linearGradient>
      </defs>

      <g mask={url("reflection")} opacity=".61">
        <g className={styles.reflectedCurrent} filter={url("refraction")}>
          <use
            href={"#" + id("wood")}
            transform="matrix(1 0 -.07 -.46 27 782)"
          />
        </g>
      </g>
      <path
        d={contact}
        fill="none"
        stroke="#766741"
        strokeOpacity=".29"
        strokeWidth="9"
        filter={url("soft")}
        strokeLinecap="round"
      />
      <g mask={url("wet")}>
        <use href={"#" + id("wood")} filter={url("damp")} />
      </g>
      <use href={"#" + id("wood")} mask={url("dry")} />
      <path
        d="M -29 536 C 31 518 74 541 146 535 C 218 529 227 540 295 535 C 369 539 448 534 499 533 C 550 532 613 516 659 511 L 696 513 C 644 521 630 529 582 537 C 523 546 457 549 405 548 S 305 550 251 548 C 189 544 147 555 91 547 C 40 539 15 538 -29 550 Z"
        fill={url("shallows")}
      />

      <g fill="none" stroke={url("foam")} strokeLinecap="round">
        <path
          d="M 607 519 C 567 529 531 535 488 535 C 451 535 416 540 368 539 S 312 542 275 539"
          strokeWidth="3.4"
        />
        <path
          d="M 272 539 C 225 541 195 535 154 540 S 91 541 49 534 C 25 530 4 533 -37 546"
          strokeWidth="3.2"
        />
        <path
          d="M 18 532 C 9 531 -5 534 -20 539 C -43 550 -57 554 -87 557"
          strokeWidth="2.1"
          opacity=".79"
        />
        <path
          d="M 682 520 C 641 532 617 543 569 548 C 526 553 501 554 456 554"
          strokeWidth="2.8"
        />
        <path
          d="M 350 558 C 317 560 278 555 236 557 C 174 560 147 564 97 558 C 44 551 15 556 -31 566"
          strokeWidth="2.9"
          opacity=".69"
        />
        <g className={styles.currentGlints}>
          <path
            d="M 168 553 C 125 556 94 554 61 549 C 24 545 1 551 -39 565"
            strokeWidth="2.4"
          />
          <path
            d="M 598 549 C 563 555 532 558 497 559 M 454 562 C 426 564 394 562 359 564"
            strokeWidth="2"
          />
          <path
            d="M 226 567 C 175 570 149 574 97 571 C 45 565 15 570 -30 583"
            strokeWidth="2.4"
          />
        </g>
      </g>
    </svg>
  );
}
