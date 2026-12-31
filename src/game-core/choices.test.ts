import { describe, expect, it } from "vitest";
import { answerOptions } from "./choices";

// Preserve input order so an overlapping option is always considered first.
const keepOrder = () => 0.999;
const choice = (id: string) => ({ id, commonName: `Animal ${id}` });

describe("multiple choice answers", () => {
  it.each([
    ["a-1", "e-5"],
    ["a-1", "g-3"],
    ["a-1", "k-3"],
    ["d-1", "e-6"],
    ["l-2", "i-4"],
    ["s-5", "g-5"],
    ["s-5", "x-2"],
  ])("keeps %s and %s apart whichever is correct", (group, member) => {
    const others = [choice("a-2"), choice("c-3"), choice("z-1")];
    const pool = [choice(group), choice(member), ...others];
    for (const answer of [choice(group), choice(member)]) {
      expect(answerOptions(answer, pool, keepOrder)).toEqual(
        [answer, ...others].map((animal) => animal.commonName),
      );
    }
  });

  it("also skips overlapping distractors and duplicate names in a short pool", () => {
    const pool = [choice("d-1"), choice("e-6"), { ...choice("d-1"), id: "other" }];
    expect(answerOptions(choice("c-3"), pool, keepOrder)).toEqual([
      "Animal c-3",
      "Animal d-1",
    ]);
  });
});
