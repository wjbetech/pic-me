// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import App from "../App";
import { persistence } from "../game-core/persistence";

const MODES = [
  { id: "multiple-choice", title: "Multiple Choice" },
  { id: "open-answer", title: "Open Answer" },
  { id: "hangman", title: "Hangman" },
] as const;

beforeEach(() => {
  window.sessionStorage.clear();
  window.localStorage.clear();
});

afterEach(() => {
  cleanup();
  window.sessionStorage.clear();
  window.localStorage.clear();
});

describe.each(["Field Guide", "game selector"])(
  "game settings from the %s",
  (entry) => {
    it.each(MODES)(
      "opens only the settings for $title before starting with saved preferences",
      ({ id, title }) => {
        persistence.config.save("settings", { rounds: 15, lives: 8 });
        render(<App />);
        if (entry === "game selector") {
          fireEvent.click(screen.getByRole("button", { name: "Quiz me" }));
        }
        expect(
          screen.queryByRole("button", { name: "Game settings" }),
        ).toBeNull();
        fireEvent.click(
          screen.getByRole("button", { name: new RegExp(`^${title}`) }),
        );
        const dialog = within(
          screen.getByRole("dialog", { name: title + " settings" }),
        );
        expect(dialog.getByLabelText("Rounds")).toHaveValue("15");
        expect(dialog.getByLabelText("Animal difficulty")).toHaveValue("all");
        const lives = dialog.queryByLabelText("Starting lives");
        const blur = dialog.queryByRole("slider", { name: "Image blur" });
        if (id === "hangman") expect(lives).toHaveValue(8);
        else expect(lives).toBeNull();
        if (id === "multiple-choice") expect(blur).toBeVisible();
        else expect(blur).toBeNull();
        expect(dialog.queryAllByLabelText("Hints")).toHaveLength(
          id === "open-answer" ? 0 : 1,
        );
        expect(persistence.progress.load("mode")).toBeNull();
        fireEvent.click(dialog.getByRole("button", { name: "Start game" }));
        expect(screen.queryByRole("dialog")).toBeNull();
        expect(screen.getByRole("heading", { name: title })).toBeVisible();
        expect(screen.getByText("Round 1 of 15")).toBeVisible();
        if (id === "hangman")
          expect(screen.getByText(/Lives:/)).toHaveTextContent("Lives: 8");
        expect(persistence.progress.load("mode")).toBe(id);
        expect(persistence.progress.load("navigation")).toEqual({
          route: "play",
          mode: id,
        });
      },
    );
  },
);
