# pic-me as a free learning tool

The Field Guide is the homepage at `/`. Run `pnpm run dev` for local play. The app needs no account, ads or server-side progress storage.

## Ways to learn

- **Explore first.** Choose one of six photos. Read an animal fact, use **How to help** to learn about conservation, then choose **Quiz me** to open the game selector.
- **Play straight away.** Choose a game under **Three ways to play** or in the **Quiz me** selector. Each game starts in one tap. **Game settings** lets you change rounds, difficulty and optional help. Changes save automatically. **Reset to defaults** restores the original preferences.
- **Try a practice round.** **Quick quiz** opens over the guide. Pick a name in Multiple Choice, supply a missing letter in Hangman and type the same name in Open Answer. The child can ask for hints, retry without losing points and learn how to protect that animal. Choose a game at the end or close the quiz to return to the guide.
- **Apply what you learned.** **Be a wildlife helper** connects everyday choices to animals. Ask the child to name one action they could take and explain why it matters.
- **Practice with more animals.** Multiple Choice teaches recognition, Hangman teaches letter patterns and Open Answer practices spelling. All three use the shared [game board](../src/components/common/GameBoard.tsx). It shows a conservation tip or animal fact after each round. Open Answer offers **Show name** after a miss. Revealed answers earn no point.

The browser remembers the selected animal and full game progress in the same tab for ten minutes. Quick quiz starts fresh each time. Game settings are durable. Colors follow the device preference.

## Extending the guide

The [six featured animals](../src/data/wildlife.ts) are a first collection. Choose a clear photo, identify one visible detail and write a short fact about the animal’s life. Add a way to help that animal, two alternative names for the practice question and a source for grown-ups. Check that the photo and written clue support the answer at phone size. Check the spelling in all three practice steps.

## Before a public launch

**1. Review the photo collection.** The [game dataset](../src/data/) contains 122 animals and 145 image entries. The six guide images are local WebP files. Other game photos load externally. The loader prefers regular Unsplash images over premium previews. A failed or stalled image becomes a written clue for the same question after at most five seconds.

- The static audit found 21 Unsplash+ links across 20 animals. Seven have alternatives. Replace or clear the remaining 13 before a public launch. They are Deer, Flamingo, Peregrine Falcon, Firefly, Giraffe, Grouse, Harrier, Ibis, Jaguar, Koala, Orangutan, Rhinoceros and Great White Shark. Nutria uses a Google thumbnail.
- Verify the subject, source, author, reuse terms and credit for each photo, including the six guide images. The source links are in [homePhotos.ts](../src/data/homePhotos.ts). If needed, launch with a reviewed subset and check the difficulty pools and round counts.

**2. Check how children understand the clues.** Read the descriptions aloud and simplify scientific terms. Check the 19 multiword answers in Open Answer. The game accepts the name taught in the guide, including “sea turtle” for Turtle. Consider more reviewed alternatives and helpful prompts when a child types a broader name like “dolphin” for “Bottlenose Dolphin”.

**3. Playtest a complete session.** Ask a child to start independently, choose the right path for them, recover from a mistake, recall an animal’s name and explain one way to help it. Check whether a grown-up can find sources and storage details. Include keyboard and screen reader users and test on a real phone with the keyboard open.

## After the first release

Use playtest observations to decide whether to expand the Field Guide or add short sets by habitat. Keep accounts, leaderboards, sound and a companion app outside this release. A teacher can already run a group activity by sharing the screen, selecting habitat hints and asking learners to take turns describing the photos.
