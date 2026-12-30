// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, fireEvent } from "@testing-library/react";
import GameSettings from "../components/GameOptions/GameSettings";
import type { Settings } from "../types/GameOptions";

const BASE: Settings = {
  blur: 0,
  showDescription: false,
  rounds: 10,
  difficulty: "all",
  lives: 5,
  mcHints: { enabled: false, type: "habitat" },
  hangmanHints: { enabled: false, type: "habitat" },
};

afterEach(cleanup);

describe("shared difficulty control", () => {
  it.each(["easy", "medium", "hard"])(
    "changes difficulty for all games to %s",
    (value) => {
      const onChange = vi.fn();
      render(
        <GameSettings onClose={vi.fn()} settings={BASE} onChange={onChange} />,
      );

      fireEvent.change(screen.getByTestId("difficulty-select"), {
        target: { value },
      });

      expect(onChange).toHaveBeenCalledTimes(1);
      const next = onChange.mock.calls[0][0] as Settings;
      expect(next.difficulty).toBe(value);
      // The rest of the settings object travels unchanged.
      expect(next.rounds).toBe(BASE.rounds);
    },
  );

  it("defaults the select to All when difficulty is unset", () => {
    render(
      <GameSettings
        onClose={vi.fn()}
        settings={{ ...BASE, difficulty: undefined }}
        onChange={vi.fn()}
      />,
    );
    expect(
      (screen.getByTestId("difficulty-select") as HTMLSelectElement).value,
    ).toBe("all");
  });
});
