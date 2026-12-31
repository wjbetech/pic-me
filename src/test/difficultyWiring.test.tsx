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
      const onStart = vi.fn();
      render(
        <GameSettings
          mode="open-answer"
          onClose={vi.fn()}
          settings={BASE}
          onStart={onStart}
        />,
      );

      fireEvent.change(screen.getByTestId("difficulty-select"), {
        target: { value },
      });

      expect(onStart).not.toHaveBeenCalled();
      fireEvent.click(screen.getByRole("button", { name: "Start game" }));
      expect(onStart).toHaveBeenCalledExactlyOnceWith({
        ...BASE,
        difficulty: value,
      });
    },
  );

  it("defaults the select to All when difficulty is unset", () => {
    render(
      <GameSettings
        mode="open-answer"
        onClose={vi.fn()}
        settings={{ ...BASE, difficulty: undefined }}
        onStart={vi.fn()}
      />,
    );
    expect(
      (screen.getByTestId("difficulty-select") as HTMLSelectElement).value,
    ).toBe("all");
  });
});
