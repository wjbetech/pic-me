# Wildlife photos

Each animal has one reviewed photo and one thumbnail. The guide, library, games and credits use the same [catalogue](../src/media/catalog.json), keyed by the permanent animal ID. Vite fingerprints the two local files and publishes only display and credit fields in the browser bundle. Review evidence and checksums stay in the repository. Browsing starts with thumbnails. The large image loads for the featured animal, a selected fact card or a game round. A timed-out or unavailable game image becomes a written clue.

The app makes no photo API calls in a learner’s browser. A production build needs no API key, media account or internet connection after dependencies are installed.

## Add an animal

1. Add a record to the appropriate `src/data/animals*.json` file. Give it an unused permanent ID such as `a-8`, a common and scientific name, group, habitat, food, difficulty and a short first-person clue. Leave image URLs out of the data. Check the names against existing answers and add confusing overlaps to [choices.ts](../src/game-core/choices.ts).
2. Find the animal on iNaturalist. Take the numeric taxon ID from its taxon page. Run `pnpm run media:import find <taxonId>` from the repository root. This lists research-grade candidates and links to each observation and individual photo. Substitute the numbers for the placeholders in these commands.
3. Open both links. Match the identification to the record and clue. Check the individual image is CC0, its contributor, image quality on a small screen, and whether it is suitable to show children. Reject questionable ownership, prominent logos, identifiable people, watermarks, injuries or distressing content. Save dated evidence of the review in the project’s rights records. Keep sensitive records and high-resolution originals outside the public site.
4. Run `pnpm run media:import add <animalId> <observationId> <photoId> --reviewed`. The importer rechecks the exact photo, converts it to WebP, strips metadata, makes a thumbnail, records source details and hashes both files. It refuses to overwrite a previous entry. Review the reported scientific name. The script cannot judge whether the photo actually depicts the intended animal.
5. Run `pnpm run media:check`, `pnpm test` and `pnpm run build`. Look up the animal in Explore animals and Photo credits. Check the photo, text, search, licence link and phone crop. Keep the animal record, catalogue entry and both files in one change.

A search with no matches is fine. Leave that animal out until a suitable image is found. A source agency, search engine thumbnail or observation-level licence alone is insufficient. [iNaturalist Open Data](https://registry.opendata.aws/inaturalist-open-data/) contains photos with different reuse conditions.

## Accepted sources

| Source | What to check |
| --- | --- |
| iNaturalist | The importer accepts only individual photos marked CC0 and records the observation ID, taxon, quality, username and photo URL. The observation account is credited as the sharer. |
| Wikimedia Commons | Manual review only. Check the individual file description, original source, credit requirements, licence version and revision. Record the artist, title, file page, revision and licence evidence. Commons hosts files with many different terms. |
| Unsplash | The six featured images have links to the individual free photo pages and original image identifiers. Check the photographer and the free licence notice. Premium photos and search previews are excluded. |

The catalogue uses [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) and the [Unsplash License](https://unsplash.com/license). These terms allow commercial uses subject to their conditions. CC BY requires credit, a licence link and disclosure of changes. Preserve the links and change notice in [Credits](../src/components/Main/Credits.tsx) and include the required information in any separate exports. Unsplash restricts selling unmodified images and compiling them into a competing service. The printable activities give learners space to draw. They do not redistribute the photo collection.

## Repeat the review

- `pnpm run media:check` runs before production builds. It checks animal coverage, IDs, evidence fields, source formats, allowed licences, metadata, checksums and unlisted assets. CI runs this through `pnpm run build`. Tests include deliberately invalid records. File digests identify changes to reviewed bytes. They cannot establish ownership.
- `pnpm run media:review` optionally checks current iNaturalist and Commons records online. It prints the Unsplash pages for manual inspection. It leaves the catalogue untouched. Look into changes, discrepancies or removals before reusing an image. An API outage requires a retry.
- The [axolotl](https://commons.wikimedia.org/wiki/File:Tierpark_Hellabrunn_08.jpg) and [jerboa](https://www.inaturalist.org/observations/245558785) now have replacement photos. All iNaturalist observations in this collection were research grade at review. Recheck them when refreshing the catalogue. See the [photo review notes](../src/data/appendix.md).
- For a concern about a photo, record its ID, evidence and date. Hold that photo from release. Replace the affected record and files as one change or temporarily remove the animal and any featured references. Rebuild and check the library, credits, games and existing saved rounds. Retain the rights history privately.
- Check [third-party notices](../public/third-party-notices.txt) after changing font or icon packages. The Lucide notice follows its published upstream licence. Check the exact bundled revision before distributing a standalone package.
- Before selling a school edition, arrange a rights and privacy review for the actual product and markets. Cover redistribution, downloadable lessons, takedown contact, hosting logs, any student data and vendor agreements. A public licence cannot rule out an incorrect upload or independent privacy, publicity and trademark rights.

## Scaling up

Start with the same ID and review workflow. Keep class sets or lesson playlists as lists of animal IDs. If the collection outgrows the repository, move reviewed, content-addressed derivatives to a first-party asset path backed by object storage. Keep the audit records separate from student data. Adapt the single [URL resolver](../src/media/photos.ts) and build checks, preserve the credit links and test the deployed content security policy before switching hosts.
