// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import HelpWildlife from "../components/wildlife/HelpWildlife";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function click(name: string | RegExp) {
  fireEvent.click(screen.getByRole("button", { name }));
}

describe("Help wildlife", () => {
  it("offers a second try, explains the choices and restarts without losing focus", () => {
    render(<HelpWildlife onExplore={vi.fn()} onPlay={vi.fn()} />);
    const challenge = within(
      screen.getByRole("region", { name: "Wildlife choices" }),
    );
    click("A new plastic bottle every day");
    expect(challenge.getByRole("status")).toHaveTextContent(/tomorrow/);
    expect(challenge.queryByText("Next animal")).toBeNull();
    click("One bottle I can refill");
    expect(challenge.getByText(/Rain can wash/)).toBeVisible();
    expect(challenge.getByText("Next animal")).toHaveFocus();
    click("Next animal");
    expect(
      challenge.getByRole("heading", { name: /Arctic fox/ }),
    ).toHaveFocus();
    click("Use binoculars from far away");
    click("Next animal");
    click("Home in my lunch box");
    expect(challenge.getByText(/Three good choices/)).toBeVisible();
    expect(challenge.getByText(/scraps/)).toBeVisible();
    click("Play again");
    expect(
      challenge.getByRole("heading", { name: /Sea turtle/ }),
    ).toHaveFocus();
    expect(challenge.getByText("1 of 3")).toBeVisible();
  });

  it("keeps each project's checklist separate and only for this visit", () => {
    const { unmount } = render(
      <HelpWildlife onExplore={vi.fn()} onPlay={vi.fn()} />,
    );
    fireEvent.click(screen.getAllByRole("checkbox")[0]);
    expect(screen.getByText("1 of 3 done")).toBeVisible();
    click("Draw a habitat map");
    expect(screen.getByText("0 of 3 done")).toBeVisible();
    screen.getAllByRole("checkbox").forEach((box) => fireEvent.click(box));
    expect(screen.getByText("Project complete!")).toBeVisible();
    click("Pack a low-waste snack");
    expect(screen.getAllByRole("checkbox")[0]).toBeChecked();
    unmount();
    render(<HelpWildlife onExplore={vi.fn()} onPlay={vi.fn()} />);
    expect(screen.getByText("0 of 3 done")).toBeVisible();
  });

  it("offers a printable activity, sources and paths to the guide and games", () => {
    const print = vi.spyOn(window, "print").mockImplementation(() => {});
    const guide = vi.fn();
    const play = vi.fn();
    render(<HelpWildlife onExplore={guide} onPlay={play} />);
    click("Watch from a window");
    expect(
      screen.getByRole("article", { name: "Watch from a window" }),
    ).toBeVisible();
    click("Print project");
    expect(print).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByText("Sources for adults"));
    expect(
      screen.getByRole("link", { name: "Helping sea turtles" }),
    ).toHaveAttribute("href", expect.stringContaining("fisheries.noaa.gov"));
    click("Explore animals");
    click("Pick a game");
    expect(guide).toHaveBeenCalledOnce();
    expect(play).toHaveBeenCalledOnce();
  });

  it("prepares the printed work area for only the chosen project", () => {
    render(<HelpWildlife onExplore={vi.fn()} onPlay={vi.fn()} />);
    expect(screen.getByText("My usual snack")).toBeInTheDocument();
    expect(screen.getByText("My new snack")).toBeInTheDocument();
    click("Watch from a window");
    expect(screen.queryByText("My usual snack")).toBeNull();
    expect(screen.getByText(/Draw the animal you spotted/)).toBeInTheDocument();
    click("Draw a habitat map");
    expect(screen.queryByText(/Draw the animal you spotted/)).toBeNull();
    expect(screen.getByText(/Draw your map/)).toBeInTheDocument();
  });
});
