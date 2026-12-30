export const OPTIONS = [
  {
    id: "multiple-choice",
    title: "Multiple Choice",
    desc: "Pick the right animal name.",
  },
  {
    id: "open-answer",
    title: "Open Answer",
    desc: "Type the animal’s name.",
  },
  {
    id: "hangman",
    title: "Hangman",
    desc: "Guess one letter at a time.",
  },
] as const;

export type GameModeId = (typeof OPTIONS)[number]["id"];

export default OPTIONS;
