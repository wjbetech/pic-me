import type { Animal } from "../game-core/animal";
import { combineAnimalModules } from "../game-core/data";
import { photoByAnimal } from "../media/photos";

// Combining the small text records once avoids a separate request per letter.
// Raw lesson data never supplies URLs, including when an old session is resumed.
const modules = import.meta.glob("../data/animals*.json", {
  eager: true,
  import: "default",
});
const animals = combineAnimalModules(Object.values(modules)).map((animal) => {
  const photo = photoByAnimal.get(animal.id);
  return {
    ...animal,
    images: photo
      ? [{ url: photo.src, thumb: photo.thumb, showClue: photo.showClue }]
      : [],
  };
});

export function useAnimals(): Animal[] {
  return animals;
}
