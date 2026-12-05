export const nl = {
  herhaal: {
    title: "Het herhaal-blok",
    say: ["Het oranje blok doet wat erin zit een paar keer.", "Zo heb je veel minder blokken nodig."],
    ask: "Hoe vaak moet Bliep naar rechts?",
  },
  toverblok: {
    title: "Het toverblok",
    say: [
      "In het paarse toverblok bouw je zelf een paar stappen.",
      "Zet je het toverblok in je programma? Dan doet Bliep al die stappen.",
    ],
    ask: "Welk blok hoort op het vraagteken?",
  },
  tot: {
    title: "Herhaal tot de batterij",
    say: [
      "Dit blok herhaalt tot Bliep bij de batterij is.",
      "Zo werkt één programma op korte én lange borden.",
    ],
    ask: "Bliep moet de trap af. Welk blok mist er?",
  },
  als: {
    title: "Als … dan … anders",
    say: [
      "Met het gele blok kijkt Bliep eerst om zich heen.",
      "Is de weg vrij? Dan doet hij de blokken bovenaan.",
      "Niet vrij? Dan doet hij de blokken bij ‘anders’.",
    ],
    ask: "Wat moet Bliep doen als rechts niet vrij is?",
  },
  niet: {
    title: "Niet",
    say: [
      "‘niet’ draait de vraag om.",
      "Niet vrij? Dan staat er iets in de weg.",
      "Klik in het als-blok op ‘vrij is’ om ‘niet’ te kiezen.",
    ],
    ask: "Bliep rijdt omlaag. Wat doet hij als omlaag niet vrij is?",
  },
  enof: {
    title: "En / of",
    say: [
      "Met ‘en’ of ‘of’ stelt Bliep twee vragen tegelijk.",
      "Bij ‘en’ moeten allebei de antwoorden ja zijn.",
      "Bij ‘of’ is één ja genoeg.",
    ],
    ask: "Kies ‘en’ of ‘of’. Bliep moet de ster pakken!",
  },
  ster: {
    title: "Ligt er een ster?",
    say: [
      "Bliep kan ook kijken of er een ster naast hem ligt.",
      "Zo volgt hij een spoor van sterren.",
      "Klik in het als-blok op ‘vrij is’ en kies ‘een ster ligt’.",
    ],
    ask: "Volg de sterren. Wat doet Bliep als er rechts geen ster ligt?",
  },
  draai: {
    title: "Vooruit en draaien",
    say: [
      "Nu denk je zoals Bliep zelf.",
      "‘vooruit’ gaat naar waar zijn neus wijst.",
      "‘draai’ laat hem op zijn plek draaien.",
    ],
    ask: "Welk blok brengt Bliep bij de batterij?",
  },
  zolang: {
    title: "Zolang",
    say: [
      "Het groene blok herhaalt zolang de weg vrij is.",
      "Is hij niet meer vrij? Dan gaat Bliep verder met het volgende blok.",
    ],
    ask: "Welk blok werkt op allebei de borden?",
  },
  sterteller: {
    title: "Herhaal ★ keer",
    say: [
      "Het herhaal-blok kan ook sterren tellen.",
      "Kies ★ met de ⇄-knop.",
      "Dan herhaalt het één keer voor elke ster van Bliep.",
    ],
    ask: "Welk blok werkt op allebei de borden?",
  },
  teller: {
    title: "De teller",
    say: [
      "De teller onthoudt een getal.",
      "‘zet teller op’ kiest het getal. ‘teller + 1’ maakt het één groter.",
      "Een herhaal-blok kan ‘teller’ keer herhalen.",
    ],
    ask: "Met welk getal moet de teller beginnen?",
  },
  aftellen: {
    title: "Aftellen",
    say: [
      "‘teller − 1’ maakt de teller één kleiner.",
      "Bliep kan ook vragen: is de teller 0?",
      "Zo telt hij af en stopt hij op tijd.",
    ],
    ask: "Welk blok laat de teller aftellen?",
  },
  wacht: {
    title: "Wacht",
    say: [
      "Twee Blieps doen precies hetzelfde programma.",
      "De deur gaat pas open als een Bliep over de knop rijdt.",
      "Met ‘wacht’ blijft een Bliep even staan.",
    ],
    ask: "Wat doet Bliep 2 voor de dichte deur?",
  },
};

export type LessonTexts = typeof nl;
