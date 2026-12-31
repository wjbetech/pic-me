import { photoByAnimal } from "../media/photos";

function featured(id: string, name: string, habitat: string, kind: string) {
  const photo = photoByAnimal.get(id);
  if (!photo) throw Error("Missing featured photo for " + id);
  return { name, habitat, kind, ...photo };
}

export const photos = {
  cheetah: featured("c-3", "Cheetah", "Savannas", "Mammal"),
  turtle: featured("t-2", "Turtle", "Oceans", "Reptile"),
  fox: featured("f-1", "Arctic Fox", "Tundra", "Mammal"),
  zebra: featured("z-1", "Zebra", "Savannas", "Mammal"),
  wolf: featured("w-2", "Wolf", "Forests", "Mammal"),
  lemur: featured("l-2", "Lemur", "Tropical forests", "Mammal"),
};
