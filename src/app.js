import { Client, Account, ID } from "appwrite";
import { APPWRITE_ENDPOINT, APPWRITE_PROJECT_ID, APPWRITE_CONFIGURED } from "./config.js";
import { COURSES, TRACKS, findCourse } from "./curriculum.js";
import {
  normaliseAnswer, createSentenceState, addSentenceToken, undoSentenceToken,
  clearSentenceTokens, isSentenceCorrect, acceptsResponse, coursePassed,
  trackPassed, unlockedTrack
} from "./learning.js";

const INITIAL = {
  name: "Kalandor",
  xp: 0,
  stages: {},
  completed: {},
  courseProgress: {},
  lastDay: ""
};
let appwriteAccount = null;
let appwriteSdk = null;
let recoveryTokenId = "";
let recoveryMode = false;
let currentUser = null;
let activeStorageKey = "angolkaland-progress";
let state = loadState(activeStorageKey);
let authMode = "signup";
let currentCourse = null;
let currentLessonIndex = 0;
let quizSession = null;
let conversationSession = null;
let sentenceState = null;
let speechRecognition = null;

const $ = (selector, base = document) => base.querySelector(selector);
const $$ = (selector, base = document) => Array.from(base.querySelectorAll(selector));
const root = $("#app");

function loadState(storageKey = "angolkaland-progress") {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
    return {
      ...INITIAL,
      ...saved,
      stages: saved.stages || {},
      completed: saved.completed || {},
      courseProgress: saved.courseProgress || {}
    };
  } catch {
    return { ...INITIAL };
  }
}

function saveState() {
  try {
    localStorage.setItem(activeStorageKey, JSON.stringify(state));
  } catch (error) {
    console.warn("Local progress could not be saved:", error);
    toast("A böngésző nem tudta elmenteni a haladást. Ellenőrizd a szabad tárhelyet.");
  }
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function statsForTrack(track) {
  return state.stages[track] || { attempts: 0, answered: 0, correct: 0, days: [] };
}

function progressForLesson(courseId, lessonIndex) {
  const course = state.courseProgress[courseId] || { lessons: {} };
  return course.lessons?.[lessonIndex] || {
    quizPassed: false,
    conversationPassed: false,
    bestScore: 0
  };
}

function completedLessons(course) {
  return course.lessons.filter((lesson, index) => {
    const progress = progressForLesson(course.id, index);
    return progress.quizPassed && progress.conversationPassed;
  }).length;
}

function courseIsComplete(course) {
  return coursePassed(course, state.courseProgress);
}

function trackCourses(track) {
  return COURSES.filter(course => course.track === track);
}

function currentUnlockedTrack() {
  return unlockedTrack(TRACKS, COURSES, state.courseProgress, state.stages);
}

function trackIsMastered(track) {
  return trackPassed(trackCourses(track), state.courseProgress, statsForTrack(track));
}

function totalCompletedCourses() {
  return COURSES.filter(courseIsComplete).length;
}

function rankName(points) {
  const ranks = [
    "Kíváncsi felfedező", "Szógyűjtő", "Mondatépítő", "Beszélgetőtárs",
    "Magabiztos utazó", "Angol kalandor", "Társalgási mester"
  ];
  return ranks[Math.min(ranks.length - 1, Math.floor(points / 500))];
}

function toast(message) {
  const node = $(".toast");
  if (!node) return;
  node.textContent = message;
  node.classList.add("show");
  window.clearTimeout(toast.timeoutId);
  toast.timeoutId = window.setTimeout(() => node.classList.remove("show"), 3200);
}

function speakEnglish(text) {
  if (!("speechSynthesis" in window)) {
    toast("Ezen az eszközön nem érhető el a hangos felolvasás.");
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(String(text));
  utterance.lang = "en-GB";
  utterance.rate = 0.86;
  utterance.pitch = 1;
  window.speechSynthesis.speak(utterance);
}

function render() {
  const unlocked = currentUnlockedTrack();
  const currentTrack = TRACKS[unlocked - 1];
  const completed = totalCompletedCourses();
  let html = "";
  html += '<header class="topbar">';
  html += '  <a class="brand" href="#" aria-label="AngolKaland kezdőlap">';
  html += '    <img class="brand-logo" src="./favicon.svg" alt="AngolKaland emblem" width="58" height="58">';
  html += '    <span class="brand-copy"><strong>AngolKaland</strong><small>THE ENGLISH ADVENTURE SOCIETY · EST. 1905</small></span>';
  html += "  </a>";
  html += '  <nav class="top-actions" aria-label="Fő navigáció">';
  html += '    <button class="nav-link active" data-view="courses">Kurzusok</button>';
  html += '    <button class="nav-link" data-view="progress">Haladásom</button>';
  html += '    <button class="account-button" id="account-button">' + (currentUser ? "Fiókom" : "Belépés") + "</button>";
  html += "  </nav>";
  html += "</header>";

  html += '<main class="shell">';
  html += '  <section class="hero-panel">';
  html += '    <div class="hero-ornament top-left">❦</div><div class="hero-ornament top-right">❦</div>';
  html += '    <div class="hero-copy">';
  html += '      <div class="eyebrow">A SAJÁT TEMPÓDBAN · MAGYAR SEGÍTSÉGGEL</div>';
  html += "      <h1>Jó napot, " + escapeHtml(state.name) + "! <span>✧</span></h1>";
  html += '      <p>Nyisd ki a nyelvtanulás régi, díszes könyvét. Minden lecke egy újabb valódi beszélgetéshez visz közelebb.</p>';
  html += '      <div class="hero-actions"><span class="ink-stamp">105 KURZUS</span><span class="ink-stamp muted-stamp">315 LECKE</span><span class="ink-stamp muted-stamp">NINCS IDŐLIMIT</span></div>';
  html += "    </div>";
  html += '    <div class="hero-medallion"><span class="medallion-flower">✿</span><strong>' + String(state.xp) + '</strong><small>GYŰJTÖTT PONT</small><i>❦</i></div>';
  html += '    <div class="hero-ornament bottom-left">❦</div><div class="hero-ornament bottom-right">❦</div>';
  html += "  </section>";

  html += '  <section class="welcome-strip">';
  html += '    <div class="welcome-current"><span class="compass-mark">✥</span><div><small>JELENLEGI TANULÁSI ÚTVONAL</small><h2>' + escapeHtml(currentTrack.name) + '</h2><p>' + escapeHtml(currentTrack.description) + "</p></div></div>";
  html += `    <div class="welcome-metrics"><div><strong>${completed}</strong><small>/ ${COURSES.length} KURZUS</small></div><div class="metric-divider"></div><div><strong>${rankName(state.xp)}</strong><small>JELENLEGI RANG</small></div></div>`;
  html += "  </section>";

  html += '  <section class="course-tools">';
  html += '    <div><div class="eyebrow">A TANULÁSI ÚTVONAL</div><h2>Kurzusok és beszélgetések</h2><p>105 gyakorlati helyzet, fokozatosan nehezedő angollal.</p></div>';
  html += '    <label class="search-box"><span>⌕</span><input id="course-search" type="search" placeholder="Kurzus keresése…" autocomplete="off" aria-label="Kurzus keresése"></label>';
  html += "  </section>";

  html += '  <div class="track-list" id="track-list">';
  TRACKS.forEach((track, index) => {
    const trackNumber = index + 1;
    const items = trackCourses(trackNumber);
    const trackComplete = trackIsMastered(trackNumber);
    const locked = trackNumber > unlocked;
    const completeCount = items.filter(courseIsComplete).length;
    const totalQuestions = statsForTrack(trackNumber).answered;
    html += '<section class="track-panel' + (locked ? " is-locked" : "") + '" data-track="' + trackNumber + '">';
    html += '  <div class="track-heading">';
    html += '    <div class="track-heading-main"><span class="track-number">' + String(trackNumber).padStart(2, "0") + '</span><div><div class="track-kicker">' + escapeHtml(track.cefr) + '</div><h3>' + escapeHtml(track.name) + '</h3><p>' + escapeHtml(track.description) + "</p></div></div>";
    html += '    <div class="track-summary"><span class="track-status">' + (trackComplete ? "✦ Teljesítve" : locked ? "Zárt fejezet" : "Nyitott fejezet") + '</span><strong>' + completeCount + " / " + items.length + '</strong><small>kurzus teljesítve</small></div>';
    html += "  </div>";
    html += '  <div class="track-progress"><i style="width:' + (items.length ? (completeCount / items.length) * 100 : 0) + '%"></i></div>';
    html += '  <div class="course-grid">';
    items.forEach(course => {
      const lessonCount = completedLessons(course);
      const done = courseIsComplete(course);
      const disabled = locked;
      html += '<button class="course-card' + (done ? " is-complete" : "") + '" data-course="' + course.id + '"' + (disabled ? " disabled" : "") + '>';
      html += '  <span class="course-card-top"><span class="course-number">LECKEKÖNYV ' + String(course.number).padStart(3, "0") + '</span><span class="course-rosette">' + (done ? "✦" : "❧") + "</span></span>";
      html += '  <strong>' + escapeHtml(course.title) + "</strong>";
      html += '  <span class="course-description">' + escapeHtml(course.focus) + "</span>";
      html += '  <span class="course-card-foot"><span>' + (done ? "Teljesítve" : lessonCount + " / 3 lecke") + '</span><em>' + (disabled ? "Zárolva" : done ? "Ismétlés ↻" : "Megnyitás →") + "</em></span>";
      html += "</button>";
    });
    html += "  </div>";
    if (!locked && !trackComplete) {
      html += '  <p class="track-guidance">A következő fejezethez minden kurzust és mindhárom leckét teljesíteni kell, legalább 80%-os eredménnyel, két külön gyakorlási napon.</p>';
    }
    if (locked) {
      html += '  <div class="locked-message"><span>✥</span> Fejezd be az előző fejezet kurzusait, és ez a fejezet is megnyílik.</div>';
    }
    html += "</section>";
  });
  html += "  </div>";

  html += '  <section class="gentle-note"><span>❦</span><p><strong>A tanulás nem verseny.</strong> Minden kurzusban szavakat, teljes mondatokat és többfordulós párbeszédeket gyakorolsz. A mikrofon használata opcionális; gépelni mindig lehet. Bármikor visszatérhetsz a korábbi leckékhez.</p></section>';
  html += "</main>";

  html += '<footer><span>✦ MAGYAR MAGYARÁZAT · BRIT ANGOL HANGZÁS ✦</span><span>AngolKaland · A nyelvtanulás öröme 1905 óta</span></footer>';
  html += '<div class="toast" role="status" aria-live="polite"></div>';
  html += '<dialog id="course-dialog" class="modal parchment-modal"><div id="course-content"></div></dialog>';
  html += '<dialog id="activity-dialog" class="modal activity-modal"><div id="activity-content"></div></dialog>';
  html += '<dialog id="progress-dialog" class="modal parchment-modal"><div id="progress-content"></div></dialog>';
  html += '<dialog id="auth-dialog" class="modal parchment-modal"><div id="auth-content"></div></dialog>';
  html += '<div class="mode-note' + (APPWRITE_CONFIGURED ? " hidden" : "") + '">Vendég mód · A haladás ezen a böngészőn mentődik.</div>';
  root.innerHTML = html;

  $$(".nav-link").forEach(button => button.addEventListener("click", () => {
    if (button.dataset.view === "progress") showProgress();
    else window.scrollTo({ top: 0, behavior: "smooth" });
  }));
  $("#account-button").addEventListener("click", showAuth);
  $$(".course-card:not(:disabled)").forEach(button => button.addEventListener("click", () => showCourse(button.dataset.course)));
  $("#course-search").addEventListener("input", filterCourses);
}

function filterCourses() {
  const query = normaliseAnswer($("#course-search").value);
  $$(".course-card").forEach(card => {
    const course = findCourse(card.dataset.course);
    const text = normaliseAnswer(course.title + " " + course.focus + " " + course.level);
    card.hidden = Boolean(query && !text.includes(query));
  });
  $$(".track-panel").forEach(panel => {
    const anyVisible = $$(".course-card", panel).some(card => !card.hidden);
    panel.hidden = !anyVisible && Boolean(query);
  });
}

function showProgress() {
  const dialog = $("#progress-dialog");
  const content = $("#progress-content");
  let html = '<button class="modal-close" data-close aria-label="Bezárás">×</button>';
  html += '<div class="eyebrow">A TE TANULÁSI NAPLÓD</div><h2>Szép munka, ' + escapeHtml(state.name) + '!</h2>';
  html += '<div class="progress-hero"><strong>' + state.xp + '</strong><small>ÖSSZEGYŰJTÖTT PONT</small><span>' + escapeHtml(rankName(state.xp)) + "</span></div>";
  html += '<p class="modal-intro">' + totalCompletedCourses() + " / " + COURSES.length + " kurzus teljesítve. A következő fejezet csak akkor nyílik meg, ha a szókincs, a kvízek és a beszélgetések is biztosan mennek.</p>";
  TRACKS.forEach((track, index) => {
    const items = trackCourses(index + 1);
    const complete = items.filter(courseIsComplete).length;
    const stats = statsForTrack(index + 1);
    html += `<div class="progress-row"><div><strong>${escapeHtml(track.name)}</strong><small>${complete} / ${items.length} kurzus · ${stats.correct} / ${stats.answered} helyes válasz</small></div><span>${trackIsMastered(index + 1) ? "✦" : "·"}</span></div>`;
  });
  content.innerHTML = html;
  dialog.showModal();
  $("[data-close]", content).addEventListener("click", () => dialog.close());
}

function showCourse(courseId) {
  const course = findCourse(courseId);
  if (!course) return;
  currentCourse = course;
  const dialog = $("#course-dialog");
  const content = $("#course-content");
  const done = courseIsComplete(course);
  let html = '<button class="modal-close" data-close aria-label="Bezárás">×</button>';
  html += '<div class="course-modal-heading"><div class="eyebrow">KURZUS ' + String(course.number).padStart(3, "0") + " · " + escapeHtml(course.level) + '</div>';
  html += "<h2>" + escapeHtml(course.title) + "</h2><p>" + escapeHtml(course.focus) + "</p></div>";
  html += '<div class="course-outcome"><span>✦ A KURZUS CÉLJA</span><p>' + escapeHtml(course.outcome) + "</p></div>";
  html += '<div class="lesson-list">';
  course.lessons.forEach((lesson, index) => {
    const status = progressForLesson(course.id, index);
    html += '<section class="lesson-card"><div class="lesson-top"><span>LECKE ' + (index + 1) + '</span><span>' + (status.quizPassed && status.conversationPassed ? "✦ KÉSZ" : "◈ GYAKORLÁS") + "</span></div>";
    html += "<h3>" + escapeHtml(lesson.title) + '</h3><p>' + escapeHtml(lesson.goal) + '</p><div class="lesson-meta">' + lesson.minutes + " perc körül · " + lesson.vocabulary.length + " kifejezés · 4 párbeszédforduló</div>";
    html += '<button class="lesson-open" data-lesson="' + index + '">Lecke megnyitása →</button></section>';
  });
  html += "</div>";
  html += '<div class="course-footer-note">' + (done ? "Ez a kurzus már teljesítve van. Bármikor visszatérhetsz és ismételhetsz." : "A kurzus akkor teljes, ha mindhárom leckében sikerül a kvíz és a beszélgetési gyakorlat.") + "</div>";
  content.innerHTML = html;
  dialog.showModal();
  $("[data-close]", content).addEventListener("click", () => dialog.close());
  $$("[data-lesson]", content).forEach(button => button.addEventListener("click", () => {
    currentLessonIndex = Number(button.dataset.lesson);
    dialog.close();
    openLesson(course, currentLessonIndex);
  }));
}

function openLesson(course, lessonIndex) {
  currentCourse = course;  currentLessonIndex = lessonIndex;
  const lesson = course.lessons[lessonIndex];
  const progress = progressForLesson(course.id, lessonIndex);
  const dialog = $("#activity-dialog");
  const content = $("#activity-content");
  let html = '<div class="activity-top"><div><div class="eyebrow">' + escapeHtml(course.title) + " · " + escapeHtml(course.level) + '</div><h2>' + escapeHtml(lesson.title) + "</h2></div>";
  html += '<button class="modal-close" id="activity-close" aria-label="Bezárás">×</button></div>';
  html += '<p class="modal-intro">' + escapeHtml(lesson.goal) + "</p>";
  html += '<div class="teacher-note"><span>❦</span>' + escapeHtml(lesson.teacherNote) + "</div>";
  html += '<div class="vocabulary-list">';
  lesson.vocabulary.forEach((word, index) => {
    html += '<article class="vocabulary-card"><div class="vocabulary-index">' + String(index + 1).padStart(2, "0") + '</div><div class="vocabulary-body"><strong>' + escapeHtml(word.english) + '</strong><span>' + escapeHtml(word.hungarian) + '</span><small>' + escapeHtml(word.usageNote) + '</small></div><button class="sound-button" data-speak="' + escapeHtml(word.english) + '" aria-label="Kiejtés meghallgatása">♫</button></article>';
  });
  html += "</div>";
  html += '<div class="lesson-actions">';
  html += '<button class="primary-action" id="start-quiz">✧ Kvíz gyakorlása ' + (progress.quizPassed ? "↻" : "") + "</button>";
  html += '<button class="secondary-action" id="start-conversation">☏ Beszélgetés gyakorlása ' + (progress.conversationPassed ? "↻" : "") + "</button>";
  html += "</div>";
  html += '<div class="completion-checks"><span>' + (progress.quizPassed ? "✦ Kvíz teljesítve" : "○ Kvíz még hátra van") + '</span><span>' + (progress.conversationPassed ? "✦ Beszélgetés teljesítve" : "○ Beszélgetés még hátra van") + "</span></div>";
  content.innerHTML = html;
  dialog.showModal();
  $("#activity-close").addEventListener("click", () => dialog.close());
  $$("[data-speak]", content).forEach(button => button.addEventListener("click", () => speakEnglish(button.dataset.speak)));
  $("#start-quiz").addEventListener("click", startQuiz);
  $("#start-conversation").addEventListener("click", startConversation);
}

function startQuiz() {
  const lesson = currentCourse.lessons[currentLessonIndex];
  quizSession = { course: currentCourse, lesson, round: 0, score: 0, answered: false };
  sentenceState = null;
  renderQuizRound();
}

function renderQuizRound() {
  const session = quizSession;
  const question = session.lesson.questions[session.round];
  const mode = ["choice", "listen", "input", "order"][session.round];
  const dialog = $("#activity-dialog");
  const content = $("#activity-content");
  let html = '<div class="activity-top"><div><div class="eyebrow">GYAKORLÓ KALAND · ' + (session.round + 1) + " / 4</div><h2>" + ["Találd meg a megfelelő mondatot","Hallgasd meg és értsd meg","Írd le angolul","Rakd össze a mondatot"][session.round] + "</h2></div>";
  html += '<button class="modal-close" id="quit-quiz" aria-label="Bezárás">×</button></div>';
  html += '<div class="round-progress"><i style="width:' + (session.round / 4 * 100) + '%"></i></div>';
  html += '<div class="quiz-card"><div class="quiz-flourish">✧</div>';
  html += '<p class="quiz-prompt">' + escapeHtml(question.hu) + "</p>";
  html += '<p class="quiz-help">' + (mode === "choice" ? "Melyik angol mondat fejezi ki ezt?" : mode === "listen" ? "Hallgasd meg az angol mondatot, majd válaszd ki a jelentését." : mode === "input" ? "Írd le angolul a teljes kifejezést." : "Válaszd ki a szavakat a megfelelő sorrendben.") + "</p>";
  if (mode === "choice") {
    html += '<div class="answer-grid">';
    question.englishOptions.forEach((option, index) => {
      html += '<button class="answer-option" data-answer="' + index + '">' + escapeHtml(option) + "</button>";
    });
    html += "</div>";
  } else if (mode === "listen") {
    html += '<button class="listen-button" id="play-question">♫ Hallgasd meg az angol mondatot</button>';
    html += '<div class="answer-grid">';
    question.options.forEach((option, index) => {
      html += '<button class="answer-option" data-answer="' + index + '">' + escapeHtml(option) + "</button>";
    });
    html += "</div>";
  } else if (mode === "input") {
    html += '<form id="answer-form" class="answer-form"><input name="answer" type="text" autocomplete="off" placeholder="Írd be az angol mondatot…" required><button class="primary-action" type="submit">Ellenőrzés</button></form>';
  } else {
    const words = question.sentence.split(/\s+/);
    const shuffled = words.map((word, index) => ({ word, sort: Math.random(), original: index })).sort((a, b) => a.sort - b.sort).map(item => item.word);
    sentenceState = createSentenceState(shuffled);
    html += '<p class="small-note">Érintsd meg a szavakat a válasz összeállításához. Meggondolhatod magad!</p>';
    html += '<div id="sentence-board" class="sentence-board" aria-live="polite"></div>';
    html += '<div id="sentence-pool" class="sentence-pool"></div>';
    html += '<div class="sentence-controls"><button class="secondary-action" id="sentence-undo" type="button">↶ Visszavonás</button><button class="secondary-action" id="sentence-clear" type="button">✕ Minden törlése</button><button class="primary-action" id="sentence-check" type="button" disabled>Ellenőrzés</button></div>';
  }
  html += '<div id="quiz-feedback" aria-live="polite"></div></div>';
  content.innerHTML = html;
  $("#quit-quiz").addEventListener("click", () => {
    dialog.close();
    openLesson(session.course, currentLessonIndex);
  });
  $$("[data-answer]", content).forEach(button => button.addEventListener("click", () => {
    const selected = Number(button.dataset.answer);
    const correct = mode === "choice"
      ? normaliseAnswer(question.englishOptions[selected]) === normaliseAnswer(question.en)
      : normaliseAnswer(question.options[selected]) === normaliseAnswer(question.hu);
    checkQuizAnswer(correct, question);
  }));
  $("#play-question")?.addEventListener("click", () => speakEnglish(question.en));
  $("#answer-form")?.addEventListener("submit", event => {
    event.preventDefault();
    const answer = new FormData(event.currentTarget).get("answer");
    checkQuizAnswer(normaliseAnswer(answer) === normaliseAnswer(question.en), question);
  });
  if (mode === "order") {
    renderSentenceControls(question);
  }
}

function renderSentenceControls(question) {
  const board = $("#sentence-board");
  const pool = $("#sentence-pool");
  if (!board || !pool || !sentenceState) return;
  board.innerHTML = "";
  if (!sentenceState.selected.length) {
    board.innerHTML = '<span class="board-placeholder">A mondat szavai itt jelennek meg…</span>';
  } else {
    sentenceState.selected.forEach(token => {
      const tile = document.createElement("span");
      tile.className = "selected-word";
      tile.textContent = token.text;
      board.appendChild(tile);
    });
  }
  pool.innerHTML = "";
  const selectedIds = new Set(sentenceState.selected.map(token => token.id));
  sentenceState.words.filter(token => !selectedIds.has(token.id)).forEach(token => {
    const button = document.createElement("button");
    button.className = "word-tile";
    button.type = "button";
    button.textContent = token.text;
    button.addEventListener("click", () => {
      sentenceState = addSentenceToken(sentenceState, token.id);
      renderSentenceControls(question);
    });
    pool.appendChild(button);
  });
  $("#sentence-undo").disabled = sentenceState.selected.length === 0;
  $("#sentence-clear").disabled = sentenceState.selected.length === 0;
  $("#sentence-check").disabled = sentenceState.selected.length === 0;
  $("#sentence-undo").onclick = () => {
    sentenceState = undoSentenceToken(sentenceState);
    renderSentenceControls(question);
  };
  $("#sentence-clear").onclick = () => {
    sentenceState = clearSentenceTokens(sentenceState);
    renderSentenceControls(question);
  };
  $("#sentence-check").onclick = () => checkQuizAnswer(isSentenceCorrect(sentenceState, question.sentence), question);
}

function checkQuizAnswer(correct, question) {
  if (!quizSession || quizSession.answered) return;
  quizSession.answered = true;
  if (correct) quizSession.score += 1;
  const feedback = $("#quiz-feedback");
  feedback.innerHTML = '<div class="answer-feedback ' + (correct ? "correct" : "incorrect") + '"><strong>' + (correct ? "Nagyszerű! ✦" : "Semmi baj. Gyakorlással könnyebb lesz.") + '</strong><p>' + escapeHtml(question.en) + '</p><small>' + escapeHtml(question.hu) + '</small><button class="primary-action wide" id="next-question">' + (quizSession.round === 3 ? "Eredmény megtekintése" : "Következő kérdés") + "</button></div>";
  $$(".answer-option").forEach(button => button.disabled = true);
  $("#next-question").addEventListener("click", () => {
    quizSession.round += 1;
    quizSession.answered = false;
    sentenceState = null;
    if (quizSession.round < 4) renderQuizRound();
    else finishQuiz();
  });
}

async function finishQuiz() {
  const session = quizSession;
  const course = session.course;
  const lesson = session.lesson;
  const score = session.score;
  const day = today();
  const old = statsForTrack(course.track);
  const nextStats = {
    ...old,
    attempts: old.attempts + 1,
    answered: old.answered + 4,
    correct: old.correct + score,
    days: Array.from(new Set([...(old.days || []), day]))
  };
  state.stages[course.track] = nextStats;
  const cp = state.courseProgress[course.id] || { lessons: {} };
  const lp = cp.lessons[currentLessonIndex] || { quizPassed: false, conversationPassed: false, bestScore: 0 };
  cp.lessons[currentLessonIndex] = {
    ...lp,
    quizPassed: lp.quizPassed || score >= 3,
    bestScore: Math.max(lp.bestScore || 0, score),
    quizAttempts: (lp.quizAttempts || 0) + 1
  };
  state.courseProgress[course.id] = cp;
  state.xp += score * 5;
  state.lastDay = day;
  state.completed[course.id] = courseIsComplete(course);
  saveState();
  try {
    await cloudSave();
  } catch (error) {
    console.warn("Quiz cloud sync failed:", error);
    if (currentUser) toast("A kvíz helyben elmentve, de a felhőszinkron most nem sikerült.");
  }
  const passed = score >= 3;
  const content = $("#activity-content");
  let html = '<div class="result-view"><div class="result-crest">' + (score >= 3 ? "✿" : "❧") + '</div><div class="eyebrow">A KÍSÉRLET EREDMÉNYE</div><h2>' + (score === 4 ? "Kitűnő munka!" : score >= 3 ? "Szép teljesítmény!" : "Gyakorlás közben tanulunk.") + "</h2>";
  html += '<div class="score-ring"><strong>' + score + '/4</strong><small>HELYES VÁLASZ</small></div>';
  html += '<p>' + (passed ? "A kvíz sikeres. Most gyakorold a valódi párbeszédet is." : "Legalább három helyes válasz kell a lecke kvízének teljesítéséhez. Nyugodtan próbáld újra.") + "</p>";
  html += '<div class="result-award">✦ +' + (score * 5) + " pont</div>";
  html += '<button class="primary-action wide" id="try-conversation">Beszélgetés gyakorlása →</button>';
  html += '<button class="secondary-action wide" id="retry-quiz">Kvíz újrapróbálása ↻</button>';
  html += '<button class="text-action" id="back-to-lesson">Vissza a leckéhez</button></div>';
  content.innerHTML = html;
  $("#try-conversation").addEventListener("click", startConversation);
  $("#retry-quiz").addEventListener("click", startQuiz);
  $("#back-to-lesson").addEventListener("click", () => openLesson(course, currentLessonIndex));
}

function startConversation() {
  const lesson = currentCourse.lessons[currentLessonIndex];
  conversationSession = {
    course: currentCourse,
    lesson,
    turn: 0,
    correct: 0,
    waitingForNext: false,
    lastAnswer: ""
  };
  renderConversation();
}

function renderConversation() {
  const session = conversationSession;
  const turn = session.lesson.conversation[session.turn];
  const content = $("#activity-content");
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let html = '<div class="activity-top"><div><div class="eyebrow">BESZÉLGETÉSI MŰHELY · ' + (session.turn + 1) + ' / 4</div><h2>Most te következel</h2></div>';
  html += '<button class="modal-close" id="quit-conversation" aria-label="Bezárás">×</button></div>';
  html += '<div class="round-progress"><i style="width:' + (session.turn / 4 * 100) + '%"></i></div>';
  html += '<div class="dialogue-stage">';
  html += '<div class="partner-card"><div class="partner-avatar">♙</div><div><small>PARTNER · ENGLISH</small><p>' + escapeHtml(turn.partnerPrompt) + '</p><span>' + escapeHtml(turn.partnerPromptHungarian) + '</span></div><button class="sound-button" id="read-partner" aria-label="Kérdés felolvasása">♫</button></div>';
  html += '<div class="learner-instruction"><span>✦</span><p>' + escapeHtml(turn.learnerGoal) + '</p><small>' + escapeHtml(turn.learnerGoalHungarian) + "</small></div>";
  if (session.waitingForNext) {
    html += '<div class="partner-reply"><small>PARTNER VÁLASZA</small><p>' + escapeHtml(turn.partnerReply) + '</p><span>' + escapeHtml(turn.partnerReplyHungarian) + '</span><button class="sound-button" id="read-reply">♫ Hallgasd meg</button></div>';
    html += '<button class="primary-action wide" id="next-turn">' + (session.turn === 3 ? "Beszélgetés lezárása" : "Következő forduló →") + "</button>";
  } else {
    html += '<label class="reply-label" for="conversation-answer">A TE VÁLASZOD ANGOUL</label>';
    html += '<textarea id="conversation-answer" rows="3" placeholder="Írd le angolul, amit mondanál…" autocomplete="off"></textarea>';
    html += '<div class="conversation-tools">';
    html += '<button class="secondary-action" id="show-hint">Segítség kérek</button>';
    html += (SpeechRecognition ? '<button class="secondary-action" id="use-microphone">🎙 Mikrofon</button>' : '<span class="speech-unavailable">A beszédfelismerés ezen a böngészőn nem érhető el. Gépelni továbbra is lehet.</span>');
    html += "</div>";
    html += '<div id="conversation-feedback" aria-live="polite"></div>';
    html += '<button class="primary-action wide" id="send-reply">Válasz elküldése →</button>';
  }
  html += "</div>";
  content.innerHTML = html;
  $("#quit-conversation").addEventListener("click", () => openLesson(session.course, currentLessonIndex));
  $("#read-partner").addEventListener("click", () => speakEnglish(turn.partnerPrompt));
  $("#read-reply")?.addEventListener("click", () => speakEnglish(turn.partnerReply));
  $("#show-hint")?.addEventListener("click", () => {
    const node = $("#conversation-feedback");
    node.innerHTML = '<div class="hint-card">Például ezt mondhatod: <strong>' + escapeHtml(turn.hint) + "</strong></div>";
    speakEnglish(turn.target);
  });
  $("#use-microphone")?.addEventListener("click", startSpeechInput);
  $("#send-reply")?.addEventListener("click", submitConversationReply);
  $("#conversation-answer")?.addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submitConversationReply();
    }
  });
  $("#next-turn")?.addEventListener("click", () => {
    if (session.turn === 3) finishConversation();
    else {
      session.turn += 1;
      session.waitingForNext = false;
      renderConversation();
    }
  });
}

function startSpeechInput() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    toast("A mikrofonos beszédfelismerés nem támogatott ezen a böngészőn.");
    return;
  }
  try {
    if (speechRecognition) speechRecognition.abort();
    speechRecognition = new SpeechRecognition();
    speechRecognition.lang = "en-GB";
    speechRecognition.interimResults = false;
    speechRecognition.maxAlternatives = 3;
    speechRecognition.onresult = event => {
      const transcript = event.results[0][0].transcript;
      const input = $("#conversation-answer");
      if (input) {
        input.value = transcript;
        input.focus();
        toast("Felismert szöveg: ellenőrizd, majd küldd el.");
      }
    };
    speechRecognition.onerror = event => {
      toast(event.error === "not-allowed" ? "Engedélyezd a mikrofon használatát, vagy gépelj." : "Nem sikerült felismerni a beszédet. Próbáld újra, vagy gépelj.");
    };
    speechRecognition.start();
    toast("Most beszélj angolul. Hallgatlak…");
  } catch (error) {
    console.warn("Speech recognition could not start:", error);
    toast("A mikrofon nem indult el. Gépelhetsz is.");
  }
}

function submitConversationReply() {
  if (!conversationSession || conversationSession.waitingForNext) return;  const turn = conversationSession.lesson.conversation[conversationSession.turn];
  const input = $("#conversation-answer");
  const answer = input?.value || "";
  const feedback = $("#conversation-feedback");
  if (!normaliseAnswer(answer)) {
    feedback.innerHTML = '<div class="hint-card">Írj be egy angol mondatot, vagy használd a mikrofont.</div>';
    input?.focus();
    return;
  }
  const success = acceptsResponse(answer, turn.accepted);
  if (!success) {
    feedback.innerHTML = '<div class="retry-card"><strong>Még nem egészen ezt kerestük.</strong><p>Olvasd el a partner kérdését, és próbáld újra a saját válaszoddal.</p><small>Segítség: ' + escapeHtml(turn.hint) + "</small></div>";
    input.focus();
    input.select();
    return;
  }
  conversationSession.correct += 1;
  conversationSession.lastAnswer = answer;
  conversationSession.waitingForNext = true;
  renderConversation();
}

async function finishConversation() {
  const session = conversationSession;
  const course = session.course;
  const day = today();
  const passed = session.correct >= 3;
  const cp = state.courseProgress[course.id] || { lessons: {} };
  const lp = cp.lessons[currentLessonIndex] || { quizPassed: false, conversationPassed: false, bestScore: 0 };
  cp.lessons[currentLessonIndex] = {
    ...lp,
    conversationPassed: lp.conversationPassed || passed,
    conversationAttempts: (lp.conversationAttempts || 0) + 1
  };
  state.courseProgress[course.id] = cp;
  state.completed[course.id] = courseIsComplete(course);
  const trackStats = statsForTrack(course.track);
  state.stages[course.track] = {
    ...trackStats,
    days: Array.from(new Set([...(trackStats.days || []), day]))
  };
  if (passed) state.xp += 20;
  state.lastDay = day;
  saveState();
  try {
    await cloudSave();
  } catch (error) {
    console.warn("Conversation cloud sync failed:", error);
    if (currentUser) toast("A beszélgetés helyben elmentve, de a felhőszinkron most nem sikerült.");
  }
  const content = $("#activity-content");
  const finished = courseIsComplete(course);
  let html = '<div class="result-view"><div class="result-crest">' + (passed ? "❦" : "✧") + '</div><div class="eyebrow">BESZÉLGETÉS VÉGE</div>';
  html += "<h2>" + (passed ? "Szép beszélgetés!" : "Próbáljuk meg még egyszer!") + "</h2>";
  html += '<div class="score-ring"><strong>' + session.correct + '/4</strong><small>JÓ VÁLASZ</small></div>';
  html += "<p>" + (passed ? "Sikeresen végigvitted a párbeszédet. Használtál kifejezéseket, reagáltál és udvariasan lezártad a beszélgetést." : "Három sikeres válasz szükséges a lecke beszélgetési részének teljesítéséhez. A példamondatok segítségével újra próbálkozhatsz.") + "</p>";
  html += passed ? '<div class="result-award">✦ +20 pont</div>' : "";
  html += '<p class="completion-message">' + (finished ? "✦ A teljes kurzust befejezted!" : "A kurzus akkor lesz kész, ha mindhárom lecke kvíze és beszélgetése sikerült.") + "</p>";
  html += '<button class="primary-action wide" id="back-to-course">Vissza a kurzushoz →</button>';
  html += '<button class="secondary-action wide" id="retry-conversation">Beszélgetés újra ↻</button></div>';
  content.innerHTML = html;
  $("#back-to-course").addEventListener("click", () => {
    $("#activity-dialog").close();
    render();
    showCourse(course.id);
  });
  $("#retry-conversation").addEventListener("click", startConversation);
}

function appwriteAuthError(error) {
  const code = error?.type || error?.code || "";
  const rawMessage = String(error?.message || "");
  const messages = {
    user_already_exists: "Ehhez az e-mail-címhez már tartozik fiók. Válts a Belépés fülre.",
    user_invalid_credentials: "Az e-mail-cím vagy a jelszó nem megfelelő.",
    user_not_found: "Nem található ilyen fiók. Előbb válaszd a Regisztráció lehetőséget.",
    user_invalid_email: "Ez az e-mail-cím nem tűnik érvényesnek.",
    user_password_too_short: "Válassz legalább 8 karakteres jelszót.",
    user_invalid_token: "A kód helytelen vagy lejárt. Kérj egy új kódot.",
    general_rate_limit_exceeded: "Túl sok próbálkozás történt. Próbáld meg később.",
    general_argument_invalid: "Ellenőrizd a megadott adatokat, majd próbáld újra.",
    project_not_found: "Az Appwrite projekt nem található. Ellenőrizni kell a projektazonosítót és a régiót."
  };
  if (/failed to fetch|networkerror|load failed|cors/i.test(rawMessage)) {
    return "Nem érhető el az Appwrite szolgáltatás. Ellenőrizd, hogy az Appwrite Apps között engedélyezve van-e pontosan az angolkaland.vercel.app cím, és hogy a projekt Sydney régióban van-e.";
  }
  return messages[code] || (rawMessage ? `${rawMessage}${code ? ` (${code})` : ""}` : "Nem sikerült a művelet. Próbáld újra.");
}

function ensureAppwrite() {
  if (appwriteAccount && appwriteSdk) return appwriteSdk;
  if (!APPWRITE_CONFIGURED) throw new Error("Az Appwrite projekt még nincs konfigurálva.");
  const client = new Client()
    .setEndpoint(APPWRITE_ENDPOINT)
    .setProject(APPWRITE_PROJECT_ID);
  appwriteAccount = new Account(client);
  appwriteSdk = { ID };
  return appwriteSdk;
}

function showAuth() {
  const dialog = $("#auth-dialog");
  const content = $("#auth-content");
  const ready = APPWRITE_CONFIGURED;
  let html = '<button class="modal-close" id="auth-close" aria-label="Bezárás">×</button>';
  html += '<div class="eyebrow">ANGOLKALAND-FIÓK</div>';
  if (!ready) {
    html += "<h2>A fiók szolgáltatás beállítása</h2><p class=\"modal-intro\">Az AngolKaland Appwrite Cloud Free-t használ. A projektazonosító még nincs megadva a <code>src/config.js</code> fájlban. A beállítás lépései itt találhatók: <a href=\"https://github.com/yeoldmutantcarp/angolkaland/blob/main/APPWRITE_SETUP.md\" target=\"_blank\" rel=\"noopener\">Appwrite setup guide</a>. Addig a leckék vendég módban használhatók, és a haladás ezen a böngészőn mentődik.</p>";
    html += '<div class="account-preview"><span>♙</span><div><strong>' + escapeHtml(state.name) + '</strong><small>Helyi tanulói profil</small></div></div>';
    html += '<p class="small-note">A fiókok és a több eszköz közötti szinkronizálás az Appwrite projekt csatlakoztatása után lesz aktív.</p>';
  } else if (currentUser) {
    html += "<h2>Üdv újra!</h2><p>" + escapeHtml(currentUser.email || "Bejelentkezve") + '</p><p class="small-note">A tanulási haladás ehhez a fiókhoz szinkronizálódik.</p><button class="primary-action wide" id="signout">Kijelentkezés</button>';
  } else {
    html += "<h2>" + (recoveryMode ? "Jelszó visszaállítása" : authMode === "signup" ? "Új tanulói fiók" : "Belépés") + "</h2>";
    if (!recoveryMode) {
      html += '<div class="switcher"><button id="signup-tab" class="' + (authMode === "signup" ? "selected" : "") + '">Regisztráció</button><button id="signin-tab" class="' + (authMode === "signin" ? "selected" : "") + '">Belépés</button></div>';
    }
    html += '<form id="auth-form">';
    if (recoveryMode) {
      html += '<label>E-mailben kapott 6 számjegyű kód<input name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="one-time-code" required></label>';
      html += '<label>Új jelszó<input name="password" type="password" minlength="8" autocomplete="new-password" required></label>';
    } else {
      html += '<label>E-mail cím<input name="email" type="email" autocomplete="email" required></label>';
      html += '<label>Jelszó<input name="password" type="password" minlength="8" autocomplete="' + (authMode === "signup" ? "new-password" : "current-password") + '" required></label>';
      if (authMode === "signup") {
        html += '<label>Megjelenő név<input name="name" maxlength="32" value="' + escapeHtml(state.name) + '" autocomplete="nickname" required></label>';
      }
    }
    html += '<button class="primary-action wide" type="submit">' + (recoveryMode ? "Jelszó mentése" : authMode === "signup" ? "Fiók létrehozása" : "Belépés") + '</button>';
    if (authMode === "signin" && !recoveryMode) html += '<button class="text-action" type="button" id="password-reset">Elfelejtett jelszó?</button>';
    if (recoveryMode) html += '<button class="text-action" type="button" id="cancel-recovery">Vissza a belépéshez</button>';
    html += '<p id="auth-message" class="small-note" role="status" aria-live="polite"></p></form>';
  }
  content.innerHTML = html;
  dialog.showModal();

  $("#auth-close").addEventListener("click", () => dialog.close());
  $("#signup-tab")?.addEventListener("click", () => { authMode = "signup"; recoveryMode = false; dialog.close(); showAuth(); });
  $("#signin-tab")?.addEventListener("click", () => { authMode = "signin"; recoveryMode = false; dialog.close(); showAuth(); });
  $("#cancel-recovery")?.addEventListener("click", () => { recoveryMode = false; dialog.close(); showAuth(); });

  $("#signout")?.addEventListener("click", async () => {
    try {
      await appwriteAccount.deleteSession({ sessionId: "current" });
      currentUser = null;
      activeStorageKey = "angolkaland-progress";
      state = loadState(activeStorageKey);
      dialog.close();
      render();
    } catch (error) {
      toast(appwriteAuthError(error));
    }
  });

  $("#password-reset")?.addEventListener("click", async () => {
    const email = $("#auth-form input[name=email]")?.value.trim();
    const message = $("#auth-message");
    if (!email) {
      message.textContent = "Előbb írd be az e-mail-címedet.";
      return;
    }
    try {
      const api = await ensureAppwrite();
      const token = await appwriteAccount.createRecoveryOTP({ email });
      recoveryTokenId = token.$id;
      recoveryMode = true;
      dialog.close();
      showAuth();
      $("#auth-message").textContent = "Ha létezik fiók ezzel az e-mail-címmel, elküldtük a visszaállító kódot.";
    } catch (error) {
      message.textContent = appwriteAuthError(error);
    }
  });

  $("#auth-form")?.addEventListener("submit", async event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const message = $("#auth-message");
    const submit = $('button[type="submit"]', event.currentTarget);
    message.textContent = "Kapcsolódás…";
    submit.disabled = true;
    try {
      const api = await ensureAppwrite();
      if (recoveryMode) {
        const code = String(form.get("code") || "").trim();
        const password = String(form.get("password") || "");
        await appwriteAccount.updateRecoveryOTP({
          tokenId: recoveryTokenId,
          secret: code,
          password
        });
        recoveryMode = false;
        recoveryTokenId = "";
        authMode = "signin";
        dialog.close();
        showAuth();
        $("#auth-message").textContent = "A jelszavad frissült. Most már bejelentkezhetsz.";
        return;
      }

      const email = String(form.get("email") || "").trim().toLowerCase();
      const password = String(form.get("password") || "");
      const name = String(form.get("name") || state.name || "Kalandor").trim().slice(0, 32);
      const creatingAccount = authMode === "signup";
      const guestProgress = { ...state };
      if (creatingAccount) {
        await appwriteAccount.create({
          userId: api.ID.unique(),
          email,
          password,
          name
        });
      }
      await appwriteAccount.createEmailPasswordSession({ email, password });
      currentUser = await appwriteAccount.get();
      activeStorageKey = `angolkaland-progress-${currentUser.$id}`;
      state = creatingAccount ? guestProgress : loadState(activeStorageKey);
      state.name = currentUser.name || name || state.name;
      saveState();

      // A successful Appwrite session must not be reported as a failed login
      // just because the optional progress sync is temporarily unavailable.
      dialog.close();
      render();
      try {
        if (creatingAccount) await cloudSave();
        else await cloudLoad();
        saveState();
        render();
      } catch (syncError) {
        console.error("Appwrite progress sync failed after successful sign-in:", syncError);
        toast("Sikeresen bejelentkeztél. A haladás felhőszinkronja most átmenetileg nem sikerült.");
      }
    } catch (error) {
      console.error("Appwrite authentication failed:", error);
      message.textContent = appwriteAuthError(error);
      submit.disabled = false;
    }
  });
}

async function cloudLoad() {
  if (!appwriteAccount || !currentUser) return;
  const prefs = await appwriteAccount.getPrefs();
  if (prefs?.angolkalandVersion) {
    state.name = currentUser.name || prefs.displayName || state.name;
    state.xp = Number(prefs.xp) || 0;
    state.stages = prefs.stages && typeof prefs.stages === "object" ? prefs.stages : {};
    state.completed = prefs.completed && typeof prefs.completed === "object" ? prefs.completed : {};
    state.courseProgress = prefs.courseProgress && typeof prefs.courseProgress === "object" ? prefs.courseProgress : {};
    state.lastDay = prefs.lastDay || "";
    saveState();
  } else {
    await cloudSave();
  }
}

async function cloudSave() {
  if (!appwriteAccount || !currentUser) return;
  const prefs = {
    angolkalandVersion: 1,
    displayName: state.name,
    xp: state.xp,
    stages: state.stages,
    completed: state.completed,
    courseProgress: state.courseProgress,
    lastDay: state.lastDay
  };
  const size = new TextEncoder().encode(JSON.stringify(prefs)).length;
  if (size > 60000) throw new Error("A mentett haladás elérte a fiók 64 KB-os tárhelykorlátját.");
  await appwriteAccount.updatePrefs({ prefs });
}

async function initAuth() {
  if (!APPWRITE_CONFIGURED) return;
  try {
    await ensureAppwrite();
    try {
      currentUser = await appwriteAccount.get();
      activeStorageKey = `angolkaland-progress-${currentUser.$id}`;
      state = loadState(activeStorageKey);
      state.name = currentUser.name || state.name;
      await cloudLoad();
      saveState();
      render();
    } catch (error) {
      currentUser = null;
      activeStorageKey = "angolkaland-progress";
      state = loadState(activeStorageKey);
      if (error?.code !== 401 && error?.type !== "user_unauthorized") {
        console.warn("Appwrite session could not be restored:", error);
      }
      saveState();
      render();
    }
  } catch (error) {
    console.warn("Appwrite account service is not available:", error);
    toast("A fiókszolgáltatás nem érhető el. Vendég módban folytathatod.");
  }
}

render();
initAuth();
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(error => console.warn("Offline cache registration failed:", error));
  });
}