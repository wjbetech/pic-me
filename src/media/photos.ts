import catalog from "./catalog.json";

// These are fingerprinted URLs. Only <img> elements in view download photo bytes.
const files = import.meta.glob<string>("../assets/*/*.webp", {
  query: "?url",
  import: "default",
  eager: true,
});

export const photoByAnimal = new Map(
  catalog.map(({ animalId, file, thumbnail, showClue }) => {
    const src = files["../assets/" + file];
    const thumb = thumbnail ? files["../assets/" + thumbnail.file] : src;
    return [animalId, { src, thumb, showClue }];
  }),
);
