// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import OpenAnswer from "../components/OpenAnswer/OpenAnswer";
import OpenAnswerForm from "../components/OpenAnswer/OpenAnswerForm";
import { persistence } from "../game-core/persistence";

afterEach(() => {
  cleanup();
  persistence.progress.clear("openanswer");
});

function submit(value: string) {
  fireEvent.change(screen.getByRole("textbox"), { target: { value } });
  fireEvent.click(screen.getByRole("button", { name: "Submit answer" }));
}

describe("Open Answer spelling support", () => {
  it.each([
    ["Bottlenose Dolphin", "  DOLPHin ", "Keep going! Try B… Dolphin."],
    ["Great White Shark", "shark", "Keep going! Try G… W… Shark."],
    ["Great White Shark", "white   shark", "Keep going! Try G… White Shark."],
    ["Jellyfish", "fish", "Try again! The name starts with J."],
    ["Wolf", "dog", "Try again! The name starts with W."],
    ["Arctic Fox", "Red Fox", "Try again! The name starts with A."],
    ["Blue Whale", "blue", "Next word starts with W."],
    ["Jerboa", "Jerbo", "Almost! Add one more letter."],
    ["Jerboa", "JER", "Keep going! Next letter is B."],
    ["Jerboa", "Jeeboa", "Try starting with “Jer…”"],
    ["Jerboa", "jerboe", "Almost! Check the last letter."],
    ["Arctic Fox", "arcticfox", "Try a space after “Arctic”."],
    ["Jerboa", "jerboas", "Almost! Check the ending."],
    ["Turtle", "Sea turtl", "Almost! Add one more letter."],
    ["Blue Whale", " ", "Type a name first."],
  ])("gives a specific hint for %s after “%s”", (answer, guess, hint) => {
    render(
      <OpenAnswerForm
        answer={answer}
        solved={false}
        onSubmit={() => false}
        onReveal={vi.fn()}
      />,
    );
    submit(guess);
    expect(screen.getByRole("status")).toHaveTextContent(hint);
    expect(screen.getByRole("button", { name: "Show name" })).toBeEnabled();
  });

  it.each(["complete", "reveal"])(
    "keeps the round open after a partial answer, then lets the child %s the name",
    async (action) => {
      persistence.progress.save("openanswer", {
        currentId: "d-2",
        score: 0,
        roundsPlayed: 1,
      });
      render(<OpenAnswer settings={{ rounds: 1 }} />);
      const field = await screen.findByRole("textbox", {}, { timeout: 3000 });
      submit("dolphin");
      expect(screen.getByText("Keep going! Try B… Dolphin.")).toBeVisible();
      expect(field).toBeEnabled();
      expect(screen.getByText(/Score:/)).toHaveTextContent("Score: 0");
      if (action === "complete") submit("bottlenose dolphin");
      else fireEvent.click(screen.getByRole("button", { name: "Show name" }));
      expect(field).toBeDisabled();
      expect(field).toHaveValue("Bottlenose Dolphin");
      expect(screen.getByText(/Score:/)).toHaveTextContent(
        action === "complete" ? "Score: 1" : "Score: 0",
      );
    },
  );
});
