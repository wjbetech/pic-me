// @vitest-environment jsdom
import { afterEach, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import Hangman from "../components/Hangman/Hangman";
import animalsJ from "../data/animalsJ.json";
import type { Animal } from "../game-core/animal";
import { persistence } from "../game-core/persistence";
import { photoByAnimal } from "../media/photos";

function animal(name: string): Animal {
  const record = animalsJ.find((a) => a.commonName === name) as Animal;
  return { ...record, images: [{ url: photoByAnimal.get(record.id)!.src }] };
}

const jay = animal("Jay");
const game = (
  <Hangman
    selection={[jay, animal("Jaguar")]}
    settings={{ lives: 5, rounds: 2 }}
  />
);

afterEach(() => {
  cleanup();
  persistence.progress.clear("hangman");
});

function guess(letters: string) {
  for (const key of letters) fireEvent.keyDown(window, { key });
}

it("explains a loss, marks only missed letters, then resets for the next animal", async () => {
  render(game);
  await screen.findByRole("group", { name: "Pick a letter" });
  guess("jbcde");
  expect(screen.getByText(/Lives:/)).toHaveTextContent("Lives: 1");
  expect(screen.queryByText("Out of lives!")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "X" }));

  expect(
    screen.getByRole("status", { name: /Out of lives!.*The answer is Jay/ }),
  ).toHaveFocus();
  expect(screen.getByText("Out of lives!")).toBeVisible();
  expect(screen.getByText("The answer is")).toBeVisible();
  expect(screen.getByRole("heading", { name: "Jay" })).toBeVisible();
  expect(screen.getByText("J")).not.toHaveAttribute("data-missed", "true");
  for (const letter of ["A", "Y"]) {
    expect(screen.getByText(letter)).toHaveAttribute("data-missed", "true");
  }
  expect(screen.getByText("Now you know its name!")).toBeVisible();
  expect(screen.getByText(jay.description[0])).toBeVisible();
  expect(screen.getByText(/Score:/)).toHaveTextContent("Score: 0");
  expect(screen.queryByText("Correct!")).toBeNull();

  fireEvent.click(screen.getByRole("button", { name: "Next animal" }));
  expect(screen.queryByText("Out of lives!")).toBeNull();
  expect(screen.getByText(/Lives:/)).toHaveTextContent("Lives: 5");
  expect(screen.getByRole("button", { name: "J" })).toBeEnabled();
  guess("jagur");
  expect(screen.getByText("Correct!")).toBeVisible();
  expect(screen.getByText("J")).not.toHaveAttribute("data-missed", "true");
  expect(screen.getByText(/Score:/)).toHaveTextContent("Score: 1");
  expect(screen.queryByText("Out of lives!")).toBeNull();
});

it("keeps the final loss and previously earned point after reloading", async () => {
  const { unmount } = render(game);
  await screen.findByRole("group", { name: "Pick a letter" });
  guess("jay");
  fireEvent.click(screen.getByRole("button", { name: "Next animal" }));
  guess("bcdex");
  expect(screen.getByText("Out of lives!")).toBeVisible();
  unmount();

  render(game);
  expect(await screen.findByRole("heading", { name: "Jaguar" })).toBeVisible();
  expect(
    screen.getByRole("status", { name: /Out of lives!.*The answer is Jaguar/ }),
  ).toHaveFocus();
  expect(screen.getByText(/Score:/)).toHaveTextContent("Score: 1");
  expect(screen.getByText("All rounds completed!")).toBeVisible();
  expect(screen.getByRole("button", { name: "Pick a game" })).toBeEnabled();
  expect(screen.queryByRole("button", { name: "Next animal" })).toBeNull();
});
