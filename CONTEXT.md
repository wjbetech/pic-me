# CONTEXT

Ubiquitous language for pic-me.

## Glossary

| Term | Definition |
|------|------------|
| Animal | One entry in the curated dataset (`src/data/animals*.json`) — id, commonName, latinName, description, habitat, difficulty. Used in all three games. Six animals also feature in the Field Guide. |
| Game Mode | One of three play styles chosen in the Field Guide or on the "Pick a game!" screen. Multiple Choice, Open Answer and Hangman share the play route. The active mode is saved with navigation. |
| Mode Card | An illustrated button under “Three ways to play” or in the game selector. Selecting a card opens that game’s settings. |
| Game Options | The “Pick a game!” selector offers three games. It opens without a mode selected. |
| Game settings | The dialog for a selected game. Rounds and difficulty apply to all games. Multiple Choice has its own hints, image blur and written clue setting. Hangman has its own hints and starting lives. “Start game” applies the choices and saves them to `picme.config.settings` outside a library quiz. “Reset to defaults” resets the shared options and the selected game’s options. |
| Field Guide | The homepage. Choose an animal to read its facts and conservation tip. Quiz me opens Game Options. The selected animal is stored in `picme.progress.guide`. |
| Quick quiz | A short practice dialog launched from the navbar. The learner picks one animal’s name, fills in its first letter and types the name. The final action opens Game Options. |
| Game board | The full games share `src/components/common/GameBoard.tsx` for photos, clues, scores, results and leaving a game. |
| Hint / Hint Line | Optional gameplay aid rendered via shared `src/components/common/HintLine.tsx` + core `src/game-core/hints.ts` (`getHintText`). Controlled per-mode via `Settings.mcHints` / `hangmanHints` (`{enabled, type: "habitat"|"diet"|"description"}`). |
| Home Photo Set | Six local WebP photos shared by the Field Guide and full games. `src/data/homePhotos.ts` selects them by ID. Questions, conservation tips and references live in `src/data/wildlife.ts`. |
| Explore animals | The searchable library at `/animals`. Each animal opens a fact card. Hide names supports guessing from a photo or spoken clue. |
| Library quiz | A filtered set of animals replaces the difficulty filter for any of the three games. Rounds are capped at the set size. The current tab remembers the shuffled IDs and any temporary settings in `picme.progress.navigation` without storing the search text. |
| Photo catalogue | `src/media/catalog.json` connects each Animal ID to a reviewed WebP, thumbnail, contributor, source, licence, review evidence and file digests. See `docs/MEDIA.md`. |
| Help wildlife | The page at `/help-wildlife` with three choices about wildlife, printable projects and safe observation advice. |
| For adults | Activities for parents, caregivers, teachers and other adults at `/adults`. The selected plan prints with a separate field notes worksheet. |
| Credits | Searchable image sources, terms, storage details and further reading at `/credits`. |
| Session Persistence | The `src/game-core/persistence` + `useAnimals` layer that restores current animal/progress across reloads and HMR without a backend. Progress namespaces carry a 10-min TTL; config namespaces are durable. |
| Theme | The Field Guide colors follow the device’s light or dark preference via CSS. No manual switch or stored theme preference is used. |
| Navbar | Home links to activities and Quick quiz. Other screens provide a way back to the Field Guide. The open book links to Games. |
| Modal (Game Exit) | Confirmation dialog with trapped focus and focus return. Leaving a game via Home or Pick a game clears its progress. “Back to Home” restores the previous position in the Field Guide. |
| Difficulty filter | Pre-game pool setting (`Settings.difficulty`: easy\|medium\|hard\|all, default all) filtering `Animal.difficulty` before rotation; applied to standard games in every mode via game-core `filterByDifficulty`. Shared across modes (mirrors rounds); no mid-game ramping. |
