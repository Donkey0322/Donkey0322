import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";

import {
  Discoveries,
  useDiscoveries,
} from "@/components/discoveries/discoveries";
import Journal from "@/components/journal/Journal";
import { PROFILE, PROJECTS } from "@/lib/site/profile";

// jsdom lacks the native modal methods. Playwright covers modal focus and dismissal.
beforeAll(() => {
  if ("showModal" in HTMLDialogElement.prototype) return;
  Object.assign(HTMLDialogElement.prototype, {
    showModal(this: HTMLDialogElement) {
      this.open = true;
    },
    close(this: HTMLDialogElement) {
      this.open = false;
    },
  });
  return () => {
    Reflect.deleteProperty(HTMLDialogElement.prototype, "showModal");
    Reflect.deleteProperty(HTMLDialogElement.prototype, "close");
  };
});
afterEach(() => {
  localStorage.clear();
  history.replaceState(null, "", "/");
});

function Notebook({ chapter }: { chapter: "about" | "projects" }) {
  const pond = useDiscoveries();
  return (
    <Discoveries.Provider value={pond}>
      <Journal selection={{ chapter, index: 0 }} close={() => {}} />
    </Discoveries.Provider>
  );
}

describe("Journal", () => {
  it("shows the biography and links to the résumé viewer", () => {
    render(<Notebook chapter="about" />);
    expect(screen.getByText(PROFILE.summary)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Résumé" })).toHaveAttribute(
      "href",
      "/resume"
    );
    expect(screen.getByRole("link", { name: "Email" })).toHaveAttribute(
      "href",
      "mailto:" + PROFILE.email
    );
    fireEvent.click(screen.getByRole("button", { name: "Education" }));
    for (const entry of PROFILE.education)
      expect(screen.getByText(entry.school)).toBeVisible();
  });

  it("wraps through the project pages and shows only available destinations", () => {
    render(<Notebook chapter="projects" />);
    expect(
      screen.getByRole("link", { name: "View on GitHub" })
    ).toHaveAttribute("href", "https://github.com/Donkey0322/JobRadar-AI");
    fireEvent.click(screen.getByRole("button", { name: "Previous project" }));
    expect(
      screen.getByRole("heading", { name: "Heureuse Heure" })
    ).toBeVisible();
    expect(screen.getByText("Live")).toBeVisible();
    expect(screen.queryByText("Coming soon")).toBeNull();
    expect(screen.getByRole("link", { name: "Play online" })).toHaveAttribute(
      "href",
      "https://heureuse.donkeylee.com"
    );
    expect(
      screen.getByRole("link", { name: "View on GitHub" })
    ).toHaveAttribute("href", "https://github.com/Donkey0322/heureuse-heure");
    expect(screen.getByText(/London detective/)).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Show the name" }));
    expect(screen.getByText("Sherlock Holmes")).toBeVisible();
    const word = screen.getByRole("button", { name: "One word" });
    fireEvent.click(word);
    expect(word).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("“Elementary.”")).toBeVisible();
    expect(screen.queryByText("Sherlock Holmes")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Next project" }));
    expect(
      screen.getByRole("heading", { name: PROJECTS[0].title })
    ).toBeVisible();
    fireEvent.click(screen.getByText("Read the story"));
    expect(screen.getByText(PROJECTS[0].description)).toBeVisible();
  });
  it("changes the reaction caption and resets the strip on return", () => {
    render(<Notebook chapter="projects" />);
    const next = screen.getByRole("button", { name: "Next project" });
    fireEvent.click(next);
    expect(screen.getByRole("heading", { name: "Kangxi LaiTu" })).toBeVisible();
    expect(screen.queryByRole("link")).toBeNull();
    const frame = screen.getByRole("button", { name: "The double take" });
    fireEvent.click(frame);
    expect(frame).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText(/deployed on a Friday/)).toBeVisible();
    fireEvent.click(next);
    fireEvent.click(screen.getByRole("button", { name: "Previous project" }));
    expect(screen.getByRole("button", { name: "The setup" })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
  });
});
