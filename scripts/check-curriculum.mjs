import { readFile } from "node:fs/promises";
import { COURSES, TRACKS } from "../src/curriculum.js";

const source = await readFile(new URL("../src/curriculum.js", import.meta.url), "utf8");
const ids = new Set(COURSES.map(course => course.id));
const errors = [];
if (COURSES.length < 100) errors.push(`Expected at least 100 courses; found ${COURSES.length}.`);
if (TRACKS.length !== 10) errors.push(`Expected 10 progression tracks; found ${TRACKS.length}.`);
if (ids.size !== COURSES.length) errors.push("Course IDs are not unique.");
for (const course of COURSES) {
  if (!course.title || !course.focus || !course.outcome) errors.push(`${course.id}: missing course metadata`);
  if (course.lessons.length !== 3) errors.push(`${course.id}: expected three lessons`);
  for (const [index, lesson] of course.lessons.entries()) {
    if (lesson.vocabulary.length < 6) errors.push(`${lesson.id}: too few vocabulary cards`);
    if (lesson.conversation.length !== 4) errors.push(`${lesson.id}: expected four dialogue turns`);
    if (lesson.questions.length !== 4) errors.push(`${lesson.id}: expected four quiz questions`);
    if (lesson.questions.some(question => question.englishOptions.length !== 4 || question.options.length !== 4)) {
      errors.push(`${lesson.id}: quiz options must have four English and Hungarian choices`);
    }
    if (lesson.conversation.some(turn => !turn.partnerPrompt || !turn.target || !turn.accepted.length || !turn.partnerReply)) {
      errors.push(`${lesson.id}: incomplete conversation turn`);
    }
  }
}
const lineCount = source.split(/\r?\n/).length;
if (lineCount < 15000) errors.push(`Curriculum source contains only ${lineCount} lines.`);
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`Curriculum check passed: ${COURSES.length} courses, ${TRACKS.length} tracks, ${COURSES.length * 3} lessons, ${lineCount.toLocaleString()} source lines.`);
