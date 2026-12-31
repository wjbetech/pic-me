import { readdirSync, renameSync, writeFileSync } from "node:fs";
import { candidates, imageBytes, observations } from "./inaturalist.mjs";
import { catalogPath, fromObservation, readJSON } from "./media-files.mjs";

const usage = `Run from the project root:
  node scripts/import-photo.mjs find <taxonId>
  node scripts/import-photo.mjs add <animalId> <observationId> <photoId> --reviewed

Use an iNaturalist taxon ID to search. Before passing --reviewed, open both
links and visually check the photo against the animal's common name, Latin
name and clue in src/data/animals*.json. Confirm the contributor and the
photo's CC0 licence, and check that the image is suitable for children with
no identifiable people, branding or watermarks.`;

function numericId(value, label) {
  if (!/^[1-9]\d*$/.test(value) || !Number.isSafeInteger(Number(value))) {
    throw Error(`${label} must be a positive integer.`);
  }
  return Number(value);
}

async function lookup(params) {
  const results = await observations({
    ...params,
    quality_grade: "research",
    photo_license: "cc0",
  });
  return candidates(results).filter(
    (photo) => photo.quality === "research" && photo.taxon,
  );
}

async function find(taxonId) {
  const photos = await lookup({
    taxon_id: taxonId,
    order_by: "votes",
    per_page: 12,
  });
  if (!photos.length) console.log("No research-grade CC0 photos found.");
  for (const { taxon, contributor, quality, observation, photo } of photos) {
    console.log(
      `${taxon} · @${contributor} · ${quality} · CC0\n` +
        `  Observation ${observation}  https://www.inaturalist.org/observations/${observation}\n` +
        `  Photo ${photo}  https://www.inaturalist.org/photos/${photo}\n`,
    );
  }
}

function checkCatalog(animalId, observation, photo) {
  const catalog = readJSON(catalogPath);
  if (catalog.some((entry) => entry.animalId === animalId)) {
    throw Error(`Animal ${animalId} already has a photo.`);
  }
  const source = `https://www.inaturalist.org/photos/${photo}`;
  if (
    catalog.some(
      (entry) =>
        entry.source === source || entry.evidence?.observation === observation,
    )
  ) {
    throw Error("This photo or observation is already in the catalog.");
  }
  return catalog;
}

async function add(animalId, observation, photo) {
  const animal = readdirSync("src/data")
    .filter((file) => /^animals.*\.json$/.test(file))
    .flatMap((file) => readJSON("src/data/" + file))
    .find((entry) => entry.id === animalId);
  if (!animal || !/^[a-z0-9-]+$/.test(animalId))
    throw Error("Unknown animal ID.");
  checkCatalog(animalId, observation, photo);

  // Group names and synonyms differ, so the reviewer confirms the taxon visually.
  const photos = await lookup({ id: observation });
  const match = photos.find(
    (p) => p.observation === observation && p.photo === photo,
  );
  if (!match) {
    throw Error("No research-grade CC0 photo matches both IDs.");
  }

  console.log(
    `Animal: ${animal.commonName} (${animal.latinName})\niNaturalist taxon: ${match.taxon}`,
  );
  const bytes = await imageBytes(match);
  const catalog = checkCatalog(animalId, observation, photo);
  const entry = await fromObservation(animalId, match, bytes);
  catalog.push(entry);
  catalog.sort((a, b) =>
    a.animalId.localeCompare(b.animalId, "en", { numeric: true }),
  );
  const temporary = `${catalogPath}.${process.pid}.tmp`;
  writeFileSync(temporary, JSON.stringify(catalog, null, 2) + "\n", {
    flag: "wx",
  });
  renameSync(temporary, catalogPath);
  console.log(`Added ${entry.file} to ${catalogPath}.`);
}

const [command, ...args] = process.argv.slice(2);
try {
  if (command === "--help") {
    console.log(usage);
  } else if (command === "find" && args.length === 1) {
    await find(numericId(args[0], "Taxon ID"));
  } else if (
    command === "add" &&
    args.length === 4 &&
    args[3] === "--reviewed"
  ) {
    await add(
      args[0],
      numericId(args[1], "Observation ID"),
      numericId(args[2], "Photo ID"),
    );
  } else {
    throw Error(usage);
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
