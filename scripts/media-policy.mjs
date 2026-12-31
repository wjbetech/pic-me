import { strict as assert } from "node:assert";
import { readdirSync, readFileSync } from "node:fs";
import sharp from "sharp";
import { catalogPath, digest, readJSON } from "./media-files.mjs";

function validateSource({
  source,
  contributor,
  title,
  license,
  reviewed,
  evidence,
}) {
  assert(
    contributor?.trim() && evidence?.original,
    "Credit and source evidence required",
  );
  assert(
    /^\d{4}-\d{2}-\d{2}$/.test(reviewed) &&
      new Date(reviewed).toISOString().startsWith(reviewed) &&
      Date.parse(reviewed) <= Date.now(),
    "Missing or invalid review date",
  );

  const photo = /^https:\/\/www\.inaturalist\.org\/photos\/(\d+)$/.exec(source);
  if (photo) {
    assert(
      license === "CC0-1.0" && evidence.photoLicense === "cc0",
      "Only individual CC0 photos are accepted from iNaturalist",
    );
    assert(
      Number.isSafeInteger(evidence.observation) &&
        evidence.observation > 0 &&
        evidence.taxon?.trim(),
      "Missing observation or taxon",
    );
    const path =
      "https://inaturalist-open-data.s3.amazonaws.com/photos/" +
      photo[1] +
      "/large.";
    assert(
      evidence.original.startsWith(path) &&
        /^(jpe?g|png)$/i.test(evidence.original.slice(path.length)),
      "Mismatched photo ID",
    );
  } else if (
    /^https:\/\/commons\.wikimedia\.org\/wiki\/File:[^\s?#]+$/.test(source)
  ) {
    assert(
      (license === "CC-BY-4.0" && evidence.photoLicense === "CC BY 4.0") ||
        (license === "CC0-1.0" && evidence.photoLicense === "CC0"),
      "Unsupported Commons licence",
    );
    assert(
      title?.trim() &&
        evidence.artist?.trim() &&
        contributor.includes(evidence.artist) &&
        Number.isSafeInteger(evidence.commonsPage) &&
        /^[a-f0-9]{40}$/.test(evidence.fileRevision) &&
        evidence.original.startsWith(
          "https://upload.wikimedia.org/wikipedia/commons/",
        ),
      "Incomplete Commons record",
    );
    assert.equal(
      decodeURIComponent(source.split("File:")[1]),
      decodeURIComponent(evidence.original.split("/").at(-1)),
      "Mismatched Commons file",
    );
  } else {
    assert(
      /^https:\/\/unsplash\.com\/photos\/[\w-]+$/.test(source) &&
        license === "Unsplash" &&
        evidence.photoLicense === "Free to use under the Unsplash License" &&
        /^https:\/\/images\.unsplash\.com\/photo-[a-f0-9-]+$/.test(
          evidence.original,
        ),
      "Missing free Unsplash photo record or unsupported source",
    );
  }
}

export function checkRecords(animals, photos) {
  const remaining = new Set();
  const files = new Map();
  const sources = new Set();
  for (const animal of animals) {
    assert(
      /^[a-z]-\d+$/.test(animal.id) && !remaining.has(animal.id),
      "Invalid or duplicate animal ID " + animal.id,
    );
    assert(
      animal.commonName?.trim() && animal.description?.[0]?.trim(),
      "Name and clue required for " + animal.id,
    );
    assert(
      !("images" in animal) && !/https?:\/\//i.test(JSON.stringify(animal)),
      "Put media in the reviewed catalogue for " + animal.id,
    );
    remaining.add(animal.id);
  }
  assert(remaining.size, "No animal data found");
  for (const record of photos) {
    const { animalId, source, thumbnail } = record;
    try {
      assert(remaining.delete(animalId), "Duplicate or unknown animal");
      validateSource(record);
      assert(!sources.has(source), "Photo already used for another animal");
      sources.add(source);
      assert(
        thumbnail?.file?.startsWith("thumbs/") &&
          !record.file.startsWith("thumbs/"),
        "Expected a full photo and its thumbnail",
      );
      for (const { file, sha256 } of [record, thumbnail]) {
        assert(
          /^(guide|thumbs|game)\/[a-z0-9-]+\.webp$/.test(file) &&
            !files.has(file),
          "Invalid or duplicate asset",
        );
        assert(/^[a-f0-9]{64}$/.test(sha256), "Missing asset digest");
        files.set(file, sha256);
      }
    } catch (error) {
      throw new Error(animalId + " · " + error.message);
    }
  }
  assert(!remaining.size, "Missing photo for " + [...remaining].join(", "));
  return files;
}

export async function checkFile(bytes, hash) {
  assert.equal(digest(bytes), hash, "File changed after review");
  const meta = await sharp(bytes).metadata();
  assert(
    meta.format === "webp" && !meta.exif && !meta.xmp && !meta.iptc,
    "Expected WebP without embedded metadata",
  );
}

export async function checkLibrary() {
  const animals = readdirSync("src/data")
    .filter((file) => /^animals.*\.json$/.test(file))
    .flatMap((file) => readJSON("src/data/" + file));
  const photos = readJSON(catalogPath);
  const files = checkRecords(animals, photos);
  const licenses = readJSON("src/media/licenses.json");
  for (const { license } of photos)
    assert(
      licenses[license]?.url && licenses[license].label,
      "Missing published terms for " + license,
    );
  for (const [file, hash] of files) {
    try {
      await checkFile(readFileSync("src/assets/" + file), hash);
    } catch (error) {
      throw Error(file + " · " + error.message);
    }
  }
  for (const root of ["src", "public"]) {
    for (const file of readdirSync(root, { recursive: true })) {
      const path = root + "/" + file.replaceAll("\\", "/");
      checkAsset(path, files);
    }
  }
  console.log(
    animals.length +
      " animals, " +
      photos.length +
      " reviewed photos, " +
      files.size +
      " local files verified",
  );
}

export function checkAsset(path, files) {
  if (
    /\.(webp|jpe?g|png|gif|avif|svg|mp4|webm)$/i.test(path) &&
    path !== "public/paw.svg"
  ) {
    const prefix = "src/assets/";
    assert(
      path.startsWith(prefix) && files.has(path.slice(prefix.length)),
      "Unreviewed media " + path,
    );
  }
}
