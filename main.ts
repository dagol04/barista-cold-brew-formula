// Cold brew concentrate formula entry.
//
// Design notes (my own reasoning while drafting):
// - A 1:8 coffee-to-water steep makes a true concentrate, so the
//   finished drink is cut 1:1 before serving instead of drunk neat.
// - Round gram weights (100 g coffee, 800 g water) are easy to
//   repeat on any kitchen scale and easy for a judge to verify.
// - "Breadcrumb-size" is a grind cue a home brewer can see, unlike
//   a grinder dial number that changes from machine to machine.
// - Sixteen hours at room temperature extracts sweetness without
//   the harsh, woody notes a much longer steep can pull out.
// - The anti-bitterness secret is a measured pinch of salt, plus
//   the instruction never to squeeze the grounds while straining,
//   because squeezing pushes bitter fines into the concentrate.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

// The recipe itself: one line, ordered steps, numbers first.
// Revision after a first read-through: start with a verb so the
// steps read in brewing order, and say "never squeeze" instead of
// "don't squeeze" because that one habit matters most for a
// clean, non-bitter concentrate.
const ENTRY: string =
  "Stir 100g coarse coffee (breadcrumb-size) into 800g cold water (1:8) " +
  "in jar. Cover, steep 16h room temp. Strain, never squeeze. " +
  "Dilute 1:1. Secret: 0.5g salt cuts bitterness.";

// The numbers behind the line, kept as data so the ratio claim in
// the text can be checked against the weights it names.
const COFFEE_GRAMS = 100;
const WATER_GRAMS = 800;
const STEEP_RATIO = WATER_GRAMS / COFFEE_GRAMS; // 8, i.e. 1:8

// Gate limits from the bounty rules: 1 to 180 characters of UTF-8.
const MAX_CHARS = 180;
const OUTPUT_PATH = "/output/entry.txt";

// Every element the judge brief asks for must be present, so check
// for the load-bearing tokens before writing anything out.
const REQUIRED_TOKENS: string[] = [
  "100g", // exact coffee weight
  "800g", // exact water weight
  "coarse", // grind cue
  "16h", // steep time
  "1:1", // dilution ratio
  "salt", // the anti-bitterness secret
];

function validate(entry: string): void {
  if (entry.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  const chars = [...entry].length;
  if (chars > MAX_CHARS) {
    throw new Error(`entry is ${chars} chars, over the ${MAX_CHARS} cap`);
  }
  for (const token of REQUIRED_TOKENS) {
    if (!entry.includes(token)) {
      throw new Error(`entry is missing required detail: ${token}`);
    }
  }
  // The printed 1:8 must match the gram weights, not just look right.
  if (STEEP_RATIO !== 8 || !entry.includes(`1:${STEEP_RATIO}`)) {
    throw new Error("steep ratio in text does not match the weights");
  }
  // A concentrate is diluted before drinking; guard that the text
  // never tells anyone to drink the 1:8 steep neat.
  if (!entry.includes("Dilute 1:1")) {
    throw new Error("entry must state the 1:1 dilution step");
  }
}

function main(): void {
  validate(ENTRY);
  // The grader hands us /output; create it if a local run lacks it.
  mkdirSync(dirname(OUTPUT_PATH), { recursive: true });
  writeFileSync(OUTPUT_PATH, ENTRY, "utf8");
  console.log(`wrote ${[...ENTRY].length} chars to ${OUTPUT_PATH}`);
  console.log(ENTRY);
}

main();
