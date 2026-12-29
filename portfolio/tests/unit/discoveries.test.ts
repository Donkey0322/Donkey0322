import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { useDiscoveries } from "@/components/discoveries/discoveries";

afterEach(() => localStorage.clear());

describe("Pond discoveries", () => {
  it("requires all four different seasonal activities for a single season stamp", () => {
    const { result } = renderHook(useDiscoveries);
    act(() => {
      result.current.discover("autumn");
      result.current.discover("summer");
      result.current.discover("winter");
      result.current.discover("autumn");
    });
    expect(result.current.found).not.toContain("seasons");
    act(() => result.current.discover("spring"));
    expect(result.current.found).toContain("seasons");
    expect(result.current.found).toHaveLength(5);
  });

  it("saves note progress without duplicating the bottle stamp", () => {
    const first = renderHook(useDiscoveries);
    act(() => {
      first.result.current.discover("bottle");
      first.result.current.discover("bottle");
    });
    first.unmount();
    const { result } = renderHook(useDiscoveries);
    expect(result.current.notes).toBe(2);
    expect(result.current.found).toEqual(["bottle"]);
  });

  it("keeps the gold stamp after returning to daylight", () => {
    const { result } = renderHook(useDiscoveries);
    act(() => result.current.setNight(true));
    expect(result.current.night).toBe(false);
    act(() => result.current.discover("gold"));
    expect(result.current.night).toBe(true);
    act(() => result.current.setNight(false));
    expect(result.current.night).toBe(false);
    expect(result.current.found).toContain("gold");
  });

  it.each(["{", '{"found":["unknown"],"notes":-3,"night":true}'])(
    "recovers from invalid progress %s",
    (saved) => {
      localStorage.setItem("portfolio:pond:v1", saved);
      const { result } = renderHook(useDiscoveries);
      expect(result.current).toMatchObject({
        found: [],
        notes: 0,
        night: false,
      });
      act(() => result.current.discover("tea"));
      expect(result.current.found).toEqual(["tea"]);
    }
  );
});
