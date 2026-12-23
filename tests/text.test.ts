import assert from "node:assert/strict";
import { test } from "node:test";
import { correctTimedSegmentsToScript, getTextAlignmentCoverage, stripAudioTags, tokenizeWords } from "../lib/text.ts";

const words = (text: string) => tokenizeWords(text).map((token) => token.word);

test("pause tags are not spoken words", () => {
  assert.equal(stripAudioTags("Wait. [pause=0.3s] Now go."), "Wait. Now go.");
  assert.deepEqual(words("Wait. [pause=0.3s] Now go."), ["Wait", "Now", "go"]);
});

test("curly apostrophes and long dashes stay inside a word", () => {
  assert.deepEqual(words("It\u2019s a well\u2013known fact"), ["It's", "a", "well-known", "fact"]);
});

test("the coverage says how many script words were heard, in order", () => {
  const coverage = getTextAlignmentCoverage("the cat sat on the mat", "the cat on a mat");

  assert.equal(coverage.matchedWordCount, 4);
  assert.equal(coverage.referenceCoverage, 4 / 6);
});

test("the transcript keeps its times and gets the words of the script", () => {
  const heard = [
    { start: 0, end: 2, text: "Romans mixed sea water" },
    { start: 2, end: 4, text: "in to there concrete" }
  ];

  const corrected = correctTimedSegmentsToScript(heard, "Romans mixed seawater into their concrete.");

  assert.deepEqual(corrected.map(({ start, end }) => [start, end]), [[0, 2], [2, 4]]);
  assert.equal(corrected.map((segment) => segment.text).join(" "), "Romans mixed seawater into their concrete");
});
