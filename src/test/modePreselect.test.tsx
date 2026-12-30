// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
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
  "one-tap play from the %s",
  (entry) => {
    it.each(MODES)(
      "starts $title directly using the saved preferences",
      ({ id, title }) => {
        persistence.config.save("settings", { rounds: 15, lives: 8 });
        render(<App />);
        if (entry === "game selector") {
          fireEvent.click(screen.getByRole("button", { name: "Quiz me" }));
        }
        fireEvent.click(
          screen.getByRole("button", { name: new RegExp(`^${title}`) }),
        );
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
