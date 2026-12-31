// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import App from "../App";
import { persistence } from "../game-core/persistence";
import { entries } from "../data/wildlife";
import MultiChoice from "../components/MultiChoice/MultiChoice";
import OpenAnswer from "../components/OpenAnswer/OpenAnswer";
import Hangman from "../components/Hangman/Hangman";

afterEach(() => {
  cleanup();
  sessionStorage.clear();
  localStorage.clear();
});

function click(name: string | RegExp) {
  fireEvent.click(screen.getByRole("button", { name }));
}

describe("Field guide", () => {
  it("routes Quiz me to the game selector and keeps the selected animal", () => {
    render(<App />);
    click("Wolf");
    click("How to help");
    expect(screen.getByText(/Take leftovers home/)).toBeVisible();
    click("Quiz me");
    expect(screen.getByRole("heading", { name: "Pick a game!" })).toBeVisible();
    expect(
      screen.getByRole("button", { name: /^Multiple Choice/ }),
    ).toBeEnabled();
    click("Field guide");
    expect(screen.getByRole("heading", { name: "Wolf" })).toBeVisible();
    const nav = within(screen.getByRole("navigation", { name: "Main" }));
    expect(nav.getByRole("link", { name: "Games" })).toHaveAttribute(
      "href",
      "#games",
    );
  });

  it("uses one animal to practice picking, finding a letter and spelling before choosing a game", () => {
    render(<App />);
    click("Quick quiz");
    const quiz = within(screen.getByRole("dialog", { name: "Quick quiz" }));
    const animal = entries.find(
      (item) => item.description === quiz.getByRole("img").getAttribute("alt"),
    )!;
    expect(animal.name).not.toBe("Cheetah");
    function play(name: string) {
      fireEvent.click(quiz.getByRole("button", { name }));
    }
    play("Give me a hint");
    expect(quiz.getByRole("status")).toHaveTextContent(animal.description);
    const wrong = quiz.getByRole("button", { name: animal.otherNames[0] });
    wrong.focus();
    play(animal.otherNames[0]);
    expect(wrong).toBeDisabled();
    expect(quiz.getByRole("group")).toContainElement(
      document.activeElement as HTMLElement,
    );
    expect(wrong).not.toHaveFocus();
    expect(quiz.getByText("Try again!")).toBeVisible();
    play(animal.name);
    play("Try Hangman");
    expect(quiz.getByText("2 of 3")).toBeVisible();
    play(animal.name[0]);
    play("Try Open Answer");
    const input = quiz.getByRole("textbox");
    fireEvent.change(input, { target: { value: "?" } });
    play("Submit answer");
    expect(quiz.getByRole("status")).toHaveTextContent(animal.name);
    fireEvent.change(input, { target: { value: animal.name.toLowerCase() } });
    play("Submit answer");
    expect(quiz.getByText(animal.help)).toBeVisible();
    expect(persistence.progress.load("multichoice.current")).toBeNull();
    play("Choose a game");
    expect(screen.getByRole("heading", { name: "Pick a game!" })).toBeVisible();
  });

  it("closes practice without losing the guide or its conservation tip", () => {
    render(<App />);
    click("Zebra");
    click("How to help");
    click("Quick quiz");
    click("Back to guide");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("heading", { name: "Zebra" })).toBeVisible();
    expect(screen.getByText(/Keeping paths open/)).toBeVisible();
  });

  it("disables blur for written clues and discards changes when settings close", () => {
    render(<App />);
    click("Quiz me");
    expect(screen.queryByRole("slider")).toBeNull();
    click(/^Multiple Choice/);
    const blur = screen.getByRole("slider", { name: "Image blur" });
    expect(blur).toBeEnabled();
    fireEvent.click(screen.getByLabelText(/Use written clues/));
    expect(blur).toBeDisabled();
    click("Close settings");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("heading", { name: "Pick a game!" })).toBeVisible();
    click(/^Multiple Choice/);
    expect(screen.getByLabelText(/Use written clues/)).not.toBeChecked();
    expect(screen.getByRole("slider")).toBeEnabled();
  });
});

describe("Game board", () => {
  const settings = { rounds: 1, showDescription: false, blur: 0 };
  it("keeps the final Multiple Choice question playable after a photo error and remembers its result", async () => {
    persistence.progress.save("multichoice.current", "c-3");
    const { unmount } = render(<MultiChoice settings={settings} />);
    const image = await screen.findByRole("img");
    expect(image.getAttribute("alt")).not.toMatch(/cheetah/i);
    fireEvent.error(image);
    expect(screen.getByText(/A spotted cat/)).toBeInTheDocument();
    expect(screen.queryByText(/All rounds completed/)).toBeNull();
    click("Cheetah");
    expect(screen.getByText("All rounds completed!")).toBeInTheDocument();
    unmount();
    render(<MultiChoice settings={settings} />);
    expect(
      await screen.findByText("All rounds completed!"),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Next animal/i })).toBeNull();
  });

  it("lets a child reveal a spelling after a miss without awarding a point", async () => {
    persistence.progress.save("openanswer", {
      currentId: "t-2",
      score: 0,
      roundsPlayed: 1,
    });
    render(<OpenAnswer settings={settings} />);
    fireEvent.change(await screen.findByRole("textbox"), {
      target: { value: "seal" },
    });
    click("Submit answer");
    click("Show name");
    expect(screen.getByRole("textbox")).toHaveValue("Turtle");
    expect(screen.getByText("All rounds completed!")).toBeInTheDocument();
    expect(screen.getByText(/Score:/)).toHaveTextContent("Score: 0");
  });

  it("ignores typing behind the exit dialog and finishes Hangman on the last letter", async () => {
    persistence.progress.save("hangman", {
      currentAnimal: { commonName: "Zebra" },
      roundsPlayed: 1,
    });
    render(<Hangman settings={settings} />);
    await screen.findByRole("button", { name: "Z" });
    click("Back");
    fireEvent.keyDown(window, { key: "z" });
    click("Close");
    expect(screen.getByRole("button", { name: "Z" })).toBeEnabled();
    for (const key of "zebra") fireEvent.keyDown(window, { key });
    expect(screen.getByText("All rounds completed!")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Next animal/ })).toBeNull();
  });
});
