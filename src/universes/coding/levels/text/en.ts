import type { LevelTexts } from "./nl.ts";

export const en: LevelTexts = {
  planets: {
    1: "Steps",
    2: "Repeat",
    3: "Magic block",
    4: "Smart Bliep",
    5: "Logic",
    6: "Turning",
    7: "Keys",
    8: "Counting",
    9: "Maze",
    10: "Twins",
  },
  nudges: {
    1: "Count the squares and follow the path with your finger.",
    2: "Count the squares. Does something keep coming back? Then use a repeat block.",
    3: "Which steps keep coming back? Those go in your magic block.",
    4: "Think of a rule that works on every board: what does Bliep do when the way is free, and what if it’s blocked?",
    5: "Say your rule out loud. When should Bliep go that way? Use ‘not’, ‘and’ or ‘or’ to say it shorter.",
    6: "Pretend you are Bliep. Which way are you facing? Where is your left and your right?",
    7: "Which key do you need first? Grab it before you reach the door.",
    8: "Let Bliep count! Can the counter or the number of stars remember how many times?",
    9: "Put your hand on the wall and never let go. Which rule does that?",
    10: "Both Blieps do exactly the same thing. What works for both at once?",
    dag: "Look closely at the board. Which steps come back, and which blocks do you have?",
  },
  missions: {
    "0": {
      name: "First steps",
      hint: "Bliep is hungry for power! Tap the ‘right’ arrow 3 times, then press Start.",
      walkthrough: "Right three times.",
    },
    "1": {
      name: "Going down",
      hint: "Now the battery is below Bliep. Which arrow do you need?",
      walkthrough: "Down three times.",
    },
    "2": {
      name: "Round the bend",
      hint: "First go right, then go down. Or the other way round!",
      walkthrough: "Right four times, then down two times.",
    },
    "3": {
      name: "Rocks!",
      hint: "Watch out: Bliep can’t drive through rocks. Find a way around them.",
      walkthrough: "First down two times, then right four times.",
    },
    "4": {
      name: "Star collector",
      hint: "Grab all the stars on the way. Only then does the battery count.",
      walkthrough: "Down, right (star!), down, then right three times (star!).",
    },
    "5": {
      name: "The maze",
      hint: "A real maze! Follow the path with your finger, then tap the arrows.",
      walkthrough: "Right 2, down 2, left 2, down 2, right 4.",
    },
    "6": {
      name: "Repeat block",
      hint: "New: the orange repeat block! Put one arrow inside and pick how many times. Can you do it with just 2 blocks?",
      walkthrough: "A repeat block of 7 times, with one right arrow inside.",
    },
    "7": {
      name: "The stairs",
      hint: "Right, down, right, down… What keeps repeating?",
      walkthrough: "Repeat 4 times: right, down.",
    },
    "8": {
      name: "Long corner",
      hint: "Two repeat blocks, one after the other.",
      walkthrough: "Repeat 5 times right, then repeat 5 times down.",
    },
    "9": {
      name: "Zigzag",
      hint: "Find the pattern between the stars.",
      walkthrough: "Repeat 3 times: right, right, down.",
    },
    "10": {
      name: "Master test",
      hint: "A repeat block can go inside another repeat block! Grab all the stars.",
      walkthrough: "Repeat 3 times, with inside: repeat 3 times right, and repeat 2 times down.",
    },
    "11": {
      name: "The magic block",
      hint: "New: the purple magic block! At the bottom you build your own block out of steps. Every time you use ‘magic block’, Bliep does all those steps.",
      walkthrough: "Magic block: right, right, down. Program: magic block 3 times.",
      tip: "Tap the ‘My magic block’ box to put blocks in it. Tap ‘My program’ to go back.",
    },
    "12": {
      name: "Round the rocks",
      hint: "Bliep has to go around every rock. Which steps does it do again and again? Put those in your magic block.",
      walkthrough: "Magic block: right, down, right, right, up. Program: magic block 3 times, then right.",
    },
    "13": {
      name: "Giant stairs",
      hint: "Three big steps with a little step in between. A magic block makes it short.",
      walkthrough:
        "Magic block: right, right, down, down. Program: magic block, right, magic block, down, magic block.",
    },
    "14": {
      name: "How far?",
      hint: "New: ‘repeat until battery’. Bliep keeps going until it gets there. Your program has to work on all 3 boards!",
      walkthrough: "Repeat until battery, with right inside.",
      tip: "Look at all the boards first. When you press Start, Bliep tries them one by one.",
    },
    "15": {
      name: "Staircases",
      hint: "Three staircases, all different. One program for every board.",
      walkthrough: "Repeat until battery: right, down.",
    },
    "16": {
      name: "If … then",
      hint: "New: the yellow if block. Bliep first checks if the way is free. Is right free? Then go right. If not, go down.",
      walkthrough: "Repeat until battery. Inside: if right is free: right, otherwise: down.",
      tip: "Tap the arrow in the if block to pick a different direction.",
    },
    "17": {
      name: "Up or down?",
      hint: "At the end of the tunnel, the battery is above or below Bliep. Put an if block inside an if block!",
      walkthrough:
        "Repeat until battery. If right is free: right. Otherwise: if up is free: up, otherwise: down.",
    },
    "18": {
      name: "Surprise board",
      hint: "Boss mission! New rocks every time you press Start. Sometimes Bliep can go over them, sometimes only under. After every rock there’s a star in the middle row.",
      walkthrough:
        "Repeat until battery. If right is free: right. Otherwise: if up is free: up, right, right, down. Otherwise: down, right, right, up.",
    },
    bug1: {
      name: "Wrong arrow",
      hint: "Bug hunt! This program has one little mistake. Press Start and watch where Bliep goes wrong. Can you fix it?",
      walkthrough: "The fourth block should be down: right, right, down, down, right, right.",
    },
    omweg: {
      name: "Detour",
      hint: "Two stars, each on a different side. Which one will you grab first?",
    },
    kort: {
      name: "Shortcut",
      hint: "There are two ways to the battery. The short one gets you 3 stars.",
    },
    hoeken: {
      name: "Four corners",
      hint: "Grab the stars in all four corners. You pick the order!",
    },
    toren: {
      name: "Tall tower",
      hint: "All the way down! Can you do it with 2 blocks?",
    },
    bug2: {
      name: "One too many",
      hint: "Bug hunt! Bliep bumps into something. Count carefully: how many times does it really need to go right?",
    },
    rondje: {
      name: "Ring around the rocks",
      hint: "Drive all the way around the rocks. The battery is almost where you started!",
    },
    zuinig: {
      name: "Less is more",
      hint: "A long staircase. The fewer blocks, the better. Can you do it with 5?",
    },
    patroon: {
      name: "Pattern",
      hint: "There are lots of good ways. Can you find a short one?",
    },
    hobbel: {
      name: "Bumpy road",
      hint: "Rocks again, but now they’re not the same distance apart. The magic block still helps!",
      walkthrough:
        "Magic block: down, right, right, up. Program: right, magic block, right, right, magic block, magic block, right.",
    },
    toverlus: {
      name: "Magic repeat",
      hint: "Your magic block can go inside a repeat block too!",
    },
    bug4: {
      name: "Broken magic block",
      hint: "Bug hunt! The program is right, but the magic block isn’t. Look in ‘My magic block’.",
    },
    torens: {
      name: "Three towers",
      hint: "There’s a star on top of every tower. A magic block can have repeat blocks inside it too!",
      walkthrough:
        "Magic block: repeat 3 times up, repeat 3 times down. Program: right, magic block, repeat 3 times right, magic block, repeat 2 times right, magic block, right.",
    },
    kasteel: {
      name: "Castle wall",
      hint: "Three towers. Two stand side by side, one is further along. A magic block with repeat blocks makes it short.",
    },
    bouw: {
      name: "Building site",
      hint: "Build your own magic block for the little hills. There are lots of good ways.",
    },
    toverkasteel: {
      name: "Magic castle",
      hint: "Boss mission! Two staircases with a long hallway in between. Magic block plus repeat block.",
    },
    glij: {
      name: "Slide",
      hint: "Now Bliep mostly wants to slide down. Change your rule!",
      walkthrough: "Repeat until battery. Inside: if down is free: down, otherwise: right.",
    },
    bug3: {
      name: "Back to front",
      hint: "Bug hunt! Now Bliep drives to the left. The rule is almost right. Look at what Bliep does when the way is free, and what it does otherwise.",
      walkthrough: "Repeat until battery. Inside: if left is free: left, otherwise: down.",
    },
    omhoog: {
      name: "Going up!",
      hint: "Bliep starts at the bottom and the battery is at the top.",
      walkthrough: "Repeat until battery. Inside: if right is free: right, otherwise: up.",
    },
    slalom: {
      name: "Slalom",
      hint: "Bliep drives to the right. Is there a rock? First check if down is free. Sometimes there’s a trap up top!",
      walkthrough:
        "Repeat until battery. If right is free: right. Otherwise: if down is free: down, otherwise: up.",
    },
    rotsen: {
      name: "Past the rocks",
      hint: "New rocks every time you press Start. Drive under them: down, right two times, back up. There’s a star behind every rock.",
      walkthrough: "Repeat until battery. If right is free: right. Otherwise: down, right, right, up.",
    },
    l1: {
      name: "Not free",
      hint: "New: ‘not’! In the if block, tap ‘is free’ and it turns into ‘is not free’. Bliep always goes right. Only when it can’t, it goes down first.",
      walkthrough: "Repeat until battery: if right is not free: down. Then right.",
      tip: "In this mission the if block has no ‘else’. So Bliep only does something when the rule is true.",
    },
    l2: {
      name: "Side step",
      hint: "Now Bliep slides down. Only when it can’t go any further does it step to the side.",
      walkthrough: "Repeat until battery: if down is not free: right. Then down.",
      tip: "Here the if block has no ‘else’ either. Use ‘is not free’.",
    },
    l3: {
      name: "Star trail",
      hint: "No rocks! Follow the stars. Tap ‘is free’ until it says ‘has a star’.",
      walkthrough: "Repeat until battery: if down has a star: down, otherwise: right.",
    },
    l4: {
      name: "Star or wall",
      hint: "Bliep goes down when there’s a star. But at the edge it has to go down too! Tap ‘+ and/or’ to check two things.",
      walkthrough: "Repeat until battery: if down has a star or right is not free: down, otherwise: right.",
    },
    l5: {
      name: "And or or?",
      hint: "Bug hunt! Now Bliep drives to the left. One little word in the rule is wrong. Do both things have to be true, or is one enough?",
      walkthrough: "Change ‘and’ to ‘or’: if down has a star or left is not free: down, otherwise: left.",
    },
    l6: {
      name: "Flip it with and",
      hint: "Now Bliep climbs up. Think the other way round: when may Bliep go right? Then two things have to be true.",
      walkthrough: "Repeat until battery: if up has no star and right is free: right, otherwise: up.",
    },
    l7: {
      name: "Dive!",
      hint: "Is there a star below Bliep? Dive down and come back. Then keep going right.",
      walkthrough: "Repeat until battery: if down has a star: down, up. Then right.",
    },
    l8: {
      name: "Rock or star",
      hint: "Bliep slides down. Sometimes there’s a star to the side, sometimes a rock below it. Can one short rule do it all?",
      walkthrough: "Repeat until battery: if right has a star or down is not free: right, otherwise: down.",
    },
    l9: {
      name: "Above and below",
      hint: "Stars above and below the path. Collect them all. There are lots of good rules!",
      walkthrough:
        "Repeat until battery: if up has a star: up, down. If down has a star: down, up. Then right.",
    },
    l10: {
      name: "Logic gate",
      hint: "Boss mission! A new path every time you press Start, sometimes up, sometimes down. Bliep goes down when there’s a star below it or a rock in front of it. It goes up only for a star.",
      walkthrough:
        "Repeat until battery: if down has a star or right is not free: down. Otherwise: if up has a star: up, otherwise: right.",
    },
    d1: {
      name: "Look closely!",
      hint: "New: Bliep has no more arrows! It drives forward or turns on the spot. The little yellow arrow shows which way it’s facing.",
      walkthrough: "Forward, forward, forward, turn right, forward, forward.",
      tip: "‘Turn right’ turns Bliep on the spot. It only drives with ‘forward’.",
    },
    d2: {
      name: "Left turn",
      hint: "Bliep is facing up now. Where is left for Bliep?",
      walkthrough: "Forward three times, turn left, forward three times.",
    },
    d3: {
      name: "Winding road",
      hint: "Turn right, turn left, turn right… Pretend you are Bliep!",
      walkthrough: "Forward 2, turn right, forward, turn left, forward 2, turn right, forward.",
    },
    achterom: {
      name: "About turn",
      hint: "Bliep is facing the wrong way! Turn it around first.",
    },
    bug6: {
      name: "Mirror image",
      hint: "Bug hunt! Bliep is mixing up left and right. Pretend you are Bliep.",
    },
    d4: {
      name: "Twisty stairs",
      hint: "A staircase, but now with turning. What keeps repeating?",
      walkthrough: "Repeat 3 times: forward, turn right, forward, turn left.",
    },
    d5: {
      name: "Round we go",
      hint: "Drive a loop around the rocks and grab all the stars.",
      walkthrough: "Repeat 4 times: repeat 3 times forward, then turn right.",
    },
    keerom: {
      name: "Turn around",
      hint: "Fetch a star and come back. You do that three times: make it a magic block!",
    },
    kijk: {
      name: "Look ahead",
      hint: "Bliep only turns right, and only when it can’t go forward. Use ‘not’!",
    },
    d7: {
      name: "Left or right?",
      hint: "Sometimes Bliep has to turn left, sometimes right. Let it look first!",
      walkthrough:
        "Repeat until battery. If forward is free: forward. Otherwise: if Bliep’s left is free: turn left, otherwise: turn right.",
    },
    k1: {
      name: "The key",
      hint: "New: a locked door! Grab the yellow key first. When Bliep then drives into the yellow door, it opens.",
      walkthrough: "Right, right, down (key!), up, right, right, right.",
    },
    k2: {
      name: "Two colours",
      hint: "A yellow door and a blue door. A key only fits a door of the same colour.",
      walkthrough: "Down, up, right three times, down, up, right three times.",
    },
    k3: {
      name: "There and back",
      hint: "The key is far away. Bliep has to go there and back. Repeat blocks make it shorter.",
      walkthrough:
        "Repeat 2 times down, repeat 3 times right, repeat 3 times left, repeat 2 times up, repeat 4 times right.",
    },
    k4: {
      name: "Key corridor",
      hint: "Three doors, and a key above each hallway. What does Bliep do again and again?",
      walkthrough: "Repeat 3 times: right, up, down, right. Then right one more time.",
    },
    bug7: {
      name: "Door shut",
      hint: "Bug hunt! Bliep is stuck at a closed door. What does it need to do first?",
    },
    k5: {
      name: "Key magic",
      hint: "Keys and doors again, but not the same distance apart. Time for a magic block!",
      walkthrough:
        "Magic block: right, up, down, right. Program: magic block, right, magic block, magic block, right.",
    },
    "poort-en": {
      name: "Double gate",
      hint: "New: the AND gate! It only opens when Bliep has the yellow and the blue key. The gate doesn’t keep the keys.",
    },
    "poort-of": {
      name: "Choice gate",
      hint: "The OR gate opens with a yellow or a blue key. Which key is closest?",
    },
    draaisleutel: {
      name: "Turning keys",
      hint: "Grab keys using only forward and turning. There are lots of good ways.",
    },
    sleutelkasteel: {
      name: "Key castle",
      hint: "Boss mission! Four keys in little dips, two doors and an AND gate.",
    },
    c1: {
      name: "While you can",
      hint: "New: ‘while … free’. Bliep repeats the blocks inside as long as the way is free. Then it moves on to the next block.",
      walkthrough: "While right is free: right. Then: while down is free: down.",
      tip: "Tap the arrow in the green block to pick a direction.",
    },
    c2: {
      name: "Star counter",
      hint: "New: a repeat block can count too! In the repeat block, tap ⇄ and pick ★. Then it repeats as many times as Bliep has stars.",
      walkthrough: "While right is free: right. Repeat ★ times: down. Then right one more time.",
    },
    c5: {
      name: "Double trouble",
      hint: "Count the stars on the way down. After that, Bliep needs twice as many steps to the right.",
      walkthrough: "While down is free: down. Repeat ★ times: right, right. Then down.",
    },
    c3: {
      name: "Growing stairs",
      hint: "New: the counter! ‘set counter to’ gives it a number, ‘counter + 1’ makes it one bigger. A repeat block can repeat ‘counter’ times (tap ⇄).",
      walkthrough:
        "Set counter to 1. Repeat 3 times: repeat counter times right, repeat counter times down, counter + 1.",
    },
    bug8: {
      name: "Starts at zero",
      hint: "Bug hunt! Each step gets longer, but Bliep misses the stars. Look at the very first block.",
      walkthrough: "Set counter to 1. Repeat 3 times: repeat counter times right, down, counter + 1.",
    },
    c4: {
      name: "Spiral",
      hint: "Bliep drives a spiral that keeps getting bigger. The counter knows how long each side should be.",
      walkthrough: "Set counter to 1. Repeat 5 times: repeat counter times forward, turn right, counter + 1.",
    },
    telkijk: {
      name: "Count and look",
      hint: "New: ‘counter − 1’, and ‘the counter is not 0’. Bliep walks 3 steps at most, but also stops at a rock.",
    },
    aftel: {
      name: "Countdown",
      hint: "A staircase that keeps getting smaller. Let the counter count down!",
    },
    teltekening: {
      name: "Count and draw",
      hint: "Every step to the right gets longer. There are lots of good ways.",
    },
    rekenmeester: {
      name: "Maths master",
      hint: "Boss mission! Count how far Bliep goes at the top. At the bottom it has to go exactly as far.",
    },
    d6: {
      name: "Follow the wall",
      hint: "A clever rule: drive forward if you can, otherwise turn right. Does it work on every board?",
      walkthrough: "Repeat until battery. Inside: if forward is free: forward, otherwise: turn right.",
      tip: "On this planet the if block looks from Bliep’s point of view: forward, Bliep’s left or Bliep’s right.",
    },
    rechterhand: {
      name: "Right hand",
      hint: "A real maze! Imagine Bliep keeps its right hand on the wall. Can it go right? Then it goes right.",
    },
    linkerhand: {
      name: "Left hand",
      hint: "Bliep is next to an island of rocks. With its right hand it goes round and round forever. Try the left hand!",
      walkthrough:
        "Repeat until battery: if Bliep’s left is free: turn left, forward. Otherwise: if forward is free: forward, otherwise: turn right.",
    },
    doodlopend: {
      name: "Open field",
      hint: "Bliep is in the middle of a big room. Its hand has nothing to hold on to! First drive straight to the wall, turn left, then follow the wall with your right hand.",
      walkthrough:
        "While forward is free: forward. Turn left. Repeat until battery: if Bliep’s right is free: turn right, forward. Otherwise: if forward is free: forward, otherwise: turn left.",
    },
    bug9: {
      name: "Wrong turn",
      hint: "Bug hunt! A short left-hand rule: turn left, and while forward is not free: turn… Which way should Bliep look then?",
      walkthrough: "Repeat until battery: turn left. While forward is not free: turn right. Forward.",
    },
    sterdoolhof: {
      name: "Snail shell",
      hint: "A hallway that keeps curling to the left. A really short rule is enough!",
      walkthrough: "Repeat until battery: if forward is free: forward, otherwise: turn left.",
    },
    sleuteldoolhof: {
      name: "Key room",
      hint: "The battery is in a secret room behind a door. Grab the key on the way! A hand on the wall will never get you there. Drive straight on, and at a wall choose: right if you can, otherwise left.",
      walkthrough:
        "Repeat until battery: if forward is free: forward. Otherwise: if Bliep’s right is free: turn right, otherwise: turn left.",
    },
    kortsteregel: {
      name: "Shortest rule",
      hint: "Another island, but now on Bliep’s left. Can the right-hand rule be shorter? Turn right first. While forward is not free: turn left. Then forward.",
      walkthrough: "Repeat until battery: turn right. While forward is not free: turn left. Forward.",
    },
    eigenregel: {
      name: "Your own rule",
      hint: "Another open field. First drive to a wall, then follow it. Left hand or right hand: you choose! Can you do it with 8 blocks?",
      walkthrough:
        "While forward is free: forward. Turn left. Repeat until battery: turn right. While forward is not free: turn left. Forward.",
    },
    grootdoolhof: {
      name: "The big maze",
      hint: "Boss mission! Mazes with islands: no hand can help you here. But the stars show the way. Star on Bliep’s right? Turn right. On its left? Turn left. Then forward.",
      walkthrough:
        "Repeat until battery: if Bliep’s right has a star: turn right. If Bliep’s left has a star: turn left. Forward.",
    },
    tw1: {
      name: "Two Blieps",
      hint: "New: two Blieps! They both run exactly your program, taking turns. Bliep 1 (red antenna) goes to the green battery, Bliep 2 (blue antenna) to the blue one.",
    },
    tw2: {
      name: "Round the rock together",
      hint: "A rock in both their paths. One detour works for both.",
    },
    tw3: {
      name: "Just one rock",
      hint: "Only one Bliep has a rock. That one drives over the top, the other goes straight on. An if block helps!",
      walkthrough: "Repeat until battery: if right is free: right. Otherwise: up, right, right, down.",
    },
    tw4: {
      name: "Wait a sec",
      hint: "New: wait! Bliep 2’s door only opens when Bliep 1 drives over the button. Until then, Bliep 2 waits.",
    },
    tw5: {
      name: "Waiting gone wrong",
      hint: "Bug hunt! The Blieps drive down now, but they keep on waiting. When does a Bliep really need to wait?",
      walkthrough: "Repeat until battery: if down is free: down, otherwise: wait.",
    },
    tw6: {
      name: "No bumping",
      hint: "Bliep 2 drives in front. Is there a rock? Then go down. Can Bliep go nowhere? Then wait a moment!",
      walkthrough:
        "Repeat until battery: if right is free: right. Otherwise: if down is free: down, otherwise: wait.",
    },
    tw7: {
      name: "A button for a buddy",
      hint: "The button is next to Bliep 1’s path. Drive over it and Bliep 2’s door opens.",
    },
    tw8: {
      name: "Sharing stars",
      hint: "Stars under both paths. One short program grabs them all. Can you do it with 4 blocks?",
    },
    tw9: {
      name: "Teamwork",
      hint: "Stars under the path, a button and a door. Dive for the stars and wait when you have to. There are lots of good ways.",
      walkthrough:
        "Repeat until battery: if down has a star: down, up. Then: if right is free: right, otherwise: wait.",
    },
    tw10: {
      name: "Milky Way finale",
      hint: "The very last one! A rock, a button, a door and stars. Go around, press, wait, and get home together.",
    },
  },
  daily: {
    hint: "Today’s mission ({difficulty}): {hint}",
    names: {
      e: ["Morning lap", "Sunny path", "Quick dash", "Little stroll", "Warm-up"],
      m: ["Stairwell", "Twisty path", "Rhythm", "Little dance", "Pattern hunt"],
      h: ["Brain teaser", "Tough nut", "Super board", "Head-scratcher", "Mastermind"],
    },
    hints: {
      stars: "Grab all the stars and drive to the battery. A repeat block makes long bits short.",
      pattern: "Find the pattern between the stars. What keeps repeating?",
      turn: "Bliep can only go forward and turn. Look at the little yellow arrow and find the pattern.",
      orRule: "Stars and rocks. One rule with ‘or’ has to handle them all.",
      maze: "Three mazes. Keep your hand on the wall and never let go.",
      rule: "Three boards, one program. Think of a rule: what does Bliep do when the way is free, and what otherwise?",
      rocks: "Three boards full of rocks. Drive around them and then keep going.",
      growing: "Each part gets one step longer. Let the counter remember how long!",
      starsDown: "Count the stars on the way. How many times does Bliep need to go down after that?",
      starsDouble: "Count the stars on the way. After that, Bliep needs twice as many steps to the right.",
    },
  },
};
