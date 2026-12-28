import { useLayoutEffect, useRef, useState } from "react";

import { seals, usePond } from "@/components/discoveries/discoveries";
import Postcard from "@/components/discoveries/Postcard";
import { SEASON_LABEL, SEASONS } from "@/lib/season/types";

import styles from "@/components/discoveries/Passport.module.css";
import stationery from "@/components/shared/Stationery.module.css";

export default function Passport({
  open,
  toggle,
}: {
  open: boolean;
  toggle: (open: boolean) => void;
}) {
  const { found } = usePond();
  const [card, showCard] = useState(false);
  const tab = useRef<HTMLButtonElement>(null);
  const ref = useRef<HTMLDialogElement>(null);
  const collected = seals.filter(([id]) => found.includes(id));
  const last = found[found.length - 1];
  const index = seals.findIndex(([id]) => id === last);
  useLayoutEffect(() => {
    if (!open) return;
    const opener = tab.current;
    const node = ref.current;
    node?.showModal();
    return () => {
      node?.close();
      opener?.focus({ preventScroll: true });
    };
  }, [open]);

  if (!found.length) return null;
  return (
    <>
      <button
        ref={tab}
        className={`${styles.passportTab} absolute`}
        aria-label="Open Pond Passport"
        title="Pond Passport"
        onClick={() => {
          showCard(false);
          toggle(true);
        }}
      >
        {index >= 0 && (
          <i
            key={last}
            className={`${styles.seal} block`}
            aria-hidden="true"
            data-index={index}
          />
        )}
      </button>
      {open && (
        <dialog
          ref={ref}
          className={`${styles.passport} m-auto text-center`}
          aria-label="Pond Passport"
          onCancel={() => toggle(false)}
          onClick={(e) => {
            if (e.target === e.currentTarget) toggle(false);
          }}
        >
          <div>
            <button
              aria-label="Close passport"
              className={`${styles.closePassport} absolute`}
              onClick={() => toggle(false)}
            >
              ×
            </button>
            <h2>{card ? "A keepsake for you" : "Pond Passport"}</h2>
            {card ? (
              <>
                <Postcard />
                <button
                  className={styles.returnSeals}
                  onClick={() => showCard(false)}
                >
                  Back to stamps
                </button>
              </>
            ) : (
              <>
                <div className={`${styles.spread} grid`}>
                  {seals.map(([id, title, hint], i) => (
                    <div
                      key={id}
                      data-imprint=""
                      className={`${styles.imprint} flex items-center`}
                      data-earned={found.includes(id)}
                    >
                      <i className={`${styles.seal} block`} data-index={i} />
                      <div>
                        <h3>{title}</h3>
                        {found.includes(id) ? (
                          <small>Collected</small>
                        ) : (
                          <small>{hint}</small>
                        )}
                        {id === "seasons" && (
                          <div className={`${styles.collectedSeasons} flex`}>
                            {SEASONS.map((s) => (
                              <span
                                key={s}
                                data-earned={found.includes(s)}
                                aria-label={
                                  SEASON_LABEL[s] +
                                  (found.includes(s)
                                    ? " completed"
                                    : " missing")
                                }
                                style={{
                                  backgroundImage: "url(/pond/" + s + ".webp)",
                                }}
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                {collected.length === seals.length && (
                  <button
                    className={styles.gift}
                    onClick={() => showCard(true)}
                  >
                    <i
                      data-avatar=""
                      className={`${stationery.koiPerson} block`}
                    />{" "}
                    Claim your postcard
                  </button>
                )}
              </>
            )}
          </div>
        </dialog>
      )}
    </>
  );
}
