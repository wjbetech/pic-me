// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { FakeImage } from "./fakeImage";
import App from "../App";
import Hangman from "../components/Hangman/Hangman";
import OpenAnswer from "../components/OpenAnswer/OpenAnswer";
import { persistence } from "../game-core/persistence";
import type { Settings } from "../types/GameOptions";
import type { Animal } from "../game-core/animal";
import animalsAJson from "../data/animalsA.json";

/**
 * Suite (e): settings-wiring.
 *
 * Proves the full chain promised by "no control lies": panel toggle →
 * durable settings → game renders the configured behavior.
 */
const specimen = (animalsAJson as Animal[])[0];

function seedProgress(key: string, value: unknown) {
  window.sessionStorage.setItem(
    `picme.progress.${key}`,
    JSON.stringify({ savedAt: Date.now(), value }),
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

describe("optional game settings", () => {
  function setHints(game: string, value: string) {
    const section = within(screen.getByRole("group", { name: game }));
    fireEvent.change(section.getByRole("combobox", { name: "Hints" }), {
      target: { value },
    });
  }

  it("saves hints separately and keeps them when switching between the guide and selector", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "Game settings" }));
    setHints("Multiple Choice", "diet");
    fireEvent.click(screen.getByRole("button", { name: "Done" }));
    fireEvent.click(screen.getByRole("button", { name: "Quiz me" }));
    fireEvent.click(screen.getByRole("button", { name: "Game settings" }));
    setHints("Hangman", "description");
    const settings = persistence.config.load<Settings>("settings");
    expect(settings?.mcHints).toEqual({ enabled: true, type: "diet" });
    expect(settings?.hangmanHints).toEqual({
      enabled: true,
      type: "description",
    });
    setHints("Hangman", "off");
    expect(
      persistence.config.load<Settings>("settings")?.hangmanHints?.enabled,
    ).toBe(false);
    expect(
      persistence.config.load<Settings>("settings")?.mcHints?.enabled,
    ).toBe(true);
  });

  it("uses changed settings immediately and lets players reset them", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "Quiz me" }));
    fireEvent.click(screen.getByRole("button", { name: "Game settings" }));
    fireEvent.click(screen.getByRole("button", { name: "More lives" }));
    fireEvent.change(screen.getByRole("combobox", { name: "Rounds" }), {
      target: { value: "20" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Close settings" }));
    fireEvent.click(screen.getByRole("button", { name: /^Hangman/ }));
    expect(screen.getByText("Round 1 of 20")).toBeVisible();
    expect(screen.getByText(/Lives:/)).toHaveTextContent("Lives: 6");
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    fireEvent.click(screen.getByRole("button", { name: "Pick a game" }));
    fireEvent.click(screen.getByRole("button", { name: "Game settings" }));
    fireEvent.click(screen.getByRole("button", { name: "Reset to defaults" }));
    expect(screen.getByLabelText("Starting lives")).toHaveValue(5);
    expect(screen.getByRole("combobox", { name: "Rounds" })).toHaveValue("10");
    expect(persistence.config.load<Settings>("settings")).toMatchObject({
      rounds: 10,
      lives: 5,
    });
  });
});

describe("hangmanHints affect rendered gameplay", () => {
  it("renders the diet hint when enabled and none when disabled", async () => {
    const withDiet: Settings = {
      lives: 5,
      rounds: "all",
      hangmanHints: { enabled: true, type: "diet" },
    };
    seedProgress("hangman", {
      currentAnimal: specimen,
      guessed: [],
      wrong: [],
      livesRemaining: 5,
      score: 0,
      roundsPlayed: 1,
      roundsTotal: "all",
      allRoundsCompleted: false,
      gameState: "playing",
    });

    const { rerender } = render(<Hangman settings={withDiet} />);

    expect(
      await screen.findByText(`Hint: Eats ${specimen.food.join(", ")}`),
    ).toBeInTheDocument();

    rerender(
      <Hangman
        settings={{
          ...withDiet,
          hangmanHints: { enabled: false, type: "diet" },
        }}
      />,
    );
    await waitFor(() => {
      expect(screen.queryByText(/Hint:/i)).toBeNull();
    });
  });
});

describe("Open Answer honors the rounds setting", () => {
  it("locks the round after the configured limit and shows the summary", async () => {
    vi.stubGlobal("Image", FakeImage);
    const seededAt = Date.now() - 5_000;
    window.sessionStorage.setItem(
      "picme.progress.openanswer",
      JSON.stringify({
        savedAt: seededAt,
        value: { currentId: specimen.id, score: 0, roundsPlayed: 1 },
      }),
    );

    render(<OpenAnswer settings={{ rounds: 1 }} />);

    // Gate on the deferred bootstrap's re-save before interacting.
    await waitFor(() => {
      const raw = window.sessionStorage.getItem("picme.progress.openanswer");
      expect(raw).not.toBeNull();
      expect(JSON.parse(raw as string).savedAt).toBeGreaterThan(seededAt);
    });

    const input = screen.getByPlaceholderText(/type the animal name/i);
    fireEvent.change(input, { target: { value: specimen.commonName } });
    fireEvent.click(screen.getByRole("button", { name: /submit answer/i }));

    expect(await screen.findByText("Correct!")).toBeInTheDocument();
    expect(
      await screen.findByText(/All rounds completed!/i),
    ).toBeInTheDocument();

    // Input is locked once the session completes.
    expect(screen.getByPlaceholderText(/type the animal name/i)).toBeDisabled();
    expect(screen.queryByRole("button", { name: /next animal/i })).toBeNull();
  });
});
