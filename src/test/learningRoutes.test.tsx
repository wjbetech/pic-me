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
import catalog from "../media/catalog.json";
import { photoByAnimal } from "../media/photos";

afterEach(() => {
  cleanup();
  sessionStorage.clear();
  localStorage.clear();
  history.replaceState(null, "", "/");
});

function open(path: string) {
  history.replaceState(null, "", path);
  render(<App />);
}

it("links to the guides and serves the shelf from local thumbnails", () => {
  open("/");
  const nav = within(screen.getByRole("navigation", { name: "Main" }));
  expect(nav.getByRole("link", { name: "Help wildlife" })).toHaveAttribute(
    "href",
    "/help-wildlife",
  );
  expect(nav.getByRole("link", { name: "For adults" })).toHaveAttribute(
    "href",
    "/adults",
  );
  expect(screen.getByRole("heading", { name: "For adults" })).toBeVisible();
  for (const { src, thumb } of photoByAnimal.values()) {
    expect(src).toMatch(/^\/src\/assets\//);
    expect(thumb).toMatch(/^\/src\/assets\/thumbs\//);
    expect(thumb).not.toEqual(src);
  }
});

it("offers a home link, resources and source credits in the footer", () => {
  open("/");
  const footer = within(screen.getByRole("contentinfo"));
  for (const [name, path] of [
    ["pic-me home", "/"],
    ["For adults", "/adults"],
    ["Animal games", "/#games"],
    ["Wildlife projects", "/help-wildlife#projects"],
    ["Photo credits & sources", "/credits"],
    ["Explore animals", "/animals"],
    ["Privacy on this device", "/credits#privacy"],
    ["Font and icon licences", "/third-party-notices.txt"],
    ["Back to top", "#top"],
  ]) {
    expect(footer.getByRole("link", { name })).toHaveAttribute("href", path);
  }
  expect(
    footer.getByText(/iNaturalist.*Wikimedia Commons.*Unsplash/),
  ).toBeVisible();
});

it.each(["/adults", "/grown-ups"])(
  "serves the adult guide at %s",
  async (path) => {
    open(path);
    expect(
      await screen.findByRole("heading", { level: 1, name: "For adults" }),
    ).toBeVisible();
    expect(document.title).toContain("For adults");
    expect(location.pathname).toBe("/adults");
    expect(screen.queryByText(/grown-ups?/i)).toBeNull();
    const nav = within(screen.getByRole("navigation", { name: "Main" }));
    expect(nav.getByRole("link", { name: "For adults" })).toHaveAttribute(
      "href",
      "/adults",
    );
  },
);

it("finds a group, reveals a mystery animal and moves between only matching photos", async () => {
  open("/animals");
  const group = await screen.findByRole("combobox", { name: "Animal group" });
  fireEvent.change(group, { target: { value: "Amphibians" } });
  expect(screen.getByRole("status")).toHaveTextContent("3 animals");
  fireEvent.click(screen.getByRole("checkbox", { name: "Hide names" }));
  expect(screen.queryByText("Axolotl")).not.toBeInTheDocument();
  fireEvent.click(screen.getAllByText("Who am I?")[0]);
  const dialog = within(screen.getByRole("dialog", { name: "Axolotl" }));
  fireEvent.click(dialog.getByRole("button", { name: "Previous animal" }));
  expect(dialog.getByRole("heading", { name: "Newt" })).toBeVisible();
  fireEvent.click(dialog.getByRole("button", { name: "Close animal" }));
  fireEvent.change(screen.getByRole("searchbox"), {
    target: { value: "zebra" },
  });
  expect(screen.getByRole("status")).toHaveTextContent("No matches");
  fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
  expect(screen.getByRole("status")).toHaveTextContent(
    catalog.length + " animals",
  );
  fireEvent.click(screen.getByRole("button", { name: "Show more animals" }));
  expect(screen.getAllByText("Who am I?")[12].closest("button")).toHaveFocus();
  fireEvent.click(screen.getByRole("button", { name: "Quiz me" }));
  expect(location.pathname).toBe("/");
  expect(screen.getByRole("heading", { name: "Pick a game!" })).toBeVisible();
});

it("opens privacy from the footer on a fresh visit and on a credits page hash change", async () => {
  open("/credits#privacy");
  const summary = await screen.findByText("What stays on this device?");
  const disclosure = summary.closest("details")!;
  expect(disclosure.open).toBe(true);
  fireEvent.click(summary);
  expect(disclosure.open).toBe(false);
  history.replaceState(null, "", "/credits#top");
  fireEvent(window, new HashChangeEvent("hashchange"));
  history.replaceState(null, "", "/credits#privacy");
  fireEvent(window, new HashChangeEvent("hashchange"));
  expect(disclosure.open).toBe(true);
});

it("shows a searchable credit and original terms for each photo", async () => {
  open("/credits");
  const filter = await screen.findByRole("searchbox");
  expect(screen.getAllByRole("link", { name: "Original photo" })).toHaveLength(
    catalog.length,
  );
  fireEvent.change(filter, { target: { value: "moning" } });
  expect(screen.getByText("Mole")).toBeVisible();
  expect(screen.getByRole("link", { name: "CC BY 4.0" })).toHaveAttribute(
    "href",
    "https://creativecommons.org/licenses/by/4.0/",
  );
  expect(screen.getByRole("link", { name: "Original photo" })).toHaveAttribute(
    "rel",
    "noreferrer",
  );
});

it("opens practice and then a full game from the wildlife page", async () => {
  open("/help-wildlife");
  await screen.findByRole("heading", { name: "Help wildlife" });
  fireEvent.click(screen.getByRole("button", { name: "Quick quiz" }));
  const dialog = within(screen.getByRole("dialog", { name: "Quick quiz" }));
  fireEvent.click(dialog.getByRole("button", { name: "Back to guide" }));
  fireEvent.click(screen.getByRole("button", { name: "Pick a game" }));
  fireEvent.click(screen.getByRole("button", { name: /^Multiple Choice/ }));
  fireEvent.click(screen.getByRole("button", { name: "Start game" }));
  expect(
    await screen.findByRole("heading", { name: "Who am I?" }),
  ).toBeVisible();
});
