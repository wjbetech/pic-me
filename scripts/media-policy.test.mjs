import assert from "node:assert/strict";
import test from "node:test";
import sharp from "sharp";
import { candidates } from "./inaturalist.mjs";
import { digest } from "./media-files.mjs";
import { checkAsset, checkFile, checkRecords } from "./media-policy.mjs";

const animals = [
  { id: "a-2", commonName: "Aardvark", description: ["I dig at night."] },
];
const original =
  "https://inaturalist-open-data.s3.amazonaws.com/photos/42/large.jpg";
const record = {
  animalId: "a-2",
  file: "game/a-2-42.webp",
  sha256: "a".repeat(64),
  thumbnail: { file: "thumbs/a-2-42.webp", sha256: "b".repeat(64) },
  contributor: "observer",
  reviewed: "2024-04-01",
  source: "https://www.inaturalist.org/photos/42",
  license: "CC0-1.0",
  evidence: {
    original,
    observation: 7,
    taxon: "Orycteropus afer",
    quality: "research",
    photoLicense: "cc0",
  },
};

test("a review covers the photo and its thumbnail but no other assets", () => {
  const files = checkRecords(animals, [record]);
  for (const { file, sha256 } of [record, record.thumbnail]) {
    assert.equal(files.get(file), sha256);
    checkAsset("src/assets/" + file, files);
  }
  assert.throws(
    () => checkAsset("src/assets/game/unknown.webp", files),
    /Unreviewed/,
  );
});

for (const [reason, change, expected] of [
  ["unsupported licence", { license: "CC-BY-NC-4.0" }, /CC0/],
  [
    "non-CC0 photo",
    { evidence: { ...record.evidence, photoLicense: "cc-by" } },
    /CC0/,
  ],
  [
    "mixed photo IDs",
    { source: "https://www.inaturalist.org/photos/43" },
    /Mismatched photo/,
  ],
  [
    "lookalike source",
    { source: record.source.replace(".org/", ".org.example.com/") },
    /source/,
  ],
  ["blank credit", { contributor: " " }, /Credit/],
  ["missing review date", { reviewed: undefined }, /review date/],
  ["unknown animal", { animalId: "z-9" }, /unknown animal/],
  ["missing thumbnail", { thumbnail: undefined }, /thumbnail/],
  ["invalid asset path", { file: "game/../unknown.webp" }, /asset/],
]) {
  test(`rejects ${reason}`, () => {
    assert.throws(
      () => checkRecords(animals, [{ ...record, ...change }]),
      expected,
    );
  });
}

test("a CC0 observation cannot grant a photo licence or validate a lookalike host", () => {
  const url = original.replace("/large.", "/square.");
  const photo = { id: 42, license_code: "cc0", url };
  const observation = {
    id: 7,
    quality_grade: "research",
    license_code: "cc0",
    user: { login: "observer" },
    taxon: { name: record.evidence.taxon },
  };
  const select = (candidate) =>
    candidates([{ ...observation, photos: [candidate] }]);
  assert.equal(select(photo)[0].photo, 42);
  assert.deepEqual(select({ ...photo, license_code: "cc-by-nc" }), []);
  assert.deepEqual(
    select({ ...photo, url: url.replace(".com/", ".com.example.org/") }),
    [],
  );
});

test("changing a reviewed WebP invalidates the digest", async () => {
  const bytes = await sharp({
    create: { width: 1, height: 1, channels: 3, background: "green" },
  })
    .webp()
    .toBuffer();
  const hash = digest(bytes);
  await checkFile(bytes, hash);
  bytes[bytes.length - 1] ^= 1;
  await assert.rejects(checkFile(bytes, hash), /changed after review/);
});
