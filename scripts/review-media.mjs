// Optional online follow-up for maintainers. Does not download or publish images,
// or renew the review date. Normal builds and CI are completely offline.
import { catalogPath, readJSON } from "./media-files.mjs";
import { observations, candidates } from "./inaturalist.mjs";

const catalog = readJSON(catalogPath);
let matched = 0;
function report(record, ok) {
  if (ok) matched++;
  else {
    console.error("Recheck manually:", record.animalId, record.source);
    process.exitCode = 1;
  }
}

const inat = catalog.filter((p) => p.evidence.observation);
for (let i = 0; i < inat.length; i += 25) {
  const batch = inat.slice(i, i + 25);
  const results = await observations({
    id: batch.map((p) => p.evidence.observation).join(","),
    per_page: 25,
  });
  const photos = candidates(results);
  for (const p of batch) {
    report(
      p,
      photos.some(
        (c) =>
          c.observation === p.evidence.observation &&
          "https://www.inaturalist.org/photos/" + c.photo === p.source &&
          c.contributor === p.contributor &&
          c.taxon === p.evidence.taxon,
      ),
    );
  }
}

const commons = catalog.filter((p) => p.evidence.commonsPage);
for (let i = 0; i < commons.length; i += 25) {
  const batch = commons.slice(i, i + 25);
  const params = new URLSearchParams({
    action: "query",
    format: "json",
    pageids: batch.map((p) => p.evidence.commonsPage).join("|"),
    prop: "imageinfo",
    iiprop: "extmetadata|sha1",
  });
  const response = await fetch(
    "https://commons.wikimedia.org/w/api.php?" + params,
    {
      headers: {
        "User-Agent": "PicMeMedia/1.0 (https://github.com/wjbetech/pic-me)",
      },
      signal: AbortSignal.timeout(25000),
    },
  );
  if (!response.ok) throw Error("Commons lookup failed: " + response.status);
  const pages = (await response.json()).query.pages;
  for (const p of batch) {
    const info = pages[p.evidence.commonsPage]?.imageinfo?.[0];
    report(
      p,
      info?.sha1 === p.evidence.fileRevision &&
        info.extmetadata.LicenseShortName?.value === p.evidence.photoLicense &&
        info.extmetadata.Artist?.value.replace(/<[^>]+>/g, "").trim() ===
          p.evidence.artist,
    );
  }
}

console.log(
  "Matching online records:",
  matched,
  "of",
  inat.length + commons.length,
);
for (const p of catalog.filter((item) => item.license === "Unsplash")) {
  console.log(
    "Check photographer, image and free licence on the page:",
    p.animalId,
    p.source,
  );
}
