import type { LessonTexts } from "./nl.ts";

export const en: LessonTexts = {
  herhaal: {
    title: "The repeat block",
    say: ["The orange block does what's inside it a few times.", "That way you need far fewer blocks."],
    ask: "How many times must Bliep go right?",
  },
  toverblok: {
    title: "The magic block",
    say: [
      "In the purple magic block you build a few steps yourself.",
      "Put the magic block in your program, and Bliep does all those steps.",
    ],
    ask: "Which block goes on the question mark?",
  },
  tot: {
    title: "Repeat until battery",
    say: [
      "This block repeats until Bliep reaches the battery.",
      "So one program works on short and long boards.",
    ],
    ask: "Bliep has to go down the stairs. Which block is missing?",
  },
  als: {
    title: "If … then … else",
    say: [
      "With the yellow block, Bliep looks around first.",
      "Is the way free? Then it does the blocks at the top.",
      "Not free? Then it does the blocks under ‘else’.",
    ],
    ask: "What should Bliep do when right is not free?",
  },
  niet: {
    title: "Not",
    say: [
      "‘not’ turns the question around.",
      "Not free? Then something is in the way.",
      "In the if block, click ‘is free’ to pick ‘is not free’.",
    ],
    ask: "Bliep drives down. What does it do when down is not free?",
  },
  enof: {
    title: "And / or",
    say: [
      "With ‘and’ or ‘or’, Bliep asks two questions at once.",
      "With ‘and’, both answers must be yes.",
      "With ‘or’, one yes is enough.",
    ],
    ask: "Choose ‘and’ or ‘or’. Bliep has to grab the star!",
  },
  ster: {
    title: "Is there a star?",
    say: [
      "Bliep can also check if there's a star next to it.",
      "That way it follows a trail of stars.",
      "In the if block, click ‘is free’ and pick ‘has a star’.",
    ],
    ask: "Follow the stars. What does Bliep do when right has no star?",
  },
  draai: {
    title: "Forward and turning",
    say: [
      "Now you think like Bliep itself.",
      "‘forward’ goes where its nose points.",
      "‘turn’ makes it turn on the spot.",
    ],
    ask: "Which block gets Bliep to the battery?",
  },
  zolang: {
    title: "While",
    say: [
      "The green block repeats while the way is free.",
      "Not free any more? Then Bliep carries on with the next block.",
    ],
    ask: "Which block works on both boards?",
  },
  sterteller: {
    title: "Repeat ★ times",
    say: [
      "The repeat block can count stars too.",
      "Pick ★ with the ⇄ button.",
      "Then it repeats once for every star Bliep has.",
    ],
    ask: "Which block works on both boards?",
  },
  teller: {
    title: "The counter",
    say: [
      "The counter remembers a number.",
      "‘set counter to’ picks the number. ‘counter + 1’ makes it one bigger.",
      "A repeat block can repeat ‘counter’ times.",
    ],
    ask: "Which number should the counter start at?",
  },
  aftellen: {
    title: "Counting down",
    say: [
      "‘counter − 1’ makes the counter one smaller.",
      "Bliep can also ask: is the counter 0?",
      "That way it counts down and stops in time.",
    ],
    ask: "Which block makes the counter count down?",
  },
  wacht: {
    title: "Wait",
    say: [
      "Two Blieps run exactly the same program.",
      "The door only opens when a Bliep drives over the button.",
      "With ‘wait’, a Bliep stands still for a moment.",
    ],
    ask: "What does Bliep 2 do in front of the closed door?",
  },
};
