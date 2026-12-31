// @vitest-environment jsdom
import { afterEach, expect, it } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import App from "../App";
import { persistence } from "../game-core/persistence";
import { resolveSelection, studyRounds } from "../game-core/study";
import type { Animal } from "../game-core/animal";

afterEach(() => {
  cleanup();
  sessionStorage.clear();
  localStorage.clear();
  history.replaceState(null, "", "/");
});

function click(name: string | RegExp) {
  fireEvent.click(screen.getByRole("button", { name }));
}

async function library() {
  history.replaceState(null, "", "/animals");
  render(<App />);
  return screen.findByRole(
    "combobox",
    { name: "Animal group" },
    { timeout: 3000 },
  );
}

function reload() {
  cleanup();
  render(<App />);
}

const amphibians: Record<string, string> = {
  "a-7": "Axolotl",
  "f-2": "Bullfrog",
  "n-2": "Newt",
};
const names = () => screen.findByRole("group", { name: "Animal names" });

it("quizzes only the studied group, keeps order across reloads and returns to the group", async () => {
  persistence.config.save("settings", { difficulty: "hard", rounds: 10 });
  fireEvent.change(await library(), { target: { value: "Amphibians" } });
  click("Quiz me on these");
  expect(screen.getByText(/3 amphibians/)).toBeVisible();
  click(/^Multiple Choice/);
  click("Start game");
  const seen = new Set<string>();
  for (let round = 1; round <= 3; round++) {
    const choices = within(await names()).getAllByRole("button");
    expect(choices).toHaveLength(3);
    for (const name of Object.values(amphibians)) {
      expect(screen.getByRole("button", { name })).toBeEnabled();
    }
    expect(screen.getByText("Round " + round + " of 3")).toBeVisible();
    const id = persistence.progress.load<string>("multichoice.current")!;
    seen.add(id);
    if (round === 2) {
      const miss = choices.find(
        (button) => !button.textContent?.includes(amphibians[id]),
      )!;
      const next = choices[(choices.indexOf(miss) + 1) % choices.length];
      miss.focus();
      fireEvent.click(miss, { detail: 0 });
      expect(miss).toBeDisabled();
      expect(next).toHaveFocus();
      expect(screen.getByText(/Try again! Starts with/)).toBeVisible();
      const order = choices.map((button) => button.textContent);
      reload();
      const restored = within(await names()).getAllByRole("button");
      expect(restored.map((button) => button.textContent)).toEqual(order);
      expect(restored[choices.indexOf(miss)]).toBeDisabled();
      expect(persistence.progress.load("multichoice.current")).toBe(id);
      expect(screen.getByText("Round 2 of 3")).toBeVisible();
    }
    click(amphibians[id]);
    if (round < 3) click("Next animal");
  }
  expect(seen).toEqual(new Set(Object.keys(amphibians)));
  expect(screen.getByText("All rounds completed!")).toBeVisible();
  click("Pick a game");
  expect(screen.getByText(/3 amphibians/)).toBeVisible();
  click("Use all animals");
  expect(screen.queryByText(/3 amphibians/)).toBeNull();
  click(/^Multiple Choice/);
  expect(screen.getByLabelText("Animal difficulty")).toHaveValue("hard");
});

it("keeps longer class settings in this tab without changing future games", async () => {
  persistence.config.save("settings", { difficulty: "easy", rounds: 5 });
  fireEvent.change(await library(), { target: { value: "Birds" } });
  click("Quiz me on these");
  click(/^Multiple Choice/);
  expect(screen.queryByLabelText("Animal difficulty")).toBeNull();
  fireEvent.change(screen.getByLabelText("Rounds"), {
    target: { value: "all" },
  });
  fireEvent.click(screen.getByLabelText("Use written clues instead of photos"));
  click("Start game");
  await names();
  reload();
  await names();
  click("Back");
  click("Pick a game");
  click(/^Multiple Choice/);
  expect(screen.getByLabelText("Rounds")).toHaveValue("all");
  expect(
    screen.getByLabelText("Use written clues instead of photos"),
  ).toBeChecked();
  click("Close settings");
  click("Use all animals");
  click(/^Multiple Choice/);
  expect(screen.getByLabelText("Animal difficulty")).toHaveValue("easy");
  expect(screen.getByLabelText("Rounds")).toHaveValue("5");
  expect(
    screen.getByLabelText("Use written clues instead of photos"),
  ).not.toBeChecked();
});

it.each(["Hangman", "Open Answer", "Multiple Choice"])(
  "plays a single matching animal in %s",
  async (mode) => {
    await library();
    const search = screen.getByRole("searchbox");
    fireEvent.change(search, { target: { value: "no match here" } });
    expect(screen.getByRole("button", { name: "Quiz me" })).toBeDisabled();
    fireEvent.change(search, { target: { value: "sea turtle" } });
    click("Quiz me on this");
    expect(
      JSON.stringify(persistence.progress.load("navigation")),
    ).not.toContain("sea turtle");
    click(new RegExp("^" + mode));
    click("Start game");
    expect(await screen.findByText("Round 1 of 1")).toBeVisible();
    if (mode === "Hangman") {
      await screen.findByRole("button", { name: "T" });
      for (const key of "turtle") fireEvent.keyDown(window, { key });
    } else if (mode === "Open Answer") {
      fireEvent.change(await screen.findByLabelText("Animal name"), {
        target: { value: "sea turtle" },
      });
      click("Submit answer");
    } else {
      expect(within(await names()).getAllByRole("button")).toHaveLength(4);
      click("Turtle");
    }
    expect(screen.getByText("All rounds completed!")).toBeVisible();
    expect(screen.getByRole("heading", { name: "Turtle" })).toBeVisible();
  },
);

it("rejects duplicate and missing IDs and caps even endless rounds at the set size", () => {
  const animals = [{ id: "a" }, { id: "b" }] as Animal[];
  for (const invalid of [[], ["a", "a"], ["a", "x"], "a", null]) {
    expect(resolveSelection(animals, invalid)).toBeUndefined();
  }
  expect(resolveSelection(animals, ["b", "a"])).toEqual([
    animals[1],
    animals[0],
  ]);
  expect(studyRounds(2, "all")).toBe(2);
  expect(studyRounds(31, 5)).toBe(5);
});
