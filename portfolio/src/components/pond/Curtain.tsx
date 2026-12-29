import styles from "@/components/pond/Cover.module.css";

export default function Curtain({
  opening,
  advance,
}: {
  opening: boolean;
  advance: () => void;
}) {
  return (
    <div
      data-curtain=""
      className={`${styles.curtain} absolute inset-0 overflow-hidden`}
      aria-hidden="true"
      data-opening={opening}
    >
      <div
        className={`${styles.fusuma} ${styles.left} absolute h-full overflow-hidden`}
        onAnimationEnd={(event) => {
          if (event.target === event.currentTarget) advance();
        }}
      >
        <i className={`${styles.doorSeal} absolute`} />
      </div>
      <div
        className={`${styles.fusuma} ${styles.right} absolute h-full overflow-hidden`}
      >
        <i className={`${styles.doorSeal} absolute`} />
      </div>
    </div>
  );
}
