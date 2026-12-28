import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import {
  Discoveries,
  useDiscoveries,
} from "@/components/discoveries/discoveries";
import SeasonPicker from "@/components/seasons/SeasonPicker";
import { STORAGE_KEY } from "@/lib/season/types";
import { SeasonProvider } from "@/providers/season";

function Picker({ explore = false }: { explore?: boolean }) {
  const pond = useDiscoveries();
  return (
    <SeasonProvider>
      <Discoveries.Provider value={pond}>
        <SeasonPicker explore={explore} />
      </Discoveries.Provider>
    </SeasonProvider>
  );
}

afterEach(() => {
  document.documentElement.removeAttribute("data-season");
  localStorage.clear();
});

describe("Season picker", () => {
  it("starts with the pre-painted season and exposes the four choices on demand", () => {
    document.documentElement.dataset.season = "spring";
    render(<Picker />);
    const trigger = screen.getByRole("button", { name: "Season: Spring" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("group")).toBeNull();

    fireEvent.click(trigger);
    const menu = within(screen.getByRole("group", { name: "Season" }));
    expect(menu.getAllByRole("button")).toHaveLength(4);
    expect(
      menu.getByRole("button", { name: "Switch to Spring" })
    ).toHaveFocus();
    fireEvent.click(menu.getByRole("button", { name: "Switch to Winter" }));
    expect(document.documentElement.dataset.season).toBe("winter");
    expect(localStorage.getItem(STORAGE_KEY)).toBe("winter");
    expect(trigger).toHaveAccessibleName("Season: Winter");
    expect(trigger).toHaveFocus();
  });

  it("wraps keyboard focus and cancels without changing the selection", () => {
    render(<Picker explore />);
    const trigger = screen.getByRole("button", { name: "Season: Summer" });
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    fireEvent.keyDown(document.activeElement!, { key: "ArrowUp" });
    fireEvent.keyDown(document.activeElement!, { key: "ArrowUp" });
    expect(
      screen.getByRole("button", { name: "Switch to Winter" })
    ).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(trigger).toHaveFocus();
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it("only offers an unlocked night on the exploration screen", () => {
    localStorage.setItem(
      "portfolio:pond:v1",
      JSON.stringify({ found: ["gold"], notes: 0, night: true })
    );
    const { rerender } = render(<Picker />);
    fireEvent.click(screen.getByRole("button", { name: "Season: Summer" }));
    expect(
      screen.queryByRole("button", { name: "Switch to Moonlit Night" })
    ).toBeNull();
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    rerender(<Picker explore />);
    fireEvent.click(
      screen.getByRole("button", { name: "Season: Moonlit Night" })
    );
    expect(
      screen.getByRole("button", { name: "Switch to Moonlit Night" })
    ).toHaveFocus();
  });
});
