// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import GrownUps from "../components/grownups/GrownUps";
import { persistence } from "../game-core/persistence";

function showGuide() {
  const actions = {
    onGuide: vi.fn(),
    onPlay: vi.fn(),
    onWildlife: vi.fn(),
    onPractice: vi.fn(),
    onCredits: vi.fn(),
  };
  const view = render(<GrownUps {...actions} />);
  return { ...view, actions };
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  persistence.progress.clear("lesson");
});

describe("For adults", () => {
  it("offers a family activity and remembers the selected classroom lesson in this tab", () => {
    const { unmount } = showGuide();
    expect(screen.getByRole("radio", { name: "At home" })).toBeChecked();
    expect(screen.getByText("10 min")).toBeVisible();
    const lesson = screen.getByRole("region", {
      name: "Play animal detective",
    });
    expect(within(lesson).getAllByRole("listitem")).toHaveLength(3);

    fireEvent.click(screen.getByRole("radio", { name: "In class" }));
    expect(screen.getByText("25 min")).toBeVisible();
    expect(screen.queryByText("Play animal detective")).toBeNull();
    expect(screen.getByText(/two sheets per pair/)).toBeVisible();
    expect(screen.getByText(/multilingual groups/)).toBeVisible();
    unmount();
    showGuide();
    expect(screen.getByRole("radio", { name: "In class" })).toBeChecked();
    expect(
      screen.getByRole("heading", { name: "Make a class field guide" }),
    ).toBeVisible();
  });

  it("prints the selected plan with a separate learner worksheet", () => {
    const print = vi.spyOn(window, "print").mockImplementation(() => {});
    showGuide();
    expect(
      screen.getByText(/Use the worksheet for a second guessing game/),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: "In class" }));
    expect(screen.queryByText(/second guessing game/)).toBeNull();
    expect(
      screen.getByText(/two copies of the worksheet per pair/),
    ).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", { name: "Print plan & worksheet" }),
    );
    expect(print).toHaveBeenCalledTimes(1);
    expect(screen.getByText("My animal field notes")).toBeInTheDocument();
    expect(
      screen.getByText(/Fold back along the dotted line/),
    ).toBeInTheDocument();
    expect(screen.getByText("Make a class field guide")).toBeInTheDocument();
  });

  it("links directly to the guide, learning activities, game picker and media credits", () => {
    const { actions } = showGuide();
    fireEvent.click(screen.getByText("Where do the photos come from?"));
    for (const [label, handler] of [
      ["Open the Field Guide", actions.onGuide],
      ["Try Quick quiz", actions.onPractice],
      ["Choose a game", actions.onPlay],
      ["Help wildlife", actions.onWildlife],
      ["View photo credits", actions.onCredits],
    ] as const) {
      fireEvent.click(screen.getByRole("button", { name: label }));
      expect(handler).toHaveBeenCalledTimes(1);
    }
  });
});
