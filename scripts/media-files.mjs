import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import sharp from "sharp";

export const readJSON = (file) => JSON.parse(readFileSync(file, "utf8"));
export const digest = (bytes) =>
  createHash("sha256").update(bytes).digest("hex");
export const catalogPath = "src/media/catalog.json";

export async function webPhoto(bytes, file, size = 1024) {
  // Sharp strips metadata by default, including EXIF location and camera information.
  const output = await sharp(bytes, { limitInputPixels: 40_000_000 })
    .autoOrient()
    .resize(size, size, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer();
  const destination = "src/assets/" + file;
  mkdirSync(dirname(destination), { recursive: true });
  writeFileSync(destination, output, { flag: "wx" });
  return { file, sha256: digest(output) };
}

export async function gameThumbnail(file) {
  return webPhoto(
    readFileSync("src/assets/" + file),
    file.replace(/^game\//, "thumbs/"),
    384,
  );
}

export async function fromObservation(animalId, photo, bytes) {
  if (photo.license !== "cc0") throw Error("Only CC0 photos can be imported");
  const { observation, taxon, quality, contributor } = photo;
  const photoFile = await webPhoto(
    bytes,
    "game/" + animalId + "-" + photo.photo + ".webp",
  );
  return {
    animalId,
    ...photoFile,
    thumbnail: await gameThumbnail(photoFile.file),
    source: "https://www.inaturalist.org/photos/" + photo.photo,
    contributor,
    license: "CC0-1.0",
    reviewed: new Date().toISOString().slice(0, 10),
    evidence: {
      observation,
      taxon,
      quality,
      photoLicense: photo.license,
      original: photo.image.replace("/square.", "/large."),
    },
  };
}
