import { photos } from "./homePhotos";

export const sources = [
  [
    "Cheetahs",
    "Cheetah Conservation Fund",
    "https://cheetah.org/learn/about-cheetahs/",
  ],
  [
    "Sea turtle nests",
    "NOAA Fisheries",
    "https://www.fisheries.noaa.gov/feature-story/10-tremendous-turtle-facts",
  ],
  [
    "Helping sea turtles",
    "NOAA Fisheries",
    "https://www.fisheries.noaa.gov/feature-story/what-can-you-do-help-sea-turtles",
  ],
  [
    "Arctic foxes",
    "Norwegian Polar Institute",
    "https://npolar.no/en/species/arctic-fox/",
  ],
  [
    "Zebras",
    "San Diego Zoo Wildlife Alliance",
    "https://animals.sandiegozoo.org/animals/zebra",
  ],
  [
    "Wolves",
    "Yellowstone National Park",
    "https://www.nps.gov/yell/learn/nature/wolf.htm",
  ],
  [
    "Ring-tailed lemurs",
    "Duke Lemur Center",
    "https://lemur.duke.edu/discover/meet-the-lemurs/ring-tailed-lemur/",
  ],
  [
    "Raccoons",
    "Olympic National Park",
    "https://www.nps.gov/olym/learn/nature/raccoon.htm",
  ],
  [
    "Yabbies",
    "NSW Fisheries",
    "https://www.dpird.nsw.gov.au/fishing/fish-species/species-list/yabby/fishing-for-yabbies",
  ],
  [
    "Fireflies",
    "Oklahoma State University",
    "https://extension.okstate.edu/fact-sheets/an-introduction-to-fireflies",
  ],
  [
    "Watching wildlife",
    "National Park Service",
    "https://www.nps.gov/articles/000/wildlifewatching.htm",
  ],
];

export type Entry = typeof photos.cheetah & {
  gameName?: string;
  focus: string;
  fact: string;
  description: string;
  help: string;
  otherNames: [string, string];
};

const cheetah: Entry = {
  ...photos.cheetah,
  focus: "83%",
  fact: "I’m the fastest animal on land. I sprint in short bursts to catch my dinner!",
  description: "A spotted cat with two black lines running down its face.",
  otherNames: ["Leopard", "Tiger"],
  help: "Protecting wide, connected grasslands gives cheetahs room to hunt and roam.",
};

const turtle: Entry = {
  ...photos.turtle,
  name: "Sea turtle",
  gameName: photos.turtle.name,
  focus: "68%",
  fact: "I paddle through the ocean with my flippers. My life began in a sandy nest on a beach.",
  description:
    "A swimming reptile with a golden shell and long front flippers.",
  otherNames: ["Penguin", "Seal"],
  help: "Keeping nesting beaches dark helps baby turtles find the sea.",
};

const fox: Entry = {
  ...photos.fox,
  focus: "31%",
  fact: "My winter coat is thick and warm. In summer I shed it and grow a much thinner one.",
  description:
    "A white animal with little round ears in the snow.",
  otherNames: ["Snow leopard", "Polar bear"],
  help: "Binoculars let you see a wild fox while giving it space.",
};

const zebra: Entry = {
  ...photos.zebra,
  focus: "78%",
  fact: "My stripes are one of a kind. Scientists can tell me apart from the rest of my herd by looking at them.",
  description: "A grazing animal with hooves and black and white stripes.",
  otherNames: ["Giraffe", "Donkey"],
  help: "Keeping paths open lets zebras reach water and fresh grass.",
};

const wolf: Entry = {
  ...photos.wolf,
  focus: "59%",
  fact: "My family is called a pack. We hunt together and help take care of the pups.",
  description:
    "A wild relative of dogs with gray fur and pointed ears.",
  otherNames: ["Fox", "Lynx"],
  help: "Take leftovers home so wolves don’t learn to look for food near people.",
};

const lemur: Entry = {
  ...photos.lemur,
  focus: "62%",
  habitat: "Forests",
  fact: "I’m a ring-tailed lemur. My family lives in Madagascar, an island off the coast of Africa.",
  description:
    "A primate with black and white rings on its tail.",
  otherNames: ["Raccoon", "Meerkat"],
  help: "Protecting forests in Madagascar keeps lemur families together in their natural home.",
};

export const entries = [cheetah, turtle, fox, zebra, wolf, lemur];

// An identification game can teach a broader name than the featured species.
export const guideByGameName = new Map(
  entries.map((entry) => [entry.gameName ?? entry.name, entry]),
);
