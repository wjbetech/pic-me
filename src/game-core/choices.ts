import type { Animal } from "./animal";
import type { Random } from "./random";
import { shuffled } from "./rotation";

// A more specific animal and its broader name can both fit the same clue.
const members: Record<string, readonly string[]> = {
  "a-1": ["e-5", "g-3", "k-3"], // Antelope includes eland, gazelle and kudu.
  "d-1": ["e-6"], // Deer includes elk.
  "l-2": ["i-4"], // Lemur includes indri.
  "s-5": ["g-5", "x-2"], // Squirrel includes groundhog and Xerus.
};

type Choice = Pick<Animal, "id" | "commonName">;

export function answerOptions(
  answer: Choice,
  pool: readonly Choice[],
  random: Random,
): string[] {
  const choices = [answer];
  for (const candidate of shuffled(pool, random)) {
    const overlaps = choices.some(
      ({ id, commonName }) =>
        id === candidate.id ||
        commonName === candidate.commonName ||
        members[id]?.includes(candidate.id) ||
        members[candidate.id]?.includes(id),
    );
    if (overlaps) continue;
    choices.push(candidate);
    if (choices.length === 4) break;
  }
  return shuffled(choices.map((choice) => choice.commonName), random);
}
