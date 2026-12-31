# pic-me as a free learning tool

The Field Guide is the homepage at `/`. Run `pnpm run dev` for local play. The app needs no account, ads or server-side progress storage.

## Ways to learn

- **Explore first.** Choose one of six photos. Read an animal fact, use **How to help** to learn about conservation, then choose **Quiz me** to open the game selector.
- **Choose a game.** Pick a game under **Three ways to play** or in the **Quiz me** selector. Its settings open automatically. Keep the current choices or adjust the rounds, difficulty and help. **Reset to defaults** restores the shared settings and that game’s options. Choose **Start game** to apply the choices and play.
- **Try a practice round.** **Quick quiz** opens over the guide. Pick a name in Multiple Choice, supply a missing letter in Hangman and type the same name in Open Answer. The child can ask for hints, retry without losing points and learn how to protect that animal. Choose a game at the end or close the quiz to return to the guide.
- **Apply what you learned.** **Be a wildlife helper** connects everyday choices to animals. Ask the child to name one action they could take and explain why it matters.
- **Practice with more animals.** Multiple Choice teaches recognition, Hangman teaches letter patterns and Open Answer practices spelling. All three use the shared [game board](../src/components/common/GameBoard.tsx). It shows a conservation tip or animal fact after each round. After a miss, Multiple Choice gives the first letter and Open Answer gives a spelling clue or the option to **Show name**. Try “jerbo” for Jerboa. The prompt asks for one more letter. Revealed answers earn no point.

The browser remembers the selected animal and full game progress in the same tab for ten minutes. Quick quiz starts fresh each time. The browser saves general game settings across visits. Colors follow the device preference.

## Extending the guide

The [six featured animals](../src/data/wildlife.ts) are a first collection. Choose a clear photo, identify one visible detail and write a short fact about the animal’s life. Add a way to help that animal, two alternative names for the practice question and a source for adults. Check that the photo and written clue support the answer at phone size. Check the spelling in all three practice steps.

## Resources for families and classrooms

- **Explore animals** at `/animals` lets learners explore the 122 game animals directly. Try Birds, search for “fish” and look for different beaks. Hide the names to take turns guessing. Choose **Quiz me on these**, pick a game and choose **Start game**. Each animal appears at most once. If there is just one possible answer, Multiple Choice adds other names from the library. Settings for this set last only for this activity. Choose **Use all animals** to return to the usual difficulty and round count.
- **Help wildlife** at `/help-wildlife` offers three interactive choices, a second try with a clue, and three printable projects. Checklists last until you leave the page.
- **For adults** at `/adults` has a ten-minute home activity and a 25-minute class lesson. Each comes with prompts, support for different readers, a way to check understanding and a printable drawing and writing sheet.
- **Photo credits & sources** at `/credits` lets adults check original photo pages, licence links, learning resources, storage and hosting details.

## Before publishing an update

1. Check [the photo policy](MEDIA.md) and any changes to the collection. The old remote links, including premium previews and search thumbnails, have been removed from the updated dataset. Each animal has a local photo, thumbnail and written clue. A stalled game image falls back to the clue after five seconds.
2. Play through a round in each mode, including a spelling retry. Check a full session on a small phone with its keyboard open. Try keyboard-only navigation and a screen reader. Use the [family and classroom playtest](PLAYTEST.md) to check whether learners can explain a wildlife choice and distinguish an observation from a fact.
3. Print the selected lesson and the project sheet on the paper sizes you support. Check that the class worksheet starts on its own page. Collect feedback on any hard-to-identify [animal photos](../src/data/appendix.md).
4. Confirm a public contact for photo concerns and the site’s privacy notice, including the host’s practices and the markets where you will offer it. Keep the app free of tracking, student profiles and advertising for this release.
5. Run lint, tests and the production build. On a reviewed deployment, open each public path directly and refresh it. Check the photo requests, response headers, credits, games and return navigation before sharing the link.

## Possible school edition

Pilot the free plans on a shared screen first. Compare the value of teacher-curated sets, print packs and curriculum links before introducing accounts, payments or any individual student data. Preserve the free learning paths.
