export const lessons = {
  home: {
    audience: "At home",
    title: "Play animal detective",
    materials: "One screen to share",
    goal: "Can you guess an animal from a child’s clues?",
    steps: [
      {
        title: "Give a clue",
        minutes: 3,
        activity:
          "Open the Field Guide and choose Zebra. Keep the screen facing you. Say “I have stripes and four legs.” Ask the child to guess, then show the picture. What else could you have mentioned?",
      },
      {
        title: "Swap roles",
        minutes: 4,
        activity:
          "Let the child choose another animal and give you two clues. Guess out loud and explain your thinking. Look at the photo together and check one idea against the animal fact.",
      },
      {
        title: "Find a way to help",
        minutes: 3,
        activity:
          "Choose Wolf and read How to help together. Ask “What would you do with the food left after a picnic? How might that help a wolf?” Draw the idea or act it out.",
      },
    ],
    example:
      "“I thought it was a zebra, but I can see spots, so I’m changing my guess to cheetah.”",
    check:
      "Listen for a detail behind the guess. Tomorrow, ask for a new clue about the same animal.",
    support:
      "For early readers, offer two animal names and read the clues aloud. Let the child point to a photo while you say the name.",
    stretch:
      "For confident readers, try a clue without using color. Can they describe a tail, a habitat or a way of moving?",
  },
  class: {
    audience: "In class",
    title: "Make a class field guide",
    materials: "One screen, pencils and two sheets per pair",
    goal: "Can each pair point out one detail in a photo and name a fact they needed to read?",
    steps: [
      {
        title: "Model the difference",
        minutes: 5,
        activity:
          "Show Zebra in the Field Guide. Write “I see stripes” under “I noticed.” Read the animal fact together. Under “I learned,” add “Scientists can tell zebras apart by their stripes.” Which part needed a source?",
      },
      {
        title: "Create a page in pairs",
        minutes: 12,
        activity:
          "Show two more animals in turn. Give each six minutes. One partner sketches a detail while the other records a fact and a tip from How to help. Swap roles for the second animal. Choose one page to share.",
      },
      {
        title: "Trade clues",
        minutes: 8,
        activity:
          "Have pairs hide the name and swap pages. Ask “Which clue helped you decide?” Reveal the names and collect the pages into a guide. Before leaving, each pair explains how one action helps an animal.",
      },
    ],
    example:
      "“I can see the turtle’s flippers. I learned from the guide that it started life in a nest on a beach.”",
    check:
      "Listen for an observation, a fact and where it came from. If they blend together, ask “Can you point to that in the photo?”",
    support:
      "For emerging readers or multilingual groups, read each fact aloud. Accept a sketch or a spoken answer and let a partner write it down.",
    stretch:
      "Ask older learners to compare the two animals. Which detail would help someone tell them apart? Which question is still unanswered?",
  },
};

export type Lesson = (typeof lessons)[keyof typeof lessons];
