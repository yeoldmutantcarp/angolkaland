import test from "node:test";
import assert from "node:assert/strict";
import {
  createSentenceState, addSentenceToken, undoSentenceToken,
  clearSentenceTokens, isSentenceCorrect, acceptsResponse,
  coursePassed, trackPassed, unlockedTrack
} from "../src/learning.js";

test("sentence builder can add, undo, and restore the last tile", () => {
  let state = createSentenceState(["Could", "you", "help", "me?"]);
  state = addSentenceToken(state, 0);
  state = addSentenceToken(state, 1);
  state = addSentenceToken(state, 2);
  assert.equal(state.selected.length, 3);
  state = undoSentenceToken(state);
  assert.deepEqual(state.selected.map(token => token.text), ["Could", "you"]);
  state = addSentenceToken(state, 2);
  state = addSentenceToken(state, 3);
  assert.equal(isSentenceCorrect(state, "Could you help me?"), true);
});

test("sentence builder prevents duplicate tile selections and safely clears", () => {
  let state = createSentenceState(["I", "would", "like", "tea"]);
  state = addSentenceToken(state, 0);
  state = addSentenceToken(state, 0);
  assert.equal(state.selected.length, 1);
  state = clearSentenceTokens(state);
  assert.equal(state.selected.length, 0);
  assert.equal(isSentenceCorrect(state, "I would like tea"), false);
});

test("sentence comparison ignores case and punctuation but not word order", () => {
  let state = createSentenceState(["Thank", "you,", "very", "much!"]);
  for (const id of [0, 1, 2, 3]) state = addSentenceToken(state, id);
  assert.equal(isSentenceCorrect(state, "thank you very much."), true);
  let wrong = createSentenceState(["you", "Thank", "much", "very"]);
  for (const id of [0, 1, 2, 3]) wrong = addSentenceToken(wrong, id);
  assert.equal(isSentenceCorrect(wrong, "Thank you very much"), false);
});

test("conversation matcher accepts punctuation, contractions, and natural extensions", () => {
  assert.equal(acceptsResponse("I'd like a table for two, please.", [
    "I would like a table for two, please",
    "I'd like a table for two, please"
  ]), true);
  assert.equal(acceptsResponse("Well, I'd like a table for two, please.", [
    "I'd like a table for two, please"
  ]), true);
  assert.equal(acceptsResponse("No, thank you. That's everything.", [
    "No, thank you. That's everything."
  ]), true);
  assert.equal(acceptsResponse("maybe later", ["No, thank you"]), false);
});

test("a course requires every lesson quiz and conversation", () => {
  const course = { id: "course-001", lessons: [{}, {}, {}] };
  assert.equal(coursePassed(course, { "course-001": { lessons: {
    0: { quizPassed: true, conversationPassed: true },
    1: { quizPassed: true, conversationPassed: false },
    2: { quizPassed: true, conversationPassed: true }
  }}}), false);
  assert.equal(coursePassed(course, { "course-001": { lessons: {
    0: { quizPassed: true, conversationPassed: true },
    1: { quizPassed: true, conversationPassed: true },
    2: { quizPassed: true, conversationPassed: true }
  }}}), true);
});

test("track progression waits for all courses, 80 percent accuracy and two practice days", () => {
  const courses = Array.from({length:2},(_,i)=>({id:`course-${i+1}`,lessons:[{},{},{}]}));
  const courseProgress = Object.fromEntries(courses.map(course=>[course.id,{lessons:{
    0:{quizPassed:true,conversationPassed:true},
    1:{quizPassed:true,conversationPassed:true},
    2:{quizPassed:true,conversationPassed:true}
  }}]));
  assert.equal(trackPassed(courses,courseProgress,{answered:24,correct:22,days:["2026-12-01"]}),false);
  assert.equal(trackPassed(courses,courseProgress,{answered:24,correct:19,days:["2026-12-01","2026-12-02"]}),false);
  assert.equal(trackPassed(courses,courseProgress,{answered:24,correct:20,days:["2026-12-01","2026-12-02"]}),true);
});

test("next track remains locked until the complete previous track is mastered", () => {
  const tracks=[{},{}];
  const courses=[
    {id:"course-001",track:1,lessons:[{},{},{}]},
    {id:"course-002",track:2,lessons:[{},{},{}]}
  ];
  const progress={"course-001":{lessons:{
    0:{quizPassed:true,conversationPassed:true},
    1:{quizPassed:true,conversationPassed:true},
    2:{quizPassed:true,conversationPassed:true}
  }}};
  assert.equal(unlockedTrack(tracks,courses,progress,{1:{answered:12,correct:12,days:["a","b"]}}),2);
  assert.equal(unlockedTrack(tracks,courses,{},{}),1);
});
