import { preload } from "react-dom";

import Pond from "@/components/pond/Pond";
import { PROJECTS } from "@/lib/site/profile";

export default function Home() {
  // Load the paper and koi first, then warm the second scene while visitors
  // play with the water. CSS background images otherwise wait for the reveal.
  preload("/pond/cover.jpg", { as: "image", fetchPriority: "high" });
  preload("/pond/koi.webp", { as: "image", fetchPriority: "high" });
  const scenery = [
    "pond",
    "book",
    "paper",
    "frog",
    "koi-portrait",
    "landscape",
    "duet",
    "stamps",
    "stone-0",
    "stone-1",
    "stone-2",
    ...PROJECTS.map((project) => project.slug),
  ];
  for (const asset of scenery) {
    preload(`/pond/${asset}.webp`, { as: "image", fetchPriority: "low" });
  }
  return <Pond />;
}
