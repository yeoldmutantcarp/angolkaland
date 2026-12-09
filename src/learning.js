export function normaliseAnswer(value) {
  return String(value ?? "")
    .toLocaleLowerCase("en-GB")
    .normalize("NFKC")
    .replace(/[’‘]/g, "'")
    .replace(/[.,!?;:]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function createSentenceState(words) {
  if (!Array.isArray(words)) throw new TypeError("Sentence words must be an array.");
  return {
    words: words.map((word, index) => ({ id: index, text: String(word) })),
    selected: []
  };
}

export function addSentenceToken(state, id) {
  if (!state || !Array.isArray(state.words) || !Array.isArray(state.selected)) {
    throw new TypeError("Invalid sentence builder state.");
  }
  if (!state.words.some(token => token.id === id)) return state;
  if (state.selected.some(token => token.id === id)) return state;
  return {
    ...state,
    selected: [...state.selected, state.words.find(token => token.id === id)]
  };
}

export function undoSentenceToken(state) {
  if (!state || !Array.isArray(state.selected)) throw new TypeError("Invalid sentence builder state.");
  return { ...state, selected: state.selected.slice(0, -1) };
}

export function clearSentenceTokens(state) {
  if (!state || !Array.isArray(state.words)) throw new TypeError("Invalid sentence builder state.");
  return { ...state, selected: [] };
}

export function isSentenceCorrect(state, target) {
  if (!state || !Array.isArray(state.selected)) return false;
  const built = state.selected.map(token => token.text).join(" ");
  return normaliseAnswer(built) === normaliseAnswer(target);
}

export function acceptsResponse(answer, accepted = []) {
  const response = normaliseAnswer(answer);
  if (!response) return false;
  return accepted.some(option => {
    const expected = normaliseAnswer(option);
    if (!expected) return false;
    return response === expected || response.includes(expected);
  });
}

export function courseLessonPassed(progress) {
  return Boolean(progress?.quizPassed && progress?.conversationPassed);
}

export function coursePassed(course, courseProgress = {}) {
  if (!course?.lessons?.length) return false;
  const lessonProgress = courseProgress[course.id]?.lessons ?? {};
  return course.lessons.every((lesson, index) => courseLessonPassed(lessonProgress[index]));
}

export function trackPassed(courses, courseProgress, stats) {
  if (!Array.isArray(courses) || courses.length === 0) return false;
  if (!courses.every(course => coursePassed(course, courseProgress))) return false;
  const requiredAnswers = courses.length * 3 * 4;
  const accuracy = (stats?.correct ?? 0) / Math.max(1, stats?.answered ?? 0);
  return (stats?.answered ?? 0) >= requiredAnswers &&
    accuracy >= 0.8 &&
    (stats?.days?.length ?? 0) >= 2;
}

export function unlockedTrack(tracks, courses, courseProgress, statsByTrack) {
  for (let track = 1; track <= tracks.length; track += 1) {
    const selected = courses.filter(course => course.track === track);
    if (!trackPassed(selected, courseProgress, statsByTrack[track])) return track;
  }
  return tracks.length;
}
