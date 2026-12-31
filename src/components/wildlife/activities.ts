import {
  LuBinoculars,
  LuGlassWater,
  LuMap,
  LuSnowflake,
  LuTrees,
  LuWaves,
} from "react-icons/lu";
import { photos } from "../../data/homePhotos";

export const challenges = [
  {
    animal: "Sea turtle",
    place: "Ocean",
    icon: LuWaves,
    src: photos.turtle.src,
    focus: "68%",
    question:
      "I can mistake floating plastic for food. Which choice makes less plastic waste?",
    choices: ["A new plastic bottle every day", "One bottle I can refill"],
    answer: 1,
    hint: "Try again. Which bottle could you use tomorrow, too?",
    reason:
      "Rain can wash litter into rivers and out to sea. Refilling a bottle means less plastic to throw away.",
  },
  {
    animal: "Arctic fox",
    place: "Tundra",
    icon: LuSnowflake,
    src: photos.fox.src,
    focus: "31%",
    question:
      "I’m resting on the cold, open tundra. How can you see my whiskers without waking me?",
    choices: ["Use binoculars from far away", "Tiptoe closer for a look"],
    answer: 0,
    hint: "Even quiet footsteps can wake a fox. Can you stay far away?",
    reason:
      "You gave the fox space to rest. A camera’s zoom can also bring tiny details into view from a distance.",
  },
  {
    animal: "Wolf",
    place: "Forest",
    icon: LuTrees,
    src: photos.wolf.src,
    focus: "59%",
    question:
      "You’ve finished a picnic in my forest. Where should the last piece of sandwich go?",
    choices: ["Under a tree for me", "Home in my lunch box"],
    answer: 1,
    hint: "Wild animals need their own food. Where can you keep yours?",
    reason:
      "Even scraps can draw wild animals back to busy picnic spots. Packing them up helps wolves stay away from people.",
  },
] as const;

export const projects = [
  {
    title: "Pack a low-waste snack",
    worksheet: {
      task: "Count the wrappers and bottles you throw away.",
      counts: ["My usual snack", "My new snack"],
    },
    icon: LuGlassWater,
    supplies: "your usual snack and a clean container you already have.",
    steps: [
      "Count the wrappers and bottles you usually throw away after snack time.",
      "With an adult, try one swap. Pack fruit in a lunch box or fill a reusable bottle.",
      "Count again after your snack. Take any leftovers home and put wrappers in a bin.",
    ],
    question:
      "How much less did you throw away? How could that help a sea turtle?",
  },
  {
    title: "Watch from a window",
    worksheet: {
      task: "Draw the animal you spotted or its hiding place.",
    },
    icon: LuBinoculars,
    supplies: "a view through a closed window, a pencil and paper.",
    steps: [
      "With an adult, pick a spot indoors. Look quietly for a few minutes.",
      "Draw an animal and what it’s doing. If you don’t see one, draw a place where it could hide.",
      "Show someone a detail you spotted. Tell them how you watched without disturbing wildlife.",
    ],
    question:
      "What might you notice if you came back at a different time of day?",
  },
  {
    title: "Draw a habitat map",
    worksheet: {
      task: "Draw your map. Label food, water and shelter.",
    },
    icon: LuMap,
    supplies: "a pencil, paper and a place you know well.",
    steps: [
      "Pick a local animal with an adult. Sketch a park or garden where it might live.",
      "Mark where it might find food, water, shelter and space to move. Add a question mark for anything missing.",
      "Draw a path for people that gives the animal room. Show where a sign could remind visitors to stay on the path.",
    ],
    question: "If a tree disappeared, what might change on your map?",
  },
] as const;

export const references = [
  [
    "NOAA Fisheries",
    "Helping sea turtles",
    "https://www.fisheries.noaa.gov/feature-story/what-can-you-do-help-sea-turtles",
  ],
  [
    "NOAA Marine Debris Program",
    "How litter reaches the ocean",
    "https://marinedebris.noaa.gov/where-does-marine-debris-come/land-based-marine-debris",
  ],
  [
    "National Park Service",
    "Arctic fox habitat",
    "https://www.nps.gov/kova/learn/nature/arctic-fox.htm",
  ],
  [
    "National Park Service",
    "Wildlife watching and picnic safety",
    "https://www.nps.gov/articles/000/wildlifewatching.htm",
  ],
  [
    "National Park Service",
    "What animals need in a habitat",
    "https://www.nps.gov/teachers/classrooms/habitat-home.htm",
  ],
  [
    "U.S. Fish & Wildlife Service",
    "Injured or orphaned wildlife",
    "https://www.fws.gov/story/what-do-if-you-find-baby-bird-injured-or-orphaned-wildlife",
  ],
] as const;
