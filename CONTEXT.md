# CONTEXT

Ubiquitous language for pic-me.

## Glossary

| Term | Definition |
|------|------------|
| Animal | One entry in the curated dataset (`src/data/animals*.json`) — id, commonName, latinName, images, habitat, difficulty. Used in all three games. Six animals also feature in the Field Guide. |
| Game Mode | One of three play styles chosen in the Field Guide or on the "Pick a game!" screen. Multiple Choice, Open Answer and Hangman share the play route. The active mode is saved with navigation. |
| Mode Card | An illustrated game button under “Three ways to play” or in the game selector. Each starts its game immediately. |
| Game Options | The “Pick a game!” selector offers three games and a Game settings button. It opens without a mode selected. |
| Game settings | An optional dialog available in the selector and under “Three ways to play”. Rounds and difficulty apply to all games. Multiple Choice has its own hints, image blur and written clue setting. Hangman has its own hints and starting lives. Changes save immediately to `picme.config.settings`. |
| Field Guide | The homepage. Choose an animal to read its facts and conservation tip. Quiz me opens Game Options. The selected animal is stored in `picme.progress.guide`. |
| Quick quiz | A short practice dialog launched from the navbar. The learner picks one animal’s name, fills in its first letter and types the name. The final action opens Game Options. |
| Game board | The full games share `src/components/common/GameBoard.tsx` for photos, clues, scores, results and leaving a game. |
| Hint / Hint Line | Optional gameplay aid rendered via shared `src/components/common/HintLine.tsx` + core `src/game-core/hints.ts` (`getHintText`). Controlled per-mode via `Settings.mcHints` / `hangmanHints` (`{enabled, type: "habitat"|"diet"|"description"}`). |
| Home Photo Set | Six local WebP photos shared by the Field Guide and full games. Sources are in `src/data/homePhotos.ts`. Questions, conservation tips and references live in `src/data/wildlife.ts`. |
| Session Persistence | The `src/game-core/persistence` + `useAnimals` layer that restores current animal/progress across reloads and HMR without a backend. Progress namespaces carry a 10-min TTL; config namespaces are durable. |
| Theme | The Field Guide colors follow the device’s light or dark preference via CSS. No manual switch or stored theme preference is used. |
| Navbar | Home links to activities and Quick quiz. Other screens provide a way back to the Field Guide. The open book links to Games. |
| Modal (Game Exit) | Confirmation dialog with trapped focus and focus return. Leaving a game via Home or Pick a game clears its progress. |
| Difficulty filter | Pre-game pool setting (`Settings.difficulty`: easy\|medium\|hard\|all, default all) filtering `Animal.difficulty` before rotation; applied identically in every mode via game-core `filterByDifficulty`. Shared across modes (mirrors rounds); no mid-game ramping. |
