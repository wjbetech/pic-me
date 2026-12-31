import type { Animal } from "./animal";
import type { RoundsSetting } from "./rounds";

const groups: Record<string, string> = {
  Mammal: "Mammals",
  Bird: "Birds",
  Reptile: "Reptiles",
  Fish: "Fish",
  Amphibian: "Amphibians",
  Invertebrate: "Invertebrates",
  Crustacean: "Invertebrates",
  Insect: "Invertebrates",
  Arthropod: "Invertebrates",
};

export const animalGroup = (animal: Animal) =>
  groups[animal.animalClass] ?? animal.animalClass;

// The order belongs to this tab's game. Resolve IDs against current data so
// restoring a class activity never restores old files or a child's search text.
export function resolveSelection(
  animals: Animal[],
  ids: unknown,
): Animal[] | undefined {
  if (!Array.isArray(ids) || !ids.length || ids.length > animals.length) return;
  const byId = new Map(animals.map((animal) => [animal.id, animal]));
  const selection: Animal[] = [];
  for (const id of ids) {
    const animal = byId.get(id);
    if (!animal) return;
    selection.push(animal);
    byId.delete(id);
  }
  return selection;
}

export function selectionLabel(animals: Animal[]) {
  if (animals.length === 1) return "1 animal";
  const first = animalGroup(animals[0]);
  const kind = animals.every((animal) => animalGroup(animal) === first)
    ? first.toLowerCase()
    : "animals";
  return animals.length + " " + kind;
}

export function studyRounds(count: number, rounds: RoundsSetting) {
  return typeof rounds === "number" && rounds > 0
    ? Math.min(rounds, count)
    : count;
}
