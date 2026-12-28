import { useEffect, useRef, useState } from "react";

import type { Scene } from "@/components/seasons/SeasonPicker";

import { usePond } from "@/components/discoveries/discoveries";
import { scenes } from "@/components/seasons/SeasonPicker";
import { PROFILE } from "@/lib/site/profile";
import { useSeason } from "@/providers/season";

import styles from "@/components/discoveries/Postcard.module.css";

const palette: Record<Scene, [string, string, string]> = {
  spring: ["#ffadc540", "#562a24", "A shower of blossoms"],
  summer: ["#68c5a83b", "#174338", "A quiet afternoon"],
  autumn: ["#ff761e52", "#70351c", "The last maple leaves"],
  winter: ["#c3e8ffd4", "#213858", "A little winter stillness"],
  night: ["#092447ca", "#ffebbc", "A wish by moonlight"],
};

async function paint(scene: Scene) {
  const images = await Promise.all(
    [
      "landscape",
      "koi",
      "gold",
      scene,
      "lantern",
      "branch",
      "pad",
      "dragonfly",
      "seals",
    ].map(async (name) => {
      const image = new Image();
      image.src = "/pond/" + name + ".webp";
      await image.decode();
      return image;
    })
  );
  const [landscape, koi, gold, motif, lantern, branch, pad, dragonfly, stamps] =
    images;
  const [wash, ink, caption] = palette[scene];
  const canvas = document.createElement("canvas");
  canvas.width = 1800;
  canvas.height = 1200;
  const c = canvas.getContext("2d");
  if (!c) throw new Error("No drawing surface");
  c.fillStyle = "#fcf1da";
  c.fillRect(0, 0, 1800, 1200);
  c.save();
  c.beginPath();
  c.rect(44, 44, 1712, 1112);
  c.clip();
  c.drawImage(landscape, 44, 44, 1712, 1112);
  c.fillStyle = wash;
  c.fillRect(44, 44, 1712, 1112);
  const art = (
    img: HTMLImageElement,
    x: number,
    y: number,
    size: number,
    angle = 0
  ) => {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    const height = (size * img.height) / img.width;
    c.drawImage(img, -size / 2, -height / 2, size, height);
    c.restore();
  };
  if (scene === "night") {
    art(motif, 1545, 230, 275);
    art(lantern, 360, 133, 315, -0.12);
    art(lantern, 175, 98, 200, 0.1);
  } else if (scene === "spring") {
    art(branch, 241, 125, 460, -0.2);
  } else if (scene === "summer") {
    art(pad, 180, 1120, 320);
    art(motif, 285, 1090, 190);
    art(dragonfly, 415, 820, 168, 0.55);
  }
  if (scene !== "summer") {
    for (let i = 0; i < 48; i++) {
      const x = (i * 401) % 1800,
        y = (i * i * 113) % 1200;
      if (x > 350 && x < 1450 && y < 800) continue;
      if (scene === "night") {
        c.fillStyle = "#ffe98a";
        c.shadowBlur = 14;
        c.shadowColor = "#f9be35";
        c.beginPath();
        c.arc(x, y, 4, 0, 2 * Math.PI);
        c.fill();
      } else
        art(
          motif,
          x,
          y,
          ((i % 5) + 1) * (scene === "autumn" ? 23 : 14),
          i * 0.7
        );
    }
    c.shadowBlur = 0;
  }
  art(koi, 720, 933, 508, -0.28);
  art(gold, 1140, 920, 362, 0.42);
  c.fillStyle = ink;
  c.textAlign = "center";
  c.font = "italic 50px Georgia, serif";
  c.fillText(caption, 900, 326);
  c.font = "96px Georgia, serif";
  c.fillText("Greetings from the pond", 900, 467);
  c.font = "32px Georgia, serif";
  c.fillText(
    scenes[scene].toUpperCase() + "   ·   " + PROFILE.name.toUpperCase(),
    900,
    713
  );
  c.globalCompositeOperation = "multiply";
  c.translate(1570, 964);
  c.rotate(-0.16);
  if (scene === "night") {
    // Print the dark parts of the seal in gold on the indigo sky.
    c.globalCompositeOperation = "screen";
    c.filter = "grayscale(1) invert(1) sepia(1) saturate(2)";
  }
  c.drawImage(stamps, 400, 200, 200, 200, -102, -102, 204, 204);
  c.restore();
  return canvas;
}

export default function Postcard() {
  const { season } = useSeason();
  const { night } = usePond();
  const [scene, choose] = useState<Scene>(night ? "night" : season);
  const [name, write] = useState("");
  const [art, setArt] = useState<HTMLCanvasElement>();
  const [failed, fail] = useState(false);
  const preview = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let disposed = false;
    fail(false);
    setArt(undefined);
    void paint(scene)
      .then((card) => {
        if (!disposed) setArt(card);
      })
      .catch(() => {
        if (!disposed) fail(true);
      });
    return () => {
      disposed = true;
    };
  }, [scene]);
  useEffect(() => {
    const ctx = preview.current?.getContext("2d");
    if (!art || !ctx) return;
    ctx.drawImage(art, 0, 0);
    ctx.fillStyle = palette[scene][1];
    ctx.textAlign = "center";
    ctx.font = "italic 56px Georgia, serif";
    ctx.fillText(
      name.trim() ? "For " + name.trim() : "Thanks for visiting!",
      900,
      594,
      1190
    );
  }, [art, scene, name]);
  return (
    <div className={styles.postcard}>
      <canvas
        aria-label="Postcard preview"
        ref={preview}
        width="1800"
        height="1200"
      />
      {failed && <p>Couldn’t paint this card. Please try again.</p>}
      <div>
        <select
          aria-label="Postcard scene"
          value={scene}
          onChange={(e) => choose(e.target.value as Scene)}
        >
          {Object.entries(scenes).map(([id, label]) => (
            <option value={id} key={id}>
              {label}
            </option>
          ))}
        </select>
        <input
          maxLength={30}
          aria-label="Nickname"
          placeholder="Nickname (optional)"
          value={name}
          onChange={(e) => write(e.target.value)}
        />
        <button
          disabled={!art}
          onClick={() => {
            if (!preview.current) return;
            const link = document.createElement("a");
            link.href = preview.current.toDataURL("image/png");
            link.download = "pond-" + scene + ".png";
            link.click();
          }}
        >
          Download PNG
        </button>
      </div>
    </div>
  );
}
