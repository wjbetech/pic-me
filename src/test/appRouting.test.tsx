// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import App from "../App";
import { persistence } from "../game-core/persistence";

/**
 * Suite (d): App routing state machine.
 *
 * The router is localStorage/sessionStorage-backed (see docs/HANDOFF.md §3).
 * Tests seed the documented progress-envelope format directly and assert
 * which screen renders — including the stale-route (>10 min) fallback to Home.
 */

const TEN_MIN_MS = 10 * 60 * 1000;

function seedNavigation(
  value: { route: string; mode: string | null },
  ageMs = 0,
) {
  window.sessionStorage.setItem(
    "picme.progress.navigation",
    JSON.stringify({ savedAt: Date.now() - ageMs, value }),
  );
}

beforeEach(() => {
  window.sessionStorage.clear();
  window.localStorage.clear();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  window.sessionStorage.clear();
  window.localStorage.clear();
});

describe("App routing", () => {
  it("fresh visit lands on Home", () => {
    render(<App />);

    expect(
      screen.getByRole("button", { name: /quiz me/i }),
    ).toBeInTheDocument();
  });

  it("stale navigation (>10 min) is discarded and falls back to Home", () => {
    seedNavigation({ route: "play", mode: "hangman" }, TEN_MIN_MS + 5_000);

    render(<App />);

    // Home renders, not the Hangman screen the stale envelope pointed at.
    // (The homepage legitimately *mentions* Hangman as a mode tile, so
    // assert on the game screen's unique "Lives" counter instead.)
    expect(
      screen.getByRole("button", { name: /quiz me/i }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Lives:/i)).toBeNull();

    // Stale progress for games must not survive either (same TTL group).
    expect(persistence.progress.load("hangman")).toBeNull();
  });

  it("valid navigation resumes mid-game within the TTL window", () => {
    seedNavigation({ route: "play", mode: "hangman" });

    render(<App />);

    expect(
      screen.getByRole("heading", { name: /^Hangman/ }),
    ).toBeInTheDocument();
  });

  it("restores the selector without starting a game or showing settings", () => {
    seedNavigation({ route: "options", mode: "open-answer" });
    render(<App />);
    expect(screen.getByRole("heading", { name: "Pick a game!" })).toBeVisible();
    expect(screen.getByRole("button", { name: /^Open Answer/ })).toBeEnabled();
    expect(screen.queryByRole("combobox")).toBeNull();
    expect(screen.queryByRole("button", { name: "Continue" })).toBeNull();
  });

  it("recovers old Hangman setup sessions at the new game picker", () => {
    seedNavigation({ route: "hangman-config", mode: "hangman" });
    render(<App />);
    expect(screen.getByRole("heading", { name: "Pick a game!" })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: /^Hangman/ }));
    expect(screen.getByLabelText("Starting lives")).toHaveValue(5);
  });

  it("returns to the picker after leaving a game", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /^Hangman/ }));
    fireEvent.click(screen.getByRole("button", { name: "Start game" }));
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    fireEvent.click(screen.getByRole("button", { name: "Pick a game" }));
    expect(screen.getByRole("heading", { name: "Pick a game!" })).toBeVisible();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it.each(["immediately", "after reloading"])(
    "returns to the same spot and game card when leaving for home %s",
    async (when) => {
      const scrollTo = vi.fn();
      vi.stubGlobal("scrollTo", scrollTo);
      render(<App />);
      vi.stubGlobal("scrollY", 1420);
      const card = screen.getByRole("button", { name: /^Hangman/ });
      card.focus();
      fireEvent.click(card);
      fireEvent.click(screen.getByRole("button", { name: "Start game" }));

      vi.stubGlobal("scrollY", 0);
      if (when === "after reloading") {
        cleanup();
        render(<App />);
      }
      scrollTo.mockClear();
      fireEvent.click(screen.getByRole("button", { name: "Back" }));
      fireEvent.click(screen.getByRole("button", { name: /Back to home/i }));
      await waitFor(() => {
        expect(scrollTo).toHaveBeenLastCalledWith(
          expect.objectContaining({ top: 1420, behavior: "instant" }),
        );
        expect(screen.getByRole("button", { name: /^Hangman/ })).toHaveFocus();
      });
      expect(persistence.progress.load("homePosition")).toBeNull();
    },
  );
});
