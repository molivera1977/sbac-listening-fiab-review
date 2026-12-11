/* ═══════════════════════════════════════════════════════
   SBAC PRACTICE · LISTENING (LISTEN/INTERPRET) · Grade 4 FIAB · script.js
   Mr. O's own class, on his newest FIAB engine (SBAC Practice: Make and Support Inferences (Informational), copied, 12/6):
   the roster sign-in, his class sheet, 📍 Right Now rows, spot-sync, Ava from kokoro/ with the device voice when a line
   has no recording, the Teacher screen, the guest links, Print the test. What is different here is only what a LISTENING
   test needs:
     THE TALKS ARE HEARD, NEVER READ: each talk has its own screen (its title, "Listen to the presentation. Then answer the
       questions.", the site's own player — play / pause, a bar a child can drag back, "m:ss / m:ss" — its credit line,
       and 📝 My notes). The talk's words are never on a student's screen (talks/<set>-talk-<n>.mp3 says them). The
       questions open once the talk has played to its end (the bar can go back, never ahead of what was heard, until it
       has); a talk already heard stays open on a resume. While a talk's questions are answered, the same player and the
       same notes stay beside them. No speed, no volume, no transcript.
     📝 MY NOTES: per talk, kept in this browser only (NOTES_KEY) — never in the save that spot-sync copies to the sheet,
       never in a row; cleared when the try ends.
     🎯 THE PURPOSE LESSON (the Warm Ups only, drafts/purpose-lesson.md, Mr. O 12/5 "Site teaches them first"): a card
       before the first talk — every line with its 🔊, the seven purpose words as word cards. Not scored.
     Step 1  WARM UP   form W  2 takes (try 1 → take 1, try 2 → take 2, then they alternate); the lesson, then a 💡
                               reminder on every question, open and read by itself; unlimited; 70% (12 of 16) opens the Review
     Step 2  REVIEW    form R  2 takes, the same way; no reminders; unlimited; 70% opens Test A
     Step 3  TEST A    form A  one try, then locked       } CLOSED to students until Mr. O's word (TEST_A_OPEN /
     Step 4  TEST B    form B  one try, after Test A     }  TEST_B_OPEN below); Teacher Access and the guest links open them
     A retake of a test needs the Teacher PIN: the SAME form again with a NEW session id; the sheet's form column says
     "Test A — Retake" / "Test B — Retake". Tests are taken at school only (school-clock.js).
   The questions: data/lf_w.js … lf_b.js, lf_skills.js, made from the approved drafts by the site's private build step
   (tools/, never published). 5 talks × their questions, the real FIAB's map: talk 1 → 1–3, 2 → 4–5, 3 → 6–8, 4 → 9–11,
   5 → 12–14.
     type 'mc'    4 choices                                   questions 2, 3, 5, 6, 9, 10, 12
     type 'ebsr'  Part A + Part B on one screen (each part one point); question 8's Part B is the talk's own sentences,
                  kept in the order they are said (never shuffled)                       questions 1, 8
     type 'ms'    pick 2 of 5 (7, 11) or pick 3 of 6 (13): "Chosen: 0 of N"; one point when every pick is right
     type 'grid'  a table, one pick per row (4: the two workers; 14: Supported | Not Supported); one point when every
                  row is right; the Why of every row                  → 2 × 2 + 12 × 1 = 16 points
   FEEDBACK AFTER EVERY QUESTION: ✅ / ❌, the right choice marked, the Why for each pick, read aloud by itself — in every
   part; on the tests too (TEST_FEEDBACK = 'why').
   Each student's own order, the same on any computer: the talks rotate (5 ways) and every question's choices are mixed by
   a fair shuffle worked out from the student's name and the set — never Math.random, never a sort — except Q8's Part B
   (talk order) and the table rows. A pick is kept as the choice's place in the DATA, never the letter on the screen
   (a pick-2/3 = the places of its picks; a table = each row's column).
   Game keys lfw-warmup (Warm Up) / lfr-review (Review) / lfa-test (Test A) / lfb-test (Test B), storage prefix lf2_,
   session ids LF-…
   PIN: 9377 (Teacher override)
═══════════════════════════════════════════════════════ */

/* ── CONFIG ─────────────────────────────────────────── */
// Each part opens on its own. false = students locked out of that part; Teacher Access and the guest links still open
// it. Set true to open.
const SHARE_MODE    = !!window.SHARE_MODE;   // set by share.js — a visitor's link, never a student's
// A refresh opens at the top of the page (Marcos 12/10, a picture of a refreshed cover cut off at the top: "when i refresh,
// why is it starting there … im referring to the spot on the page"; 12/11 "Yes, all 38"). Chrome otherwise puts a
// refreshed page back near where it was scrolled.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
// LOCKED 12/6 (Mr. O: "go live but lock it"): all four parts closed to students; guest links and the Teacher screen still open
const WARM_UP_OPEN  = false;    // Step 1 · Warm Up — the lesson first; the reminders read themselves aloud
const REVIEW_OPEN   = false;    // Step 2 · Review — no reminders
const TEST_A_OPEN   = false;   // Step 3 · Test A — CLOSED until Mr. O's word (one try, a retake needs the PIN; at school only)
const TEST_B_OPEN   = false;   // Step 4 · Test B — CLOSED until Mr. O's word (at school only)
// THE GATES (70% = PASS_PCT of the points; the best try counts):
//   Warm Up, Review   as many times as they like
//   Review   opens after a Warm Up with 70% or better; a student who already passed the Review keeps it open
//   Test A   opens after a Review with 70% or better
//   Test B   opens after Test A is finished (any score)
// The Teacher PIN lets one student past a gate. ANY_ORDER true = no gates at all.
const ANY_ORDER     = false;
const PASS_PCT      = 70;
/* WHAT A TEST SHOWS AFTER EACH ANSWER (the baseline's 'why', Mr. O 11/21). The Warm Up and the Review always show the
   whole feedback. On Test A and Test B:
     'why'   ✅ / ❌, the right answer marked and named, and the Why for the pick, read aloud
     'mark'  ✅ / ❌ and the student's own pick marked, nothing more (no right answer, no Why)
     'none'  "Your answer is saved." — nothing marked, nothing read */
const TEST_FEEDBACK = 'why';
const FORMS = ['W', 'R', 'A', 'B'];   // Warm Up · Review · Test A · Test B
const isWarmUp = form => form === 'W';
const isReview = form => form === 'R';
const isTest   = form => form === 'A' || form === 'B';
// The 💡 reminder is a Warm Up support only: open and read by itself there; none anywhere else
const reminders = form => isWarmUp(form);
// 🎯 The purpose lesson is a Warm Up support only: a card before the first talk
const lessonFor = form => isWarmUp(form);
const feedbackKind = form => (isTest(form) ? TEST_FEEDBACK : 'why');
const FORM_NAMES = { W: 'Warm Up', R: 'Review', A: 'Test A', B: 'Test B' };
const testFlag = form => (form === 'A' ? TEST_A_OPEN : form === 'B' ? TEST_B_OPEN : false);
function formOpen(form) {
  return SHARE_MODE || (isWarmUp(form) ? WARM_UP_OPEN : isReview(form) ? REVIEW_OPEN : testFlag(form) && atSchoolNow());
}
const ANY_OPEN = WARM_UP_OPEN || REVIEW_OPEN || TEST_A_OPEN || TEST_B_OPEN;
/* Sheet / dashboard game key — one per part (never another site's keys) */
function gameKey(form) {
  return { W: 'lfw-warmup', R: 'lfr-review', A: 'lfa-test', B: 'lfb-test' }[form];
}
// The site's name on every printout and the tab (his SBAC title rule, 11/14); the answer key's printed title
const SITE_TITLE = 'SBAC Practice: Listening';
const KEY_TITLE  = 'SBAC Practice: Listening Answer Key';
const STANDARD   = 'SL.4.2, SL.4.3';
// the line under every talk's title (the real test's layout, drafts/TARGETS.md)
const TALK_LINE  = 'Listen to the presentation. Then answer the questions.';
const PANEL_LINE = 'Listen again any time. Press play, or drag the bar back.';
const PRINT_AUDIO_NOTE = 'This talk is audio. Play it from the site, then answer the questions.';
/* The Teacher screen (see promptTeacherReview): the PIN holds in this tab; a Try-it link is ?share=…&teach=<part>.<take> */
const TEACHER_KEY      = 'lf2_teacher';        // sessionStorage: '1' = the Teacher PIN was given in this tab
const TEACHER_PICK_KEY = 'lf2_teacher_pick';   // sessionStorage: the last part and take picked
const TEACH = (() => {
  const m = /^([WRAB])\.(\d+)$/.exec(new URLSearchParams(location.search).get('teach') || '');
  return SHARE_MODE && m ? { form: m[1], version: Number(m[2]) } : null;
})();
function teacherUnlocked() { try { return sessionStorage.getItem(TEACHER_KEY) === '1'; } catch (e) { return false; } }
const INSTRUCT_SECS = 15;
const LESSON_SECS   = 30;     // the purpose lesson's lock — time to read (or hear) the seven word cards
const READ_SECS     = 15;     // the read lock on every question's answers
const NEXT_SECS     = 8;
const STORAGE_KEY   = 'lf2_session_v1';
const SCORES_KEY    = 'lf2_scores_v1';
const NOTES_KEY     = 'lf2_notes_v1';      // 📝 My notes: this browser only, never sent (not STORAGE_KEY: spot-sync copies that)
const LF2_SESSION_ID_KEY = 'lf2_session_id_v1';
const newSessionId = () => 'LF-' + Math.random().toString(36).slice(2, 9).toUpperCase();
let SESSION_ID = (() => {
  let id = localStorage.getItem(LF2_SESSION_ID_KEY);
  if (!id) { id = newSessionId(); localStorage.setItem(LF2_SESSION_ID_KEY, id); }
  return id;
})();

/* THE TAKES: LF_W_V / LF_R_V hold the Warm Up's and the Review's two takes (data/lf_w.js, lf_r.js); a test has one
   (LF_A, LF_B). takesOf(form) = the list; setOf(form, version) = one take ({ talks, items }). */
function takesOf(form) {
  const v = window['LF_' + form + '_V'];
  return Array.isArray(v) && v.length ? v : (window['LF_' + form] ? [window['LF_' + form]] : []);
}
const versionCount = form => takesOf(form).length || 1;
function setOf(form, version) { const t = takesOf(form); return t[version || 0] || t[0] || { talks: [], items: [] }; }
// the drafts' name of each take (the build's): what each student's own order is worked out from, with the name
const SET_KEYS = { W: ['warmup', 'warmup-2'], R: ['review', 'review-2'], A: ['test-a'], B: ['test-b'] };
const setKeyOf = (form, version) => (SET_KEYS[form] || [])[version || 0] || `${form}${(version || 0) + 1}`;

/* A TRY SAVED BEFORE THE QUESTIONS OR TALKS CHANGED STARTS OVER (Marcos 11/18: "Yes, start over"). Each take's fingerprint
   is taken once, as the page loads, and stamped on every save; checkResume drops a save with no stamp or a different
   one -- the same as the teacher's Discard, so the student just picks the part again. */
function formFingerprint(form, version) {
  const d = setOf(form, version);
  const s = JSON.stringify([d.talks, d.items]);
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i += 1) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16);
}
const FORM_SIGS = Object.fromEntries(FORMS.map(f => [f, takesOf(f).map((_, v) => formFingerprint(f, v))]));
const sigOf = (form, version) => (FORM_SIGS[form] || [])[version || 0] || '';
function saveIsCurrent(raw) {
  try {
    const s = typeof raw === 'string' ? JSON.parse(raw) : raw;
    return !!(s && FORMS.includes(s.currentForm) && sigOf(s.currentForm, s.version) && s.dataSig === sigOf(s.currentForm, s.version));
  } catch (e) { return false; }
}

/* EACH STUDENT'S OWN ORDER, THE SAME ON ANY COMPUTER (gate 5b): from the student's name and the set, never from
   Math.random — so a student who signs in on another computer, or picks the part again, sees the same order, and nothing
   new has to be saved. The talks start at a different one per student (5 rotations: 1-2-3-4-5, 2-3-4-5-1 …), each
   talk's questions stay in the real test's order, and every question's choices are mixed by the engine's own
   Fisher–Yates shuffle (fair: every spot equally likely), fed by a seeded generator — EXCEPT question 8's Part B (the
   talk's sentences, in the order they are said, like hot text) and a table's rows (in the real test's order). */
const normName = name => String(name == null ? '' : name).toLowerCase().replace(/\s+/g, ' ').trim();
function hash32(s) {
  let h = 0x811c9dc5;
  for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
  return h >>> 0;
}
/* A seeded generator (xorshift32): the same seed gives the same numbers in [0, 1) on every computer */
function seeded(seed) {
  let x = (seed >>> 0) || 0x9e3779b9;
  return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
}
const orderSeed = (name, form, version, what) => hash32(`${normName(name)}|${setKeyOf(form, version)}|${what}`);
/* One student's questions for one take: the talks rotated, each talk's questions in the real order, every question's
   choices mixed (each part of a two-part question on its own). The same name and take give the same bank on any computer. */
function studentBank(name, form, version) {
  const data = setOf(form, version);
  const nT = data.talks.length;
  const first = nT ? hash32(`${normName(name)}|${setKeyOf(form, version)}`) % nT : 0;
  const mix = (q, part, list) => shuffledCopy(list, seeded(orderSeed(name, form, version, `${q.id}|${part}`)));
  const bank = [];
  for (let k = 0; k < nT; k += 1) {
    const p = (first + k) % nT;
    data.items.filter(q => q.p === p).forEach(q => bank.push(
      q.type === 'ebsr'
        ? { ...q, partA: { ...q.partA, choices: mix(q, 'A', q.partA.choices) },
            partB: { ...q.partB, choices: q.partB.inOrder ? [...q.partB.choices] : mix(q, 'B', q.partB.choices) } }
        : q.type === 'grid'
          ? { ...q, rows: q.rows.map(r => ({ ...r })) }          // a table's rows stay in the real test's order
          : { ...q, choices: mix(q, '', q.choices) }));
  }
  return bank;
}
/* A pick as it is kept: the choice's place in the DATA's list, never the letter on the student's screen; a table row's
   pick = its column's place in the table's columns */
function dataIndexOf(form, version, id, part, text) {
  const q = setOf(form, version).items.find(x => x.id === id);
  if (q && q.type === 'grid') return q.cols.indexOf(text);
  const d = q && (part ? q['part' + part] : q);
  return d ? d.choices.indexOf(text) : -1;
}

/* ── SHEET SUBMISSION ───────────────────────────────── */
const SHEET_URL = 'https://script.google.com/macros/s/AKfycbzv8CWv1yyi8NeH04now9UxVL4IZm5yMqqsEGMcgGdrcAOWVB-aSp5siTvSSJXIUpzFMA/exec';

let tabSwitchCount = 0;

/* One saved miss: "[ID] (Skill) question (picked: answer)". The dashboard reads the
   pick to show which wrong choice each student chose; " | " separates entries, so
   it is swapped out of the pick just in case. */
function missEntry(m) {
  // the pick's words (no italic marks); the same text on every student's sheet row, whatever letter it had on the screen
  const picked = m.yourAnswer == null || m.yourAnswer === '' ? '' :
    ` (picked: ${plainText(m.yourAnswer).replace(/\s*\|\s*/g, ' / ').replace(/\s+/g, ' ').trim()})`;
  return `[${m.id}] (${m.skill || 'Unsorted'}) ${plainCue(m.q)}${picked}`;
}

/* What the sheet's "form" column says: Warm Up · Review · Test A · Test B, and "— Retake" on a test taken again with the
   Teacher PIN */
function sheetFormName() {
  return FORM_NAMES[app.currentForm] + (app.isRetake && isTest(app.currentForm) ? ' — Retake' : '');
}

function submitScorePartial() {
  const pts = bankPoints(app.currentBank);
  const pct = pts ? Math.round((app.score / pts) * 100) : 0;
  fetch(SHEET_URL, {
    method: 'POST', mode: 'no-cors',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action:    'submit',
      game:      gameKey(app.currentForm),
      // the same id as the finished row, so the Apps Script overwrites this progress row instead of leaving a second one
      sessionId: SESSION_ID + '-' + (app.currentForm || 'x') + '-A' + (app.currentAttemptNum || 1),
      name:      app.studentName || 'Unknown',
      form:      sheetFormName(),
      score:     app.score,
      total:     pts,
      percent:   pct,
      status:    `In Progress (Q${app.currentIndex + 1}/${app.currentBank.length})`,
      done:           false,
      elapsed:        app.timerSeconds,
      tabSwitches:    tabSwitchCount,
      wrongQuestions: (app.missedQuestions||[]).map(missEntry).join(' | '),
      missedSkills:   skillTally(app.missedQuestions),
      startedAt:      app.startedAt || '',
      finishedAt:     app.finishedAt || '',
      // where the student is now, for the dashboard's 📍 Right Now: the question of the student's own order; it rides at
      // the end of this row's copy of the log only (never in app.events)
      events:         JSON.stringify([...(app.events || []), { e: 'on', q: app.currentIndex + 1, of: app.currentBank.length }]),
      timestamp:      new Date().toLocaleString('en-US', { timeZone: 'America/New_York' })
    })
  }).catch(() => {});
}

function submitScoreFinal() {
  const pts = bankPoints(app.currentBank);
  const pct = pts ? Math.round((app.score / pts) * 100) : 0;
  fetch(SHEET_URL, {
    method: 'POST', mode: 'no-cors',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action:    'submit',
      game:      gameKey(app.currentForm),
      sessionId: SESSION_ID + '-' + (app.currentForm || 'x') + '-A' + (app.currentAttemptNum || 1),
      name:      app.studentName || 'Unknown',
      form:      sheetFormName(),
      attempt:   app.currentAttemptNum || 1,
      score:     app.score,
      total:     pts,
      percent:   pct,
      status:    'Complete',
      done:           true,
      elapsed:        app.timerSeconds,
      tabSwitches:    tabSwitchCount,
      wrongQuestions: (app.missedQuestions||[]).map(missEntry).join(' | '),
      missedSkills:   skillTally(app.missedQuestions),
      startedAt:      app.startedAt || '',
      finishedAt:     app.finishedAt || '',
      events:         JSON.stringify(app.events || []),
      timestamp:      new Date().toLocaleString('en-US', { timeZone: 'America/New_York' })
    })
  }).catch(() => {});
}

/* ── ROSTER ─────────────────────────────────────────── */
const ROSTER = [
  { name: "Mr. O (Teacher)",           id: "9377" },
  { name: "Avery, Jo'Von",             id: "10053632" },
  { name: "Belasquez Bonilla, Eduin",  id: "10058674" },
  { name: "Castaneda, Kelvin",         id: "10053248" },
  { name: "Chicas-Santos, Allison",    id: "10066737" },
  { name: "Collado, Roniel",           id: "10060249" },
  { name: "Dejesus, Michael",          id: "10049434" },
  { name: "Dock, Fakeem",              id: "10059720" },
  { name: "Douglas, Isaac",            id: "10070979" },
  { name: "Douglas, Iyana",            id: "10070980" },
  { name: "Dumphrey, Christopher",     id: "10060696" },
  { name: "Flores, Kiara",             id: "10052834" },
  { name: "Garcia, Ariana",            id: "10045361" },
  { name: "Johnson, Destiny",          id: "10052926" },
  { name: "Jones, Tahji",              id: "10060315" },
  { name: "Lawrence, Eric",            id: "10057451" },
  { name: "Madero, Jovany",            id: "10076374" },
  { name: "Pettway, Lanaura",          id: "10060616" },
  { name: "Polanco Soriano, Thiara",   id: "10060503" },
  { name: "Rivera, Adrianna",          id: "10045661" },
  { name: "Roberts, Robyn",            id: "10060925" },
  { name: "Rodriguez-Jimenez, Marcos", id: "10048936" },
  { name: "Rojas, Alanie",             id: "10076388" },
  { name: "Sanchez Rodriguez, Johanelyz", id: "10076767" },
  { name: "Vega, Taishmara",           id: "10054043" },
  { name: "Watts, Autumn",             id: "10039032" },
  { name: "Zelaya-Osorto, Nazareth",   id: "10053626" }
];

const GUEST_SLOTS = {
  '937701': 'Guest 1', '937702': 'Guest 2', '937703': 'Guest 3',
  '937704': 'Guest 4', '937705': 'Guest 5', '937706': 'Guest 6',
  '937707': 'Guest 7', '937708': 'Guest 8', '937709': 'Guest 9',
  '937710': 'Guest 10'
};

/* ── BUILD DROPDOWN ─────────────────────────────────── */
(function buildRoster() {
  const sel = document.getElementById('name-select');
  ROSTER.forEach(s => {
    const o = document.createElement('option');
    o.value = s.name; o.textContent = s.name;
    sel.appendChild(o);
  });
  const div = document.createElement('option');
  div.disabled = true; div.textContent = '── Guest Slots ──';
  sel.appendChild(div);
  Object.entries(GUEST_SLOTS).forEach(([code, label]) => {
    const o = document.createElement('option');
    o.value = `GUEST:${code}`; o.textContent = `🙋 ${label}`;
    sel.appendChild(o);
  });
})();

/* ── STATE ──────────────────────────────────────────── */
let loggedInName    = '';
let unlockedForms   = new Set();
let retakeFor       = '';      // the test ('A' or 'B') the Teacher PIN unlocked a retake of; cleared on sign-in and Sign Out
let pinModalCallback = null;
let activeSpeakBtn  = null;
let reviewMode      = false;
let reviewAutoRun   = false;

/* ── TEXT HELPERS ───────────────────────────────────
   Question text as Smarter Balanced writes it: escaped like everything else, then **best** / **most likely** /
   **two** / **three** in the data is shown in bold (and a *word* in italics). The read-aloud takes the words off the
   page, so the voice says "best" the same either way. plainCue() is the same text for the score sheet (no stars). */
function cue(raw) { return italic(esc(raw).replace(/\*\*([^*]+)\*\*/g, '<strong class="cue">$1</strong>')); }
function plainCue(raw) { return String(raw == null ? '' : raw).replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\*([^*\s][^*]*)\*/g, '$1'); }
/* The purpose lesson's own bold words ("a **purpose**", "**Tip:**") — bold as the draft has them, never the cue style */
function bolded(raw) { return esc(raw).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>'); }
const FN_MARKS = { '¹': 1, '²': 2, '³': 3, '⁴': 4 };
function italic(html) { return html.replace(/(^|[^*\w])\*([^*\s](?:[^*]*?[^*\s])?)\*(?![*\w])/g, '$1<em>$2</em>'); }
function rich(raw) {
  return italic(esc(raw))
    .replace(/([^\s<>]+?)((?:<\/em>)?)([¹²³⁴])([^\s<]*)/g, (all, word, close, mark, after) => (close
      ? `<span class="fn-at" data-fn="${FN_MARKS[mark]}">${word}</span>${close}${after}`
      : `<span class="fn-at" data-fn="${FN_MARKS[mark]}">${word}${after}</span>`))
    .replace(/\.( |&nbsp;)\.( |&nbsp;)\./g, '.&nbsp;.&nbsp;.');
}
/* The words alone (a title in a menu, the answer key's heading): no italic marks, no footnote marks */
function plainText(raw) { return String(raw == null ? '' : raw).replace(/\*/g, '').replace(/[¹²³⁴]/g, ''); }
function choiceHTML(raw) { return rich(raw); }
/* A pick said in the feedback ends with a stop, so the voice pauses before its Why ("Veil. Yes! The speaker said…") */
const withStop = t => (/[.!?]["”’]?$/.test(String(t).trim()) ? String(t).trim() : String(t).trim() + '.');

function esc(raw) {
  if (raw == null) return '';
  return String(raw)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/* What the voice should say. Quotation marks and dashes
   make some voices stumble or read punctuation aloud, so
   they become pauses instead; a ". . ." cut is a pause too. */
function spoken(raw) {
  return String(raw == null ? '' : raw)
    .replace(/[“”‘’"*]/g, '')
    .replace(/…/g, ', ')
    .replace(/(\s*\.){3,4}(?=\s|$)/g, ', ')
    .replace(/\s*[—–]\s*/g, ', ')
    // "Part A — Being confident…": a comma keeps the letter a letter (11/16, Whisper twice)
    .replace(/\b(Part [AB]) (?!asks\b|and\b|is\b|answer\b)(?=[A-Za-z])/g, '$1, ')   // not "Part A asks…" / "Part A and Part B" / the Whys' "Part B is your Detail" · "your Part A answer"
    .replace(/ {2,}/g, ', ')
    .replace(/\s*,(\s*,)+/g, ',')   // pauses that meet are one pause
    .replace(/\s+/g, ' ')
    .trim();
}

/* "12 of 16" — a score the way the start screen says it */
function score70(score, total) { return `${score} of ${total}`; }

/* ── LETTER GRADE ───────────────────────────────────── */
function letterGrade(pct) {
  if (pct >= 97) return 'A+';
  if (pct >= 93) return 'A';
  if (pct >= 90) return 'A-';
  if (pct >= 87) return 'B+';
  if (pct >= 83) return 'B';
  if (pct >= 80) return 'B-';
  if (pct >= 77) return 'C+';
  if (pct >= 73) return 'C';
  if (pct >= 70) return 'C-';
  if (pct >= 67) return 'D+';
  if (pct >= 63) return 'D';
  if (pct >= 60) return 'D-';
  return 'F';
}

/* ── HELPERS ────────────────────────────────────────── */
/* Fisher–Yates: every order equally likely. rnd = the numbers to shuffle with (a student's own seeded generator; left
   out, Math.random). Never [].sort(() => Math.random() - 0.5): its lean changes with the browser (11/20, Chrome 157:
   the first of 4 choices landed in spots 1–4 33% / 33% / 22% / 13% of the time). */
function shuffle(arr, rnd = Math.random) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}
// A shuffled copy (the fair-shuffle fix, live Literary site 734e919): the list given is never changed
function shuffledCopy(arr, rnd = Math.random) {
  const out = [...arr];
  shuffle(out, rnd);
  return out;
}

function getFirstName(name) {
  if (!name) return 'Student';
  if (name.includes(' - ')) return name.split(' - ').pop().trim();
  const parts = name.split(',');
  return parts.length > 1 ? parts[1].trim().split(' ')[0] : name.split(' ')[0];
}

let hlTimer = null;
const liveUtterances = new Set();   // speech in progress, held so its events still arrive
function stopActiveSpeech() {
  clearTimeout(hlTimer);
  window.speechSynthesis.cancel();
  document.querySelectorAll('.wrd.hl').forEach(e => e.classList.remove('hl'));
  if (activeSpeakBtn) { activeSpeakBtn.textContent = '🔊'; activeSpeakBtn = null; }
}

/* ── HIGHLIGHT FALLBACK ─────────────────────────────
   Some voices (and some browsers) never fire word-boundary
   events, so the highlight would never move. If no boundary
   arrives shortly after speaking starts, step through the
   words on a timer paced by word length and speech rate. */
function addHighlightFallback(u, spans) {
  let fired = false, i = 0, ended = false;
  const prevB = u.onboundary, prevE = u.onend;
  u.onboundary = e => { if (e.name === 'word' && !fired) { fired = true; clearTimeout(hlTimer); } if (prevB) prevB(e); };
  const finish = e => {
    if (ended) return;
    ended = true;
    clearInterval(watch);
    clearTimeout(hlTimer);
    spans.forEach(s => s.classList.remove('hl'));
    liveUtterances.delete(u);
    if (prevE) prevE(e || {});
  };
  u.onend = finish;
  u.onerror = finish;
  // Chrome can drop an utterance's events if nothing else holds on to it.
  liveUtterances.add(u);
  let started = false, quietTicks = 0;
  const prevS = u.onstart;
  u.onstart = e => { started = true; if (prevS) prevS(e); };
  const watch = setInterval(() => {
    const voice = window.speechSynthesis;
    if (voice.speaking) { started = true; quietTicks = 0; return; }
    quietTicks = started && !voice.pending ? quietTicks + 1 : 0;
    if (quietTicks >= 2) finish();
  }, 400);
  const step = () => {
    if (fired || ended) return;
    spans.forEach(s => s.classList.remove('hl'));
    if (i >= spans.length) return;
    const w = spans[i++];
    w.classList.add('hl');
    const len = (w.textContent || '').replace(/[^A-Za-z0-9]/g, '').length;
    hlTimer = setTimeout(step, Math.max(280, len * 70 + 120) / (u.rate || 1));
  };
  clearTimeout(hlTimer);
  hlTimer = setTimeout(step, 500);
}

/* One shared speak routine for anything that has words in it — a question, a choice, a lesson line, the feedback.
   rawOf (optional): the text to say for these spans when it needs stops the screen does not show (a word card).
   A read-aloud pauses the talk (never two voices at once). */
function speakSpans(btn, el, rate, rawOf) {
  if (activeSpeakBtn === btn) { stopActiveSpeech(); return; }
  stopActiveSpeech();
  if (!el) return;
  Player.pause();
  if (!el.querySelector('.wrd')) el.innerHTML = wrapWords(el.innerHTML);
  const spans = Array.from(el.querySelectorAll('.wrd')).filter(s => /[A-Za-z0-9]/.test(s.textContent));
  if (!spans.length) return;

  activeSpeakBtn = btn;
  btn.textContent = '⏹';

  const u = new SpeechSynthesisUtterance(sayWords(spans, rawOf ? rawOf(spans) : undefined));
  english(u); u.rate = rate || READ_RATE;
  u.onboundary = e => {
    if (e.name !== 'word') return;
    spans.forEach(s => s.classList.remove('hl'));
    lightAt(spans, u.text, e.charIndex);
  };
  u.onend = () => {
    spans.forEach(s => s.classList.remove('hl'));
    if (activeSpeakBtn === btn) { btn.textContent = '🔊'; activeSpeakBtn = null; }
  };
  addHighlightFallback(u, spans);
  window.speechSynthesis.speak(u);
}

/* ── ITEM-TYPE HELPERS ──────────────────────────────
   Points available in a bank. A two-part question is worth one point PER PART (his choice), so Part A and Part B are
   scored and reported separately. A pick-2 / pick-3 and a table are ONE point each, earned only when every pick / every
   row is right (the SBAC rule; the Read Literary IAB's and the Place Value FIAB's). */
function bankPoints(bank) {
  return (bank || []).reduce((t, q) => t + (q.type === 'ebsr' ? 2 : 1), 0);
}

/* Group missed elements by skill, most-missed first.
   Returns [{ skill, count }] — the reteaching list. */
function skillBreakdown(missed) {
  const counts = {};
  (missed || []).forEach(m => {
    const k = m.skill || 'Unsorted';
    counts[k] = (counts[k] || 0) + 1;
  });
  return Object.entries(counts)
    .map(([skill, count]) => ({ skill, count }))
    .sort((a, b) => b.count - a.count || a.skill.localeCompare(b.skill));
}

/* Flat "Purpose x3, Supporting detail x1" for the Google Sheet, so the column is readable even without the dashboard. */
function skillTally(missed) {
  return skillBreakdown(missed).map(s => `${s.skill} x${s.count}`).join(', ');
}

/* Skill tag for a scored element. Two-part questions carry one skill per part: index 0 = Part A, index 1 = Part B. */
function skillFor(q, partIdx) {
  const s = (window.LF_SKILLS || {})[q.id];
  if (Array.isArray(s)) return s[partIdx] || s[0] || 'Unsorted';
  return s || 'Unsorted';
}

/* Every control a student can answer with — used by the read lock and by confirm to freeze the item: the choice
   buttons (one-part, Part A / Part B, pick-2/3) and a table's boxes. */
function answerControls() {
  return document.querySelectorAll('#answers .answer-btn, #answers .grid-cell');
}

function lockControl(el, locked) {
  el.disabled = locked;
  el.classList.toggle('locked-choice', locked);
}

/* ── ATTEMPT TRACKING ───────────────────────────────── */
function getFormAttempts(name) {
  const scores = JSON.parse(localStorage.getItem(SCORES_KEY) || '[]');
  const counts = { W: 0, R: 0, A: 0, B: 0 };
  scores.filter(s => s.name === name && s.done).forEach(s => {
    if (counts[s.form] !== undefined) counts[s.form]++;
  });
  return counts;
}

/* Each test is one try. Once Test A (or B) is finished its button reads "Finished"; a retake needs the Teacher PIN
   every time. The Warm Up and the Review have no limit. */
function testDone(name, form) {
  return isTest(form) && (getFormAttempts(name)[form] || 0) > 0;
}

/* ── THE GATES (see PASS_PCT) ── */
/* This student's best finished try at a part, or null */
function bestScore(name, form) {
  const scores = JSON.parse(localStorage.getItem(SCORES_KEY) || '[]');
  return scores.filter(s => s.name === name && s.form === form && s.done && s.total > 0)
    .reduce((best, s) => (!best || s.score / s.total > best.score / best.total ? s : best), null);
}
function passed(name, form) {
  const best = bestScore(name, form);
  return !!best && best.score / best.total * 100 >= PASS_PCT;
}
/* The points a part is worth (a two-part question = 2) and how many it takes: 70% of 16 = 11.2 → 12, rounded up */
const pointsOf = form => bankPoints(setOf(form, 0).items);
function needFor(form) {
  return Math.ceil(PASS_PCT / 100 * pointsOf(form));
}
/* Why the Review is not open for this student yet ('' = it is open). A student who already passed the Review keeps it. */
function reviewWait(name) {
  if (ANY_ORDER || SHARE_MODE || passed(name, 'R')) return '';
  const a = getFormAttempts(name);
  if (!a.W) return 'Finish the Warm Up first';
  if (!passed(name, 'W')) return `Get ${needFor('W')} of ${pointsOf('W')} on the Warm Up first`;
  return '';
}
/* Why Test A is not open for this student yet ('' = it is open): 70% on the Review (best try counts) */
function testAWait(name) {
  if (ANY_ORDER || SHARE_MODE) return '';
  const a = getFormAttempts(name);
  if (a.R === 0) return 'Finish the Review first';
  if (!passed(name, 'R')) return `Get ${needFor('R')} of ${pointsOf('R')} on the Review first`;
  return '';
}
/* Why Test B is not open for this student yet ('' = it is open): Test A finished, any score */
function testBWait(name) {
  if (ANY_ORDER || SHARE_MODE) return '';
  return getFormAttempts(name).A === 0 ? 'Finish Test A first' : '';
}
function waitFor(form, name) {
  return form === 'R' ? reviewWait(name) : form === 'A' ? testAWait(name) : form === 'B' ? testBWait(name) : '';
}

/* A part that is not open shows a gray "Not open yet" (or "At school only") button. waiting = open but not earned yet:
   looks locked, still tappable so it can say why (the Teacher PIN lets the student past). done = a finished test:
   looks locked, still tappable so the teacher can give a retake. */
function setFormButton(form, label, sub, waiting, done) {
  const btn = document.getElementById('btn-form-' + form);
  if (!btn) return;
  const open = formOpen(form);
  btn.disabled = !open;
  btn.classList.toggle('locked', !open || !!waiting || !!done);
  const bare = label.replace(/^\S+\s/, '');
  btn.innerHTML = !open
    ? `🔒 ${esc(bare)}<span class="form-btn-sub">${schoolOnly(form) ? 'At school only' : 'Not open yet'}</span>`
    : waiting ? `🔒 ${esc(bare)}<span class="form-btn-sub">${esc(waiting)}</span>`
      : done ? `🔒 ${esc(bare)}<span class="form-btn-sub">${esc(done)}</span>`
        : `${esc(label)}<span class="form-btn-sub">${esc(sub)}</span>`;
}

/* The numbers the start screen and the directions say come from the data: <span data-points="W"></span> ·
   <span data-need="R"></span> */
function fillCounts() {
  document.querySelectorAll('[data-points]').forEach(el => { el.textContent = String(pointsOf(el.dataset.points)); });
  document.querySelectorAll('[data-need]').forEach(el => { el.textContent = String(needFor(el.dataset.need)); });
}

function applyFormLocks(name) {
  // Warm Up: no limit. After a try the button shows the best score and what opens the Review.
  const bestW = bestScore(name, 'W');
  setFormButton('W', '🔥 Warm Up',
    !bestW ? '5 talks · 14 questions · 💡 reminders read to you'
    : passed(name, 'W') ? `✅ Best: ${bestW.score} of ${bestW.total} · do it again any time`
    : `🔁 Best: ${bestW.score} of ${bestW.total} · get ${needFor('W')} to open the Review`, '');
  // Review: waits for 70% on the Warm Up; no limit. After a try the button shows the best score and what opens Test A.
  const bestR = bestScore(name, 'R');
  setFormButton('R', '📘 Review',
    !bestR ? '5 talks · 14 questions'
    : passed(name, 'R') ? `✅ Best: ${bestR.score} of ${bestR.total} · review again any time`
    : `🔁 Best: ${bestR.score} of ${bestR.total} · get ${needFor('R')} to open Test A`,
    reviewWait(name));
  // The tests: one try each; a finished one shows its best score and waits for the Teacher PIN (then reads "Retake")
  ['A', 'B'].forEach(form => {
    const done = testDone(name, form);
    const best = bestScore(name, form);   // the tests too (Marcos 12/2)
    const again = done && retakeFor === form;
    setFormButton(form, again ? `🔁 Retake ${FORM_NAMES[form]}` : `📝 ${FORM_NAMES[form]}`,
      again ? 'Unlocked by your teacher · 5 talks · 14 questions · one try' : '5 talks · 14 questions · one try',
      done ? '' : waitFor(form, name),
      !done || again ? ''
      : best ? `✅ Best: ${best.score} of ${best.total} · a retake needs your teacher`
      : '✅ Finished · a retake needs your teacher');
  });
}

/* ── SPEAK DIRECTIONS ───────────────────────────────── */
function speakDir(btn) {
  const p = btn.closest('.dir-section').querySelector('.dir-text');
  speakSpans(btn, p, READ_RATE);
}
/* A line with its own 🔊 (the talk screen's line, the panel's line, each lesson line): the words beside the button */
function speakNear(btn) {
  speakSpans(btn, btn.parentElement.querySelector('.para-text'), READ_RATE);
}
/* A word card of the purpose lesson: "persuade: to get you to think something or do something. Example: …" (the stops
   are said, not shown) */
function speakCard(btn) {
  const card = btn.closest('.lesson-word');
  const part = sel => (card.querySelector(sel) || { textContent: '' }).textContent.replace(/\s+/g, ' ').trim();
  speakSpans(btn, card.querySelector('.lc-read'), READ_RATE, () =>
    `${part('.lc-word')}: ${withStop(part('.lc-mean'))} ${part('.lc-ex')}`);
}

/* ── READ-ALOUD INTRO SPEAKS ITSELF ─────────────────
   Marcos 10/6: the "Read Aloud is Available!" screen announces itself
   the moment it opens — no reading, no button. The click on "Let's Get
   Started!" is the user gesture the browser needs. The icons are said
   as words, and each word lights up as it is read. Leaving the screen
   (app.show) cancels the speech. */
const INTRO_SAY = { '🔊': 'the speaker button', '⏹': 'the stop button', '—': ',' };
const READ_RATE = 0.82;    // every read-aloud a student taps (Marcos 10/26: "I like the 0.82. It's clear and easy to listen to.")
/* THE SAME VOICE AS QPS (Marcos 10/28): every reading asks for English and uses the device's own default English voice,
   picked the way the QPS Literacy Hub picks it. A device that lists no voices yet still gets English. */
let _enVoice = null;
function englishVoice() {
  if (_enVoice) return _enVoice;
  const all = (window.speechSynthesis && speechSynthesis.getVoices && speechSynthesis.getVoices()) || [];
  const isEn = v => /^en([-_]|$)/i.test((v && v.lang) || ''), us = v => /^en[-_]US$/i.test(v.lang || '');
  _enVoice = all.find(v => v.default && isEn(v)) || all.find(v => us(v) && v.localService) || all.find(us) || all.find(isEn) || null;
  return _enVoice;                         // null until the device lists its voices (Chrome lists them late): asked again next time
}
function english(u) {
  u.lang = 'en-US';
  const v = englishVoice();
  if (v) { try { u.voice = v; } catch (e) { /* a voice the browser won't take: en-US still asks for English */ } }
  return u;
}
const INTRO_RATE = 0.82;   // Marcos 10/6: 0.92 ran ahead of the highlight
let introToken = 0, introTimer = null;
let introMsPerChar = null, introMsPerWord = null;   // learned from this device's voice
function speakReadAloudIntro() {
  stopActiveSpeech();
  clearTimeout(introTimer);
  const screen = document.getElementById('readaloud-screen');
  const els = Array.from(screen.querySelectorAll('.ra-read'));
  els.forEach(el => { if (!el.querySelector('.wrd')) el.innerHTML = wrapWords(el.innerHTML); });
  // One piece per SENTENCE (Marcos 10/6: the end of a long sentence lost its
  // highlight). Each piece = the words to say + the on-screen word each one lights.
  const pieces = [];
  els.forEach(el => {
    let words = [], wordSpan = [];
    const flush = () => { if (words.length) pieces.push({ words, wordSpan }); words = []; wordSpan = []; };
    el.querySelectorAll('.wrd').forEach(sp => {
      const t = sp.textContent.replace(/️/g, '').trim();
      const key = t.replace(/[.!?,]+$/, ''), punct = t.slice(key.length);   // "🔊." → icon + "."
      let say = INTRO_SAY[key] != null ? INTRO_SAY[key] + punct : (/[A-Za-z0-9]/.test(t) ? t : '');
      if (!say) return;
      if (say === ',') { if (words.length) words[words.length - 1] += ','; return; }
      if (/^the /.test(say) && /^(every|each)$/i.test(words[words.length - 1] || '')) say = say.slice(4);
      // past-tense "read" ("is read aloud") must sound like "red", not "reed" (Marcos 10/6)
      if (/^read[.!?,]?$/i.test(say) && /^(is|was|are|were|be|been|being)$/i.test(words[words.length - 1] || '')) say = say.replace(/^read/i, 'red');
      say.split(' ').forEach(w => { words.push(w); wordSpan.push(sp); });
      if (/[.!?]$/.test(say)) flush();
    });
    if (words.length && !/[.!?,]$/.test(words[words.length - 1])) words[words.length - 1] += '.';
    flush();
  });
  const factor = (typeof READ_SPEEDS !== 'undefined' && typeof readSpeed !== 'undefined' && READ_SPEEDS[readSpeed]) ? READ_SPEEDS[readSpeed].factor : 1;
  const rate = INTRO_RATE * factor;
  const token = ++introToken;
  const live = () => token === introToken && !screen.classList.contains('hidden');
  const sayPiece = k => {
    if (!live() || k >= pieces.length) return;
    const p = pieces[k];
    const text = p.words.join(' ');
    const starts = []; let pos = 0;
    p.words.forEach(w => { starts.push(pos); pos += w.length + 1; });
    const lit = new Set(p.wordSpan);
    let idx = -1, lastHeard = 0, startedAt = 0, viaVoice = false;
    const mark = j => {
      j = Math.max(0, Math.min(j, p.words.length - 1));
      if (j === idx) return;
      idx = j;
      lit.forEach(sp => sp.classList.remove('hl'));
      p.wordSpan[j].classList.add('hl');
    };
    // Watchdog: when the voice goes quiet about word positions, step on at a speaking pace — never past the last word.
    const wordMs = w => introMsPerChar ? 0.92 * (w.length + 1) * introMsPerChar : (120 + w.replace(/[^A-Za-z0-9]/g, '').length * 55) / rate;
    const tick = () => {
      if (!live()) return;
      const base = wordMs(p.words[idx] || ''), quiet = Date.now() - lastHeard;
      const avg = Math.max(base, introMsPerWord || 0);   // a normal pause between reported words is never "quiet"
      if (idx >= 0 && viaVoice && quiet > avg * 1.8) {
        const n = Math.max(1, Math.floor(quiet / avg));   // catch up the words said while it was quiet
        viaVoice = false; mark(idx + n); lastHeard += n * avg;
      } else if (idx >= 0 && !viaVoice && quiet > base) {
        mark(idx + 1); lastHeard = Math.min(Date.now(), lastHeard + base);   // keep exact time between steps
      }
      introTimer = setTimeout(tick, 60);
    };
    const u = new SpeechSynthesisUtterance(text);
    english(u); u.rate = rate;
    u.onstart = () => { startedAt = lastHeard = Date.now(); mark(0); clearTimeout(introTimer); tick(); };
    u.onboundary = e => {
      if (e.name !== 'word') return;
      let j = 0;
      while (j + 1 < starts.length && starts[j + 1] <= e.charIndex) j++;
      mark(j); lastHeard = Date.now(); viaVoice = true;
    };
    u.onend = () => {
      clearTimeout(introTimer);
      const took = Date.now() - startedAt;
      if (startedAt && live() && took > 300) {   // learn the voice's real speed (skip cancelled/odd pieces)
        const perChar = took / (text.length + 1);
        introMsPerChar = introMsPerChar ? (introMsPerChar + perChar) / 2 : perChar;
        const perWord = took / p.words.length;
        introMsPerWord = introMsPerWord ? (introMsPerWord + perWord) / 2 : perWord;
      }
      lit.forEach(sp => sp.classList.remove('hl'));
      if (live()) introTimer = setTimeout(() => sayPiece(k + 1), 250);
    };
    window.speechSynthesis.speak(u);
  };
  sayPiece(0);
}

/* Light the word the voice is on (charIndex), from sayWords' own list of where each word starts. Gives back the lit span. */
function lightAt(spans, text, charIndex) {
  const said = SAID_AT.get(spans);
  let j = 0, start = 0;
  if (said && said.text === text) said.starts.forEach((st, k) => { if (st <= charIndex) j = k; });
  else String(text).split(' ').forEach((tok, k) => { if (start <= charIndex) j = k; start += tok.length + 1; });
  spans.forEach(sp => sp && sp.classList.remove('hl'));
  if (spans[j]) spans[j].classList.add('hl');
  return spans[j];
}
/* What the voice is told for these spans. The words change on the way to the voice (quote marks are dropped, an en dash
   is said as a pause), so lightAt cannot count tokens in it: each word starts where the rest of the text, said from that
   word on, starts. raw = the text as written; words = each span's word, as raw has it. */
const SAID_AT = new WeakMap();
function sayWords(spans, raw = spans.map(sp => sp.textContent).join(' '), words = spans.map(sp => sp.textContent)) {
  const text = spoken(raw);
  let from = 0;
  const starts = words.map(w => {
    const at = raw.indexOf(w, from);
    if (at < 0) return NaN;   // not in raw as written: never lit, the rest still line up
    from = at + w.length;
    return text.length - spoken(' ' + raw.slice(at)).length;
  });
  SAID_AT.set(spans, { text, starts });
  return text;
}
function wrapWords(html) {
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  let idx = 0;
  function walk(node) {
    if (node.nodeType === 3) {
      const text = node.textContent.replace(/—/g, ' — ').replace(/  +/g, ' ');
      const words = text.split(/(\s+)/);
      const frag = document.createDocumentFragment();
      words.forEach(part => {
        if (/\S/.test(part)) {
          const sp = document.createElement('span');
          sp.className = 'wrd'; sp.dataset.wi = idx++; sp.textContent = part;
          frag.appendChild(sp);
        } else if (part) {
          frag.appendChild(document.createTextNode(part));
        }
      });
      node.parentNode.replaceChild(frag, node);
    } else {
      [...node.childNodes].forEach(walk);
    }
  }
  walk(tmp);
  return tmp.innerHTML;
}

/* ══════════════════════════════════════════════════════
   THE TALK PLAYER (new, 12/6): the real test's player — play / pause, a bar, the time "m:ss / m:ss" — and nothing
   else: no speed, no volume, no transcript (the browser's own controls carry speed and volume, so they are never shown).
   ONE <audio id="talk-audio"> plays every talk; the talk screen and the panel beside the questions each draw a player
   for it, so going from the talk to its questions keeps the place. Until the talk has played to its end once, the bar
   goes back as far as a child likes but never ahead of what was heard (no skipping to the end); once heard, it goes
   anywhere, and the talk's questions open (app.talkHeard).
══════════════════════════════════════════════════════ */
const mmss = t => {
  const s = Number.isFinite(t) && t > 0 ? Math.floor(t) : 0;
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
const Player = {
  p: -1, src: '', maxHeard: 0, dragging: false, failed: false,
  audio() { return document.getElementById('talk-audio'); },
  /* the talk this player plays (a new talk starts at 0:00; the same talk keeps its place) */
  load(talk, p) {
    const a = this.audio();
    if (!a) return;
    if (this.src !== talk.audio) {
      a.pause();
      this.src = talk.audio; this.maxHeard = 0; this.failed = false;
      a.src = talk.audio;
      a.load();
    }
    this.p = p;
    this.paint();
  },
  reset() {
    const a = this.audio();
    if (a) { a.pause(); a.removeAttribute('src'); a.load(); }
    this.p = -1; this.src = ''; this.maxHeard = 0; this.failed = false;
  },
  pause() { const a = this.audio(); if (a && !a.paused) a.pause(); },
  heard() { return this.p >= 0 && app.heardTalk(this.p); },
  toggle() {
    const a = this.audio();
    if (!a || !this.src) return;
    if (a.paused || a.ended) {
      stopActiveSpeech();                          // never two voices at once
      if (a.ended) a.currentTime = 0;
      const go = a.play();
      if (go && go.catch) go.catch(() => {});
    } else {
      a.pause();
    }
  },
  /* the bar: a place in the talk (0–1). Back: anywhere. Ahead: only as far as heard, until the talk has been heard. */
  seekTo(frac) {
    const a = this.audio();
    const d = a && a.duration;
    if (!(d > 0)) return;
    let t = Math.max(0, Math.min(1, frac)) * d;
    if (!this.heard() && t > this.maxHeard) t = this.maxHeard;
    a.currentTime = t;
    this.paint();
  },
  onTime() {
    const a = this.audio();
    this.maxHeard = Math.max(this.maxHeard, a.currentTime || 0);
    this.paint();
  },
  onEnded() {
    this.maxHeard = Math.max(this.maxHeard, this.audio().duration || 0);
    if (this.p >= 0) app.talkHeard(this.p);
    this.paint();
  },
  paint() {
    const a = this.audio();
    if (!a) return;
    const d = a.duration > 0 ? a.duration : 0, cur = a.currentTime || 0;
    const playing = !a.paused && !a.ended;
    document.querySelectorAll('.lp-player').forEach(el => {
      const btn = el.querySelector('.lp-play'), bar = el.querySelector('.lp-scrub'), time = el.querySelector('.lp-time');
      btn.textContent = playing ? '⏸ Pause' : '▶ Play';
      btn.setAttribute('aria-label', playing ? 'Pause the talk' : 'Play the talk');
      if (!this.dragging) bar.value = String(d ? Math.round(cur / d * 1000) : 0);
      bar.style.setProperty('--heard', `${d ? Math.min(100, (this.heard() ? d : this.maxHeard) / d * 100) : 0}%`);
      time.textContent = `${mmss(cur)} / ${mmss(d)}`;
      el.classList.toggle('lp-heard', this.heard());
      const err = el.querySelector('.lp-error');
      if (err) err.classList.toggle('hidden', !this.failed);
    });
  }
};
(function wirePlayer() {
  const a = document.getElementById('talk-audio');
  if (a) {
    ['loadedmetadata', 'durationchange', 'play', 'pause', 'seeked'].forEach(t => a.addEventListener(t, () => Player.paint()));
    a.addEventListener('timeupdate', () => Player.onTime());
    a.addEventListener('ended', () => Player.onEnded());
    a.addEventListener('error', () => { if (Player.src) { Player.failed = true; Player.paint(); } });
  }
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('.lp-play')) Player.toggle(); });
  document.addEventListener('input', e => { if (e.target.classList && e.target.classList.contains('lp-scrub')) Player.seekTo(Number(e.target.value) / 1000); });
  document.addEventListener('pointerdown', e => { if (e.target.classList && e.target.classList.contains('lp-scrub')) Player.dragging = true; });
  document.addEventListener('pointerup', () => { if (Player.dragging) { Player.dragging = false; Player.paint(); } });
  // 📝 My notes: every keystroke kept on this computer, and the other copy of the box (screen / panel) shows it too
  document.addEventListener('input', e => {
    const box = e.target.closest && e.target.closest('.notes-text');
    if (!box) return;
    Notes.set(Number(box.dataset.talk), box.value);
    document.querySelectorAll(`.notes-text[data-talk="${box.dataset.talk}"]`).forEach(o => { if (o !== box) o.value = box.value; });
  });
})();

/* the player's look: play / pause, the bar, the time — and a line if the talk will not load */
function playerHTML() {
  return `<div class="lp-player" role="group" aria-label="The talk player">
      <button type="button" class="lp-play" aria-label="Play the talk">▶ Play</button>
      <input type="range" class="lp-scrub" min="0" max="1000" step="1" value="0" aria-label="Where you are in the talk">
      <span class="lp-time">0:00 / 0:00</span>
      <p class="lp-error hidden">The talk did not load. Tell your teacher.</p>
    </div>`;
}

/* 📝 MY NOTES: per student, part, take and talk, in this browser only — never in the save (spot-sync copies that to the
   sheet), never in a row; a try's notes are cleared when the try starts and when it ends */
const Notes = {
  prefix() { return [normName(app.studentName), app.currentForm, app.version || 0].join('|') + '|'; },
  all() { try { return JSON.parse(localStorage.getItem(NOTES_KEY) || '{}') || {}; } catch (e) { return {}; } },
  get(p) { return this.all()[this.prefix() + p] || ''; },
  set(p, text) {
    const all = this.all(), k = this.prefix() + p;
    const next = Object.fromEntries(Object.entries(all).filter(([key]) => key !== k));
    if (text) next[k] = text;
    localStorage.setItem(NOTES_KEY, JSON.stringify(next));
  },
  clearRun() {
    const pre = this.prefix();
    const next = Object.fromEntries(Object.entries(this.all()).filter(([key]) => !key.startsWith(pre)));
    if (Object.keys(next).length) localStorage.setItem(NOTES_KEY, JSON.stringify(next));
    else localStorage.removeItem(NOTES_KEY);
  },
  fill(p) { document.querySelectorAll('.notes-text').forEach(box => { box.dataset.talk = String(p); box.value = this.get(p); }); }
};
function notesHTML(where) {
  return `<div class="notes-box">
      <label class="notes-label" for="notes-${where}">📝 My notes</label>
      <textarea id="notes-${where}" class="notes-text" rows="4" maxlength="1000" spellcheck="false"
        placeholder="Write a word or two to help you remember."></textarea>
      <p class="notes-note">Only on this computer. Never sent.</p>
    </div>`;
}

/* ── THE TALK'S OWN SCREEN: the title, the real test's line, the player, the credit line (talks 1–4), My notes ── */
function talkCardHTML(talk) {
  return `<div class="talk-card">
      <h2 class="talk-title">${esc(talk.title)}</h2>
      <p class="talk-direction"><button class="speak-btn para-speak-btn" onclick="speakNear(this)" title="Read this line aloud">🔊</button><span class="para-text">${esc(TALK_LINE)}</span></p>
      ${playerHTML()}
      ${storyCreditHTML(talk)}
    </div>
    ${notesHTML('screen')}`;
}
/* the credit line under talks 1–4 ("Excerpt from … Written for this practice test."); talk 5 has none, like the real test */
function storyCreditHTML(talk) {
  return talk.credit ? `<p class="story-credit talk-credit"><em>${esc(talk.credit)}</em></p>` : '';
}

/* Side panel that rides along beside every question: the same player, the credit line and the same notes — never the talk's words */
function renderTalkPanel(talk, p) {
  const panel = document.getElementById('quiz-talk-panel');
  if (!talk) { panel.innerHTML = ''; document.body.classList.remove('story-active'); return; }
  panel.innerHTML = `
    <div class="story-panel-header">
      <span>🎧 ${esc(talk.title)}</span>
    </div>
    <div class="story-scroll talk-panel">
      <p class="talk-direction"><button class="speak-btn para-speak-btn" onclick="speakNear(this)" title="Read this line aloud">🔊</button><span class="para-text">${esc(PANEL_LINE)}</span></p>
      ${playerHTML()}
      ${storyCreditHTML(talk)}
      ${notesHTML('panel')}
    </div>`;
  document.body.classList.add('story-active');
  Player.load(talk, p);
  Notes.fill(p);
}

/* ── 🎯 THE PURPOSE LESSON (Warm Ups): the heading and every line with its own 🔊, the seven words as word cards ── */
function lessonHTML(L) {
  const line = t => `<p class="lesson-line"><button class="speak-btn para-speak-btn" onclick="speakNear(this)" title="Read this line aloud">🔊</button><span class="para-text">${bolded(t)}</span></p>`;
  const cards = `<div class="lesson-words">${(L.words || []).map(w =>
    `<div class="lesson-word"><button class="speak-btn para-speak-btn" onclick="speakCard(this)" title="Read this word card aloud">🔊</button>` +
    `<span class="lc-read"><strong class="lc-word">${esc(w.word)}</strong><span class="lc-mean">${esc(w.meaning)}</span>` +
    `<span class="lc-ex"><span class="lc-ex-label">Example:</span> “${esc(w.example)}”</span></span></div>`).join('')}</div>`;
  return `<div class="lesson-card">
      <h2 class="lesson-title"><button class="speak-btn para-speak-btn" onclick="speakNear(this)" title="Read the heading aloud">🔊</button><span class="para-text">${esc(L.title)}</span></h2>
      ${(L.blocks || []).map(b => (b.k === 'words' ? cards : line(b.t))).join('')}
    </div>`;
}

/* ══════════════════════════════════════════════════════
   THE FEEDBACK (one recipe for every kind of question; listening-fiab-ava.spec.js works out every line from it)
   q = the question as the student saw it; sel = the answer: mc a choice · ebsr { A, B } · ms the picks in the screen's
   order · grid each row's column. kind = 'why' | 'mark' | 'none'.
══════════════════════════════════════════════════════ */
const whyOf = (data, pick) => (data.why && data.why[pick]) || '';
function feedbackHTML(q, sel, kind) {
  const whyOn = kind === 'why';
  if (kind === 'none') return `<div class="fb-head">✔️ <strong>Your answer is saved.</strong></div>`;
  const said = (data, pick, right, label) =>
    `<div class="fb-part${right ? ' fb-ok' : ' fb-miss'}"${label ? ` data-part="${label}"` : ''}>` +
    (label ? `<strong class="fb-label">Part ${label}:</strong> ${right ? '✅' : '❌'} ` : '') +
    (whyOn ? `<span class="fb-why">${rich(whyOf(data, pick))}</span>` : '') +
    (right || !whyOn ? '' : `<div class="fb-right">The right answer is: <strong>${choiceHTML(data.answer)}</strong></div>`) + `</div>`;
  if (q.type === 'ms') {
    const picks = sel || [];
    const right = picks.filter(t => q.answers.includes(t)).length;
    const correct = right === q.pick;
    const head = correct
      ? `✅ <strong>Correct!</strong> You found all ${q.pick}.`
      : right
        ? `⚠️ <strong>${right} of ${q.pick} right.</strong> This question needs every pick right for the point.`
        : `❌ <strong>Not quite.</strong>`;
    return `<div class="fb-head">${head}</div>` + (whyOn ? picks.map(t => {
      const ok = q.answers.includes(t);
      return `<div class="fb-part fb-pick-row${ok ? ' fb-ok' : ' fb-miss'}"><span class="fb-mark">${ok ? '✅' : '❌'}</span> ` +
        `<strong class="fb-pick">${choiceHTML(withStop(t))}</strong> <span class="fb-why">${rich(whyOf(q, t))}</span></div>`;
    }).join('') + (correct ? '' : `<div class="fb-right">The right answers are:<ul class="fb-list">${q.answers.map(a =>
      `<li><strong>${choiceHTML(withStop(a))}</strong></li>`).join('')}</ul></div>`) : '');
  }
  if (q.type === 'grid') {
    const rows = sel || [];
    const right = q.rows.filter((r, i) => rows[i] === r.answer).length;
    const correct = right === q.rows.length;
    const head = correct
      ? `✅ <strong>Correct!</strong> Every row is right.`
      : right
        ? `⚠️ <strong>${right} of ${q.rows.length} rows right.</strong> This question needs every row right for the point.`
        : `❌ <strong>Not quite.</strong> No row is right.`;
    return `<div class="fb-head">${head}</div>` + (whyOn ? q.rows.map((r, i) => {
      const ok = rows[i] === r.answer;
      return `<div class="fb-part fb-row${ok ? ' fb-ok' : ' fb-miss'}" data-row="${i}"><span class="fb-mark">${ok ? '✅' : '❌'}</span> ` +
        `<strong class="fb-pick">${rich(withStop(r.text))}</strong> <span class="fb-said">You picked ${esc(rows[i])}.</span> ` +
        `<span class="fb-why">${rich(r.why)}</span>` +
        (ok ? '' : `<div class="fb-right">The right answer is: <strong>${esc(r.answer)}</strong></div>`) + `</div>`;
    }).join('') : '');
  }
  if (q.type === 'ebsr') {
    const ra = sel.A === q.partA.answer, rb = sel.B === q.partB.answer;
    const head = ra && rb
      ? `✅ <strong>Correct!</strong> You got both parts right.`
      : ra || rb
        ? `⚠️ <strong>1 of 2 parts right.</strong> You earned 1 point.`
        : `❌ <strong>Not quite.</strong> Neither part was right.`;
    return `<div class="fb-head">${head}</div>` + said(q.partA, sel.A, ra, 'A') + said(q.partB, sel.B, rb, 'B');
  }
  const ok = sel === q.answer;
  return `<div class="fb-head">${ok ? '✅ <strong>Correct!</strong>' : '❌ <strong>Not quite.</strong>'}</div>` +
    (whyOn ? said(q, sel, ok, '') : '');
}

/* ══════════════════════════════════════════════════════
   APP OBJECT
══════════════════════════════════════════════════════ */
/* ── SESSION EVENT LOG ───────────────────────────────
   start · leave · return · resume · close · finish, each with the on-task clock. elapsed is time ON TASK: the timer
   pauses while the page is hidden and counts ticks, so a slept device cannot inflate it. */
/* 📍 RIGHT NOW (Marcos 11/18: "Labels + live updates"): each scored part is logged as answered, right or missed, under
   the number its miss uses (W01.A, W01.B, W04 …). A pick-2/3 or a table is ONE answer (one point). */
function logAnswers(q, newMisses, picks) {
  const missed = new Set(newMisses.map(m => m.id));
  const ids = q.type === 'ebsr' ? [`${q.id}.A`, `${q.id}.B`] : [q.id];
  // pick = the choice's place in the DATA, never the letter on this student's screen (each student's order differs);
  // a pick-2/3: the places of its picks; a table: each row's column
  ids.forEach(id => logEvent('answer', { id, ok: !missed.has(id), pick: picks[id] }));
}

function logEvent(kind, extra) {
  if (!app.events) app.events = [];
  app.events.push(Object.assign({
    at: new Date().toISOString(),
    e:  kind,
    q:  (app.currentIndex || 0) + 1,
    on: app.timerSeconds || 0
  }, extra || {}));
  if (app.events.length > 200) app.events.splice(0, app.events.length - 200);
}

/* ── PINNED FORM LABEL (form-label.js) ──────────────────
   A big colored label pinned to the top of the test screens naming the part this student is on, so Mr. O can read it
   from across the room (Marcos 10/20). show() calls syncFormLabel(). */
const PART_LABEL = { W: ['🔥', 'Step 1 · Warm Up', 'orange'], R: ['📘', 'Step 2 · Review', 'blue'], A: ['📝', 'Step 3 · Test A', 'purple'], B: ['📝', 'Step 4 · Test B', 'green'] };
const retakeTag = form => (app.isRetake && isTest(form) ? ' — Retake' : '');
function partLabel(form) { const p = PART_LABEL[form]; return p ? `${p[0]} ${p[1]}${retakeTag(form)}` : ''; }
function syncFormLabel(screenId) {
  if (!window.FormLabel) return;
  const f = app.currentForm;
  if (!f || !PART_LABEL[f] || !['lesson-screen', 'talk-screen', 'quiz-screen', 'end-screen'].includes(screenId)) return FormLabel.hide();
  FormLabel.show(partLabel(f), PART_LABEL[f][2]);
}

const app = {

  /* ── state ── */
  studentName:       '',
  currentForm:       '',
  currentBank:       [],
  currentTalks:      [],
  currentIndex:      0,
  shownTalk:         -1,      // which talk's screen the student has already passed
  pendingTalk:       -1,      // the talk whose screen is showing
  heard:             [],      // the talks (data's place, 0–4) this try has heard to the end
  lessonDone:        false,   // the Warm Up's purpose lesson is behind this try
  score:             0,
  streak:            0,
  missedQuestions:   [],
  currentAttemptNum: 1,
  version:           0,       // the take (0 = take 1) of the Warm Up / Review being answered
  isRetake:          false,   // a test taken again with the Teacher PIN
  selectedAnswer:    null,
  ebsrSelections:    null,
  multiSelections:   null,    // a pick-2 / pick-3: the picks so far
  gridPicks:         null,    // a table: one pick per row (a column's name, or null)
  questionLocked:    false,
  timerSeconds:      0,
  timerInterval:     null,
  timerOn:           false,
  instructInterval:  null,
  lessonInterval:    null,
  readInterval:      null,
  nextInterval:      null,

  heardTalk(p) { return (this.heard || []).includes(p); },

  /* ── screens ── */
  show(id) {
    ['start-screen','readaloud-screen','directions-screen','lesson-screen','talk-screen','quiz-screen','end-screen','scoreboard-screen','teacher-screen','key-screen','test-screen']
      .forEach(s => document.getElementById(s).classList.add('hidden'));
    document.getElementById(id).classList.remove('hidden');
    syncFormLabel(id);
    window.scrollTo(0, 0);   // every new screen starts at the top
    if (id !== 'quiz-screen') document.body.classList.remove('story-active');
    if (id !== 'quiz-screen' && id !== 'talk-screen') Player.pause();   // the talk never plays behind another screen
    window.speechSynthesis.cancel();
  },

  /* ── INIT ── */
  init() {
    this.show('start-screen');
    document.getElementById('welcome-panel').classList.remove('hidden');
    document.getElementById('student-login-panel').classList.add('hidden');
  },

  /* ── READ ALOUD INTRO ── */
  showReadAloudIntro() {
    if (!ANY_OPEN && !SHARE_MODE) return;
    document.getElementById('welcome-panel').classList.add('hidden');
    this.show('readaloud-screen');
    introTimer = setTimeout(speakReadAloudIntro, 150);   // announces itself (show() just cancelled any speech; leaving first cancels this)
    const btn   = document.getElementById('readaloud-btn');
    const fill  = document.getElementById('readaloud-fill');
    const count = document.getElementById('readaloud-count');
    btn.disabled = true; btn.style.opacity = '0.45'; btn.style.cursor = 'not-allowed';
    count.textContent = 6;
    fill.style.transition = 'none';
    fill.style.width = '100%';
    requestAnimationFrame(() => requestAnimationFrame(() => {
      fill.style.transition = 'width 6s linear';
      fill.style.width = '0%';
    }));
    let remaining = 6;
    const iv = setInterval(() => {
      remaining--;
      count.textContent = remaining;
      if (remaining <= 0) {
        clearInterval(iv);
        btn.disabled = false; btn.style.opacity = '1';
        btn.style.cursor = 'pointer'; btn.textContent = "✅ Got It — Show Me the Directions!";
      }
    }, 1000);
  },

  /* ── DIRECTIONS ── */
  showDirections() {
    this.show('directions-screen');
    this.startInstructionsTimer();
  },

  showLogin() {
    if (this.instructInterval) { clearInterval(this.instructInterval); this.instructInterval = null; }
    window.speechSynthesis.cancel();
    document.querySelectorAll('.dir-text .wrd.hl').forEach(e => e.classList.remove('hl'));
    this.studentName = '';
    loggedInName = '';
    document.getElementById('resume-container').classList.add('hidden');
    document.getElementById('form-select-section').classList.add('hidden');
    const loginCard = document.getElementById('login-step-card');
    if (loginCard) loginCard.classList.remove('hidden');
    this.show('start-screen');
    document.getElementById('welcome-panel').classList.add('hidden');
    document.getElementById('student-login-panel').classList.remove('hidden');
    if (SHARE_MODE) this._shareSignIn();
  },

  /* Shared preview: no roster, no student number — straight to the forms. */
  _shareSignIn() {
    loggedInName     = 'Guest';
    this.studentName = 'Guest';
    const loginCard = document.getElementById('login-step-card');
    if (loginCard) loginCard.classList.add('hidden');
    document.getElementById('form-select-section').classList.remove('hidden');
    retakeFor = '';
    applyFormLocks(this.studentName);
    this.checkResume();
  },

  /* ── NAME SELECT ── */
  onNameSelect() {
    const val = document.getElementById('name-select').value;
    const pinSec   = document.getElementById('pin-section');
    const guestSec = document.getElementById('guest-name-section');
    document.getElementById('login-error').textContent = '';
    if (!val) { pinSec.classList.add('hidden'); return; }
    pinSec.classList.remove('hidden');
    if (val.startsWith('GUEST:')) {
      guestSec.classList.remove('hidden');
      document.getElementById('pin-label').textContent = '🔒 Enter guest code:';
    } else {
      guestSec.classList.add('hidden');
      document.getElementById('pin-label').textContent = '🔒 Enter your student number:';
    }
    setTimeout(() => document.getElementById('student-pin').focus(), 80);
  },

  /* ── LOGIN ── */
  attemptLogin() {
    const selVal = document.getElementById('name-select').value;
    const pin    = document.getElementById('student-pin').value.trim();
    const errEl  = document.getElementById('login-error');
    errEl.textContent = ''; errEl.style.color = '#c0392b';

    if (!selVal) { errEl.textContent = '⚠️ Please select your name.'; return; }
    if (!pin)    { errEl.textContent = '⚠️ Please enter your student number.'; return; }

    let matched = false, displayName = '';

    if (selVal.startsWith('GUEST:')) {
      const code = selVal.replace('GUEST:', '');
      if (pin === code) {
        const firstName = (document.getElementById('guest-display-name').value || '').trim();
        if (!firstName) { errEl.textContent = '⚠️ Please enter your first name.'; return; }
        matched = true;
        displayName = firstName + ' (Guest)';
      } else {
        errEl.textContent = '❌ Incorrect guest code. Try again.'; return;
      }
    } else {
      const student = ROSTER.find(s => s.name === selVal);
      if (student && student.id === pin) {
        matched = true; displayName = selVal;
      } else {
        errEl.textContent = '❌ Incorrect student number. Try again.'; return;
      }
    }

    if (matched) {
      loggedInName     = displayName;
      this.studentName = displayName;
      document.getElementById('student-pin').value = '';
      document.getElementById('login-error').textContent = '';
      const loginCard = document.getElementById('login-step-card');
      if (loginCard) loginCard.classList.add('hidden');
      document.getElementById('form-select-section').classList.remove('hidden');
      retakeFor = '';           // a PIN unlock never carries over to the next student
      applyFormLocks(displayName);
      this.checkResume();
    }
  },

  /* ── ATTEMPT START ── */
  attemptStart(form) {
    if (!this.studentName || !FORMS.includes(form) || !formOpen(form)) return;
    // A test is one try — a finished one needs the Teacher PIN; the PIN unlocks ONE retake (the button then reads
    // "🔁 Retake …" and the student taps it to start: the same form, a new session id, "— Retake" on the sheet)
    if (isTest(form) && testDone(this.studentName, form)) {
      if (retakeFor === form) { retakeFor = ''; this.startSession(form, { retake: true }); return; }
      this.requestRetake(form);
      return;
    }
    // The gates: the Review waits for 70% on the Warm Up; Test A waits for 70% on the Review; Test B waits for a
    // finished Test A. The Teacher PIN lets this one student past.
    const why = waitFor(form, this.studentName);
    if (why) {
      this.showPinModal(
        '📘 Not Yet',
        `${getFirstName(this.studentName)}: ${why.charAt(0).toLowerCase() + why.slice(1)}. ` +
        `Teachers: enter your PIN to let this student start ${form === 'R' ? 'the Review' : FORM_NAMES[form]} now.`,
        () => this.startSession(form)
      );
      return;
    }
    this.startSession(form);
  },

  /* ── RETAKE (Teacher PIN) ── */
  requestRetake(form) {
    if (!this.studentName || !isTest(form)) return;
    this.showPinModal(
      '🔑 Allow a Retake',
      `${getFirstName(this.studentName)} has finished ${FORM_NAMES[form]}. Enter Teacher PIN to let ${getFirstName(this.studentName)} take it again.`,
      () => { retakeFor = form; applyFormLocks(this.studentName); }
    );
  },

  /* ── TEACHER SCREEN (Marcos 11/8) ──
     Teacher Access → the Teacher PIN in the page → pick a part (and a take for the Warm Up and the Review) →
     👀 Try it as a student, ✅ Answer key or 🖨️ Print the test. The PIN holds in this tab until ✕ Exit teacher. Nothing
     on the Teacher screen is saved or sent, and a student's saved place on this computer is never touched. */
  promptTeacherReview() {
    if (teacherUnlocked()) { this.openTeacher(); return; }
    this.showPinModal('🧑‍🏫 Teacher', 'Enter the Teacher PIN.', () => {
      try { sessionStorage.setItem(TEACHER_KEY, '1'); } catch (e) {}
      this.openTeacher();
    });
  },

  _teacherPick() {
    let p = null;
    try { p = JSON.parse(sessionStorage.getItem(TEACHER_PICK_KEY) || 'null'); } catch (e) {}
    const form = p && FORMS.includes(p.form) ? p.form : 'W';   // the Warm Up first
    const version = p && p.version >= 1 && p.version <= versionCount(form) ? p.version : 1;
    return { form, version };
  },

  openTeacher() {
    stopActiveSpeech();
    this._renderTeacher(this._teacherPick());
    this.show('teacher-screen');
  },

  /* A part, a take: one row of buttons each; the picked one is filled in. A new part keeps the take when it has one
     that high (a test has one). */
  teacherPick(change) {
    const t = Object.assign(this._teacherPick(), change);
    if (!(t.version >= 1 && t.version <= versionCount(t.form))) t.version = 1;
    this._renderTeacher(t);
  },

  _renderTeacher(t) {
    try { sessionStorage.setItem(TEACHER_PICK_KEY, JSON.stringify(t)); } catch (e) {}
    const btn = (on, label, change, id) =>
      `<button type="button" class="t-pick${on ? ' on' : ''}" data-id="${id}" aria-pressed="${on}" onclick='app.teacherPick(${JSON.stringify(change)})'>${label}</button>`;
    document.getElementById('t-forms').innerHTML = FORMS
      .map(f => btn(f === t.form, `${formOpen(f) ? '' : '🔒 '}${FORM_NAMES[f]}`, { form: f }, f)).join('');
    const count = versionCount(t.form);
    document.getElementById('t-version-row').classList.toggle('hidden', count < 2);
    document.getElementById('t-versions').innerHTML = Array.from({ length: count }, (_, i) => i + 1)
      .map(v => btn(v === t.version, `Take ${v}`, { version: v }, v)).join('');
    const data = setOf(t.form, t.version - 1);
    document.getElementById('t-picked').textContent =
      `${this._teachLabel(t.form, t.version)} · ${data.talks.length} talks · ${data.items.length} questions · ${formOpen(t.form) ? 'open to students' : '🔒 closed to students'}`;
  },

  _teachLabel(form, version) {
    return `${FORM_NAMES[form]}${versionCount(form) > 1 ? ' · Take ' + version : ''}`;
  },

  /* 👀 Try it as a student: the guest view (share.js — nothing reaches the sheet, its own storage), started on this part
     and take */
  teacherTry() {
    const t = this._teacherPick();
    location.href = `${location.pathname}${window.SHARE_LINK}&teach=${t.form}.${t.version}`;
  },

  /* ✅ Answer key: each talk's title, who reads it, its WORDS (what the students hear — the teacher may read them; a
     student never sees them), its credit line, then its questions in the data's order (a student gets the talks in their
     own order and the choices mixed), the right answer marked ✅, the Why of EVERY choice and every table row, and the
     proof from the talk. Printed, its title is "SBAC Practice: Listening Answer Key — <part>". */
  teacherKey() {
    const t = this._teacherPick();
    const data = setOf(t.form, t.version - 1);
    const n = data.items.length;
    let k = 0;
    const label = this._teachLabel(t.form, t.version);
    this._keyLabel = label;
    document.getElementById('key-title').textContent = `✅ Answer key · ${label}`;
    document.getElementById('key-body').innerHTML =
      `<div class="key-print-head"><h1>${esc(KEY_TITLE)} — ${esc(label)}</h1>` +
      `<p>Smarter Balanced FIAB Practice · Listen/Interpret · ${STANDARD} · Mr. O's 4th Grade · ${data.talks.length} talks · ${n} questions · ${bankPoints(data.items)} points · the right answer is marked ✅</p></div>` +
      data.talks.map((T, p) => `<h2 class="key-story">🎧 Talk ${p + 1} of ${data.talks.length}: ${esc(T.title)}</h2>` + this._keyTalkHTML(T) +
        data.items.filter(q => q.p === p).map(q =>
          `<div class="key-q"><p class="key-where">Question ${++k} of ${n} · ${q.id}</p>${this._keyItemHTML(q)}</div>`).join('')).join('');
    this.show('key-screen');
  },

  _keyTalkHTML(T) {
    return `<div class="key-talk"><p class="key-talk-h">What the students hear (read by ${esc(T.reader)}; never on their screen):</p>` +
      T.text.map(x => `<p class="key-talk-p">${esc(x)}</p>`).join('') +
      `<p class="key-credit">${T.credit ? `<em>${esc(T.credit)}</em>` : 'No credit line (the real test\'s talk 5 has none).'}</p></div>`;
  },

  _keyItemHTML(q) {
    // every choice with its Why: the right one ✅ and why it is right; a wrong one and what the student hears
    const list = (part, rights) => `<ul class="key-choices">${part.choices.map((c, i) => {
      const ok = rights.includes(c);
      return `<li class="${ok ? 'key-right' : ''}"><strong class="key-letter">${'ABCDEF'[i]}.</strong> ${choiceHTML(c)}${ok ? ' ✅' : ''}` +
        `${part.why && part.why[c] ? `<div class="key-why"><strong>Why:</strong> ${rich(part.why[c])}</div>` : ''}</li>`;
    }).join('')}</ul>`;
    const hint = q.hint ? `<p class="key-note">💡 Reminder: ${esc(q.hint)}</p>` : '';
    const proof = (q.proof || []).length ? `<p class="key-proof"><strong>Proof:</strong> ${q.proof.map(x => `“${esc(x)}”`).join(' ')}</p>` : '';
    if (q.type === 'ebsr') {
      return `<p class="key-note">${esc(q.intro)}</p>` +
        `<p class="key-part">Part A</p><p class="key-ask">${cue(q.partA.q)}</p>${hint}${list(q.partA, [q.partA.answer])}` +
        `<p class="key-part">Part B</p><p class="key-ask">${cue(q.partB.q)}</p>` +
        (q.partB.inOrder ? `<p class="key-note">The talk's sentences, in the order they are said (never mixed).</p>` : '') +
        `${list(q.partB, [q.partB.answer])}${proof}`;
    }
    if (q.type === 'ms') {
      return `<p class="key-ask">${cue(q.q)}</p>${hint}<p class="key-note">Pick ${q.pick}: one point when every pick is right.</p>${list(q, q.answers)}${proof}`;
    }
    if (q.type === 'grid') {
      return `<p class="key-ask">${cue(q.q)}</p>${hint}<p class="key-note">One box in every row: one point when every row is right. The rows are never mixed.</p>` +
        `<table class="key-grid"><tr><th></th>${q.cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr>` +
        q.rows.map((r, i) => `<tr><td><span class="key-row-n">${i + 1}.</span> ${rich(r.text)}<div class="key-why"><strong>Why:</strong> ${rich(r.why)}</div></td>` +
          q.cols.map(c => `<td class="${c === r.answer ? 'key-right' : ''}">${c === r.answer ? '✅ ' + esc(c) : ''}</td>`).join('') + '</tr>').join('') +
        `</table>${proof}`;
    }
    return `<p class="key-ask">${cue(q.q)}</p>${hint}${list(q, [q.answer])}${proof}`;
  },

  // printed, the page's own title is the key's (the name a saved PDF gets), then back
  printKey() {
    const was = document.title;
    document.title = `${KEY_TITLE} — ${this._keyLabel || ''}`;
    document.body.classList.add('key-printing');
    window.print();
    document.body.classList.remove('key-printing');
    document.title = was;
  },

  /* 🖨️ Print the test: the picked part and take on paper with nothing marked, to hand out and go over afterward — each
     talk's title, a note that the talk is audio (its words are NEVER printed), its credit line, then its questions with
     the Answer key's numbers and letters (a table's rows numbered, a box per column). Only what a student sees goes to
     test-print.js: never an answer, a Why, a reminder, a proof or a skill. */
  teacherTest() {
    const t = this._teacherPick();
    const data = setOf(t.form, t.version - 1);
    const label = this._teachLabel(t.form, t.version);
    const list = d => d.choices.map(choiceHTML);
    const partsOf = q => (q.type === 'ebsr'
      ? [{ label: 'Part A', lead: [esc(q.intro)], ask: [cue(q.partA.q)], list: list(q.partA) }, { label: 'Part B', ask: [cue(q.partB.q)], list: list(q.partB) }]
      : q.type === 'ms' ? [{ ask: [cue(q.q)], list: list(q), marks: 'ABCDEF'.slice(0, q.choices.length) }]
        : q.type === 'grid' ? [{ ask: [cue(q.q)], marks: '1',
          list: q.rows.map(r => `${rich(r.text)}<span class="tp-boxes">${q.cols.map(c => ` &nbsp; ☐ ${esc(c)}`).join('')}</span>`) }]
          : [{ ask: [cue(q.q)], list: list(q) }]);
    document.getElementById('test-title').textContent = `🖨️ Print the test · ${label}`;
    this.show('test-screen');
    TestPrint.show(document.getElementById('test-body'), {
      title: `${esc(SITE_TITLE)} — ${esc(label)}`,
      sub: `Grade 4 · Listen/Interpret · ${data.talks.length} talks (audio) · ${data.items.length} questions`,
      passages: data.talks.map((T, p) => ({
        title: esc(T.title),
        lines: [{ k: 'by', html: `🎧 ${esc(PRINT_AUDIO_NOTE)}` }],
        notes: [],
        credit: T.credit ? esc(T.credit) : '',
        items: data.items.filter(q => q.p === p).map(q => ({ n: q.n, parts: partsOf(q) }))
      }))
    });
    // test-print.js (the same file as the Inferences sites') heads each block "Passage k of n": here each one is a talk
    document.querySelectorAll('#test-body .tp-count').forEach(el => { el.textContent = el.textContent.replace(/^Passage\b/, 'Talk'); });
  },

  backToTeacher() {
    if (TEACH) { location.href = `${location.pathname}${window.SHARE_TEACHER ? window.SHARE_LINK : ''}#teacher`; return; }   // a teacher/admin guest keeps the guest link
    this.openTeacher();
  },

  exitTeacher() {
    try { sessionStorage.removeItem(TEACHER_KEY); } catch (e) {}
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    this.exitReviewMode();
  },

  /* A Try-it link: signed in as the guest (the guest's form menu behind it), one tap to start (the tap also lets
     the device speak and the talk play) */
  _teachReady() {
    if (!TEACH) return;
    this._shareSignIn();
    document.getElementById('teach-bar').classList.remove('hidden');
    document.body.classList.add('teach-on');
    document.getElementById('welcome-panel').classList.add('hidden');
    document.getElementById('student-login-panel').classList.add('hidden');
    document.getElementById('teach-what').textContent = `${this._teachLabel(TEACH.form, TEACH.version)} · ${SITE_TITLE}`;
    document.getElementById('teach-ready').classList.remove('hidden');
  },

  teachStart() {
    document.getElementById('teach-ready').classList.add('hidden');
    this._teachVersion = TEACH.version;
    this.startSession(TEACH.form);
  },

  /* ⏩ Skip the wait: opens what a student is waiting on right now — the lesson's lock, a talk not heard to the end yet,
     the read lock on the answers, the 8 s pause before Next, the score screen's lock. Stopping the voice also lets
     next-waits.js go. */
  teacherSkipWait() {
    stopActiveSpeech();
    if (this.lessonInterval) { clearInterval(this.lessonInterval); this.lessonInterval = null; this._lessonOpen(); }
    if (!document.getElementById('talk-screen').classList.contains('hidden') && this.pendingTalk >= 0) this.talkHeard(this.pendingTalk);
    if (this.readInterval) {
      clearInterval(this.readInterval);
      this.readInterval = null;
      document.getElementById('reading-timer-bar').classList.add('hidden');
      answerControls().forEach(b => lockControl(b, false));
      if (!this.questionLocked) document.getElementById('confirm-btn').classList.remove('hidden');
    }
    if (this.nextInterval) {
      clearInterval(this.nextInterval);
      this.nextInterval = null;
      document.getElementById('next-timer-bar').classList.add('hidden');
      document.getElementById('next-btn').classList.remove('hidden');
    }
    if (this._scoreUnlock) this._scoreUnlock();
  },

  /* Go anywhere in the run (Marcos 10/28: "teacher mode should be able to go anywhere"): the Warm Up's lesson, each
     talk's own screen, then its questions in the order this run asks them (with the ids of the answer key). A question
     skipped is not scored; the end screen counts only what was answered. */
  _teachList() {
    const bank = this.currentBank || [];
    const out = lessonFor(this.currentForm) && window.LF_LESSON ? [{ kind: 'lesson', label: '🎯 The purpose lesson' }] : [];
    bank.forEach((q, i) => {
      if (!i || bank[i - 1].p !== q.p) out.push({ kind: 'talk', p: q.p, label: `🎧 Talk ${q.p + 1}: ${plainText(this.currentTalks[q.p].title)}` });
      out.push({ kind: 'q', i, label: `❓ Question ${i + 1} of ${bank.length} · ${q.id}` });
    });
    return out;
  },

  _teachAt() {
    const on = id => !document.getElementById(id).classList.contains('hidden');
    return this._teachList().findIndex(it => (on('lesson-screen') ? it.kind === 'lesson'
      : on('talk-screen') ? it.kind === 'talk' && it.p === this.pendingTalk
        : it.kind === 'q' && it.i === this.currentIndex));
  },

  _teachSync() {
    const list = this._teachList();
    const jump = document.getElementById('teach-jump');
    document.getElementById('teach-bar').classList.add('started');
    if (jump.options.length !== list.length) jump.innerHTML = list.map((it, k) => `<option value="${k}">${esc(it.label)}</option>`).join('');
    const at = this._teachAt();
    jump.value = String(at);
    document.getElementById('teach-prev').disabled = at <= 0;
    document.getElementById('teach-next').disabled = at < 0 || at >= list.length - 1;
  },

  teachGo(k) {
    const it = this._teachList()[k];
    if (!it) return;
    stopActiveSpeech();
    ['lessonInterval', 'readInterval', 'nextInterval'].forEach(t => { if (this[t]) { clearInterval(this[t]); this[t] = null; } });
    if (it.kind === 'lesson') {
      this.currentIndex = 0; this.lessonDone = false; this.shownTalk = -1;
    } else if (it.kind === 'talk') {
      this.lessonDone = true;
      this.currentIndex = this.currentBank.findIndex(q => q.p === it.p);
      this.shownTalk = -1;                         // → the talk's own screen
    } else {
      this.lessonDone = true;
      this.currentIndex = it.i;
      this.shownTalk = this.currentBank[it.i].p;   // → the question, its talk's player beside it
    }
    this._enterQuestion();
  },

  teachStep(d) {
    let at = this._teachAt();
    if (at < 0 && this.currentIndex >= (this.currentBank || []).length) at = this._teachList().length;   // the end screen: ◀ = the last question
    if (at >= 0) this.teachGo(at + d);
  },

  exitReviewMode() {
    reviewMode    = false;
    reviewAutoRun = false;
    this.stopTimerEngine();
    const banner = document.getElementById('review-mode-banner');
    if (banner) banner.classList.add('hidden');
    this.show('start-screen');
    document.getElementById('welcome-panel').classList.remove('hidden');
    document.getElementById('student-login-panel').classList.add('hidden');
  },

  _autoAnswer() {
    const q = this.currentBank[this.currentIndex];
    if (q.type === 'ebsr') {
      ['A', 'B'].forEach(part => {
        const key = part === 'A' ? 'partA' : 'partB';
        document.querySelectorAll(`.answer-btn[data-part="${part}"]`).forEach(btn => {
          if (btn.dataset.answer === q[key].answer) this._selectPartChoice(part, q[key].answer, btn);
        });
      });
    } else if (q.type === 'ms') {
      document.querySelectorAll('[data-multi]').forEach(el => {
        if (q.answers.includes(el.dataset.answer)) this._toggleMulti(el.dataset.answer, el, q.pick);
      });
    } else if (q.type === 'grid') {
      q.rows.forEach((r, i) => {
        const cell = [...document.querySelectorAll(`#answers .grid-cell[data-row="${i}"]`)].find(c => c.dataset.val === r.answer);
        if (cell) this._pickGrid(i, r.answer, cell);
      });
    } else {
      document.querySelectorAll('.answer-btn').forEach(btn => {
        if (btn.dataset.answer === q.answer) this._selectChoice(q.answer, btn);
      });
    }
    setTimeout(() => this.confirmAnswer(), 600);
  },

  /* ── START SESSION ── opts.retake = a test taken again with the Teacher PIN: the same form, a new session id */
  startSession(form, opts = {}) {
    if (!FORMS.includes(form)) return;
    this.events = []; this.startedAt = new Date().toISOString();
    this.finishedAt = '';
    // Confetti from a previous perfect score keeps animating unless it is stopped here
    stopConfetti();
    localStorage.removeItem(STORAGE_KEY);
    this.isRetake = !!opts.retake && isTest(form);
    // a retake gets a new session id: the first try's rows on the sheet keep theirs, the retake's never land on them
    if (this.isRetake) SESSION_ID = newSessionId();
    localStorage.setItem(LF2_SESSION_ID_KEY, SESSION_ID);
    tabSwitchCount = 0;
    const warnBanner = document.getElementById('tab-warning-banner');
    if (warnBanner) warnBanner.classList.add('hidden');
    this.currentForm   = form;
    this.score         = 0;
    this.streak        = 0;
    this.missedQuestions = [];
    this.currentIndex  = 0;
    this.questionLocked = false;   // a finished form leaves it set
    this.shownTalk     = -1;
    this.pendingTalk   = -1;
    this.heard         = [];
    this.lessonDone    = false;
    this.timerSeconds  = 0;
    Player.reset();
    const triesDone = (reviewMode || SHARE_MODE) ? 0 : (getFormAttempts(this.studentName)[form] || 0);
    // Fixed up front so the progress row and the final row share one sessionId
    this.currentAttemptNum = reviewMode ? 1 : triesDone + 1;

    // NEW TALKS ON A RETRY (Marcos 10/16: "I don't want kids passing just because they remember the answers"): the
    // Warm Up and the Review have two takes: try 1 → take 1, try 2 → take 2, then they alternate. The take rides in the
    // start event (v) and the save. The tests have one.
    const count = versionCount(form);
    this.version = count > 1 ? triesDone % count : 0;
    if (this._teachVersion) { this.version = Math.min(this._teachVersion, count) - 1; this._teachVersion = null; }   // 👀 Try it
    const formData = setOf(form, this.version);
    this.currentTalks = formData.talks;
    Notes.clearRun();   // a new try starts with empty notes

    // Each student's own order, the same on any computer (studentBank: from the name and the set). The whole bank is
    // saved with the student's place too (and spot-sync copies it to the sheet), so a resume brings back exactly it.
    this.currentBank = reviewMode ? formData.items.map(q => ({ ...q })) : studentBank(this.studentName, form, this.version);
    this.picks = {};

    const banner = document.getElementById('review-mode-banner');
    if (banner) {
      banner.classList.toggle('hidden', !reviewMode);
      const label = banner.querySelector('span');
      if (label) label.textContent = reviewAutoRun
        ? '🔍 Teacher Review Mode — auto-run'
        : '🔍 Teacher Review Mode — tap Next to advance';
    }

    logEvent('start', Object.assign({ v: this.version + 1 }, this.isRetake ? { retake: true } : {}));
    this.startTimer();
    this._enterQuestion();
  },

  /* ── THE WAY IN: the Warm Up's lesson first, then each talk's own screen before its first question; after that the
     panel beside the questions carries the talk's player ── */
  _enterQuestion() {
    const q = this.currentBank[this.currentIndex];
    if (!q) { this._finishSession(); return; }
    if (lessonFor(this.currentForm) && window.LF_LESSON && !this.lessonDone) {
      this.showLesson();
      return;
    }
    if (q.p !== this.shownTalk) {
      this.showTalk(q.p);
      return;
    }
    this.show('quiz-screen');
    renderTalkPanel(this.currentTalks[q.p], q.p);
    this.renderQuestion();
  },

  /* ── 🎯 THE PURPOSE LESSON (the Warm Ups): its own screen before the first talk; a 30 s lock, then on ── */
  showLesson() {
    this.show('lesson-screen');
    if (TEACH) this._teachSync();
    document.getElementById('lesson-body').innerHTML = lessonHTML(window.LF_LESSON);
    if (this.lessonInterval) { clearInterval(this.lessonInterval); this.lessonInterval = null; }
    const btn   = document.getElementById('lesson-btn');
    const bar   = document.getElementById('lesson-lock-bar');
    const fill  = document.getElementById('lesson-lock-fill');
    const count = document.getElementById('lesson-lock-count');
    if (reviewMode) { this._lessonOpen(); if (reviewAutoRun) setTimeout(() => this.finishLesson(), 600); return; }
    bar.classList.remove('hidden');
    btn.disabled = true; btn.style.opacity = '0.45'; btn.style.cursor = 'not-allowed';
    btn.textContent = '⏳ Read the lesson first…';
    count.textContent = LESSON_SECS;
    fill.style.transition = 'none';
    fill.style.width = '100%';
    requestAnimationFrame(() => requestAnimationFrame(() => {
      fill.style.transition = `width ${LESSON_SECS}s linear`;
      fill.style.width = '0%';
    }));
    let remaining = LESSON_SECS;
    this.lessonInterval = setInterval(() => {
      remaining--;
      count.textContent = remaining;
      if (remaining <= 0) {
        clearInterval(this.lessonInterval);
        this.lessonInterval = null;
        this._lessonOpen();
      }
    }, 1000);
  },

  _lessonOpen() {
    const btn = document.getElementById('lesson-btn');
    document.getElementById('lesson-lock-bar').classList.add('hidden');
    btn.disabled = false; btn.style.opacity = '1'; btn.style.cursor = 'pointer';
    btn.textContent = "✅ I'm ready — on to the first talk";
  },

  finishLesson() {
    if (this.lessonInterval) return;            // still locked
    stopActiveSpeech();
    this.lessonDone = true;
    this.saveProgress();
    this._enterQuestion();
  },

  /* ── THE TALK'S OWN SCREEN ── the questions open once the talk has played to its end (talkHeard); a talk this try has
     already heard opens at once (a resume, Try it's ◀ ▶) */
  showTalk(p) {
    const talk = this.currentTalks[p];
    this.pendingTalk = p;
    this.show('talk-screen');
    if (TEACH) this._teachSync();
    const count = this.currentBank.filter(it => it.p === p).length;
    document.getElementById('talk-progress').textContent =
      `Talk ${[...new Set(this.currentBank.map(it => it.p))].indexOf(p) + 1} of ${this.currentTalks.length}`;
    document.getElementById('talk-qcount').textContent =
      `${count} question${count === 1 ? '' : 's'} coming up`;
    document.getElementById('talk-body').innerHTML = talkCardHTML(talk);
    Player.load(talk, p);
    Notes.fill(p);
    this._syncTalkLock();
    if (reviewMode && reviewAutoRun) setTimeout(() => this.startTalkQuestions(), 600);
  },

  _syncTalkLock() {
    const open = this.heardTalk(this.pendingTalk) || reviewMode;
    const btn = document.getElementById('talk-btn');
    document.getElementById('talk-lock-bar').classList.toggle('hidden', open);
    btn.disabled = !open; btn.style.opacity = open ? '1' : '0.45'; btn.style.cursor = open ? 'pointer' : 'not-allowed';
    btn.textContent = open ? '✅ I heard the talk — start the questions' : '🎧 Listen to the whole talk first…';
  },

  /* the player says the talk was heard to its end */
  talkHeard(p) {
    if (!this.heardTalk(p)) {
      this.heard = [...(this.heard || []), p];
      this.saveProgress();
    }
    if (!document.getElementById('talk-screen').classList.contains('hidden') && this.pendingTalk === p) this._syncTalkLock();
  },

  startTalkQuestions() {
    if (!this.heardTalk(this.pendingTalk) && !reviewMode) return;   // not heard to the end yet
    stopActiveSpeech();
    this.shownTalk = this.pendingTalk;
    this.saveProgress();
    this._enterQuestion();
  },

  /* ── RESUME ── */
  checkResume() {
    let saved = localStorage.getItem(STORAGE_KEY);
    // a try saved before the questions or talks changed starts over (Marcos 11/18) -- the teacher's Discard, done for him
    if (saved && !saveIsCurrent(saved)) { localStorage.removeItem(STORAGE_KEY); saved = null; }
    const rc = document.getElementById('resume-container');
    const formSelect = document.getElementById('form-select-section');
    if (saved && rc) {
      const data = JSON.parse(saved);
      if (this.studentName && data.studentName === this.studentName) {
        rc.classList.remove('hidden');
        document.getElementById('resume-detail').textContent =
          `${FORM_NAMES[data.currentForm]}${data.retake ? ' (Retake)' : ''} — Q${Math.min(data.currentIndex + 1, data.currentBank.length)} of ${data.currentBank.length}`;
        if (formSelect) formSelect.classList.add('hidden');
        markSchoolResume();   // a test outside the school day: Resume shut
      } else {
        rc.classList.add('hidden');
        if (formSelect && this.studentName) formSelect.classList.remove('hidden');
      }
    } else if (rc) {
      rc.classList.add('hidden');
      if (formSelect && this.studentName) formSelect.classList.remove('hidden');
    }
  },

  resumeSession() {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!saved || !saveIsCurrent(saved)) return;
    if (schoolOnly(saved.currentForm)) { markSchoolResume(); return; }   // a test started at school is finished at school
    this.studentName    = saved.studentName;
    this.currentForm    = saved.currentForm;
    this.version        = saved.version || 0;           // the saved questions are already that take's
    this.isRetake       = !!saved.retake && isTest(saved.currentForm);
    this.currentBank    = saved.currentBank;
    this.currentTalks   = setOf(saved.currentForm, this.version).talks;
    this.currentIndex   = saved.currentIndex;
    this.questionLocked = false;
    // Re-show the talk's screen on resume — a student coming back cold may want to hear it again; a talk already heard
    // is open at once (saved.heard)
    this.shownTalk      = -1;
    this.pendingTalk    = -1;
    this.heard          = Array.isArray(saved.heard) ? saved.heard.slice() : [];
    this.lessonDone     = !!saved.lessonDone;
    this.score          = saved.score;
    this.streak         = saved.streak || 0;
    this.missedQuestions = saved.missedQuestions || [];
    this.picks          = saved.picks || {};
    this.timerSeconds   = saved.timerSeconds || 0;
    this.currentAttemptNum = saved.currentAttemptNum || 1;
    this.events = saved.events || [];
    this.startedAt = saved.startedAt || new Date().toISOString();
    if (saved.sessionId) { SESSION_ID = saved.sessionId; localStorage.setItem(LF2_SESSION_ID_KEY, SESSION_ID); }   // the same try's rows
    Player.reset();
    logEvent('resume');
    this.startTimer();
    this._enterQuestion();
  },

  saveProgress() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      studentName:     this.studentName,
      currentForm:     this.currentForm,
      currentBank:     this.currentBank,
      currentIndex:    this.questionLocked ? this.currentIndex + 1 : this.currentIndex, // answered → resume at the next one
      shownTalk:       this.shownTalk,
      heard:           this.heard || [],          // the talks heard to the end (they open at once on a resume)
      lessonDone:      !!this.lessonDone,
      score:           this.score,
      streak:          this.streak,
      missedQuestions: this.missedQuestions,
      picks:           this.picks || {},   // each answered part's pick: the choice's place in the DATA, never a letter
      timerSeconds:    this.timerSeconds,
      currentAttemptNum: this.currentAttemptNum,
      events: this.events,
      startedAt: this.startedAt,
      version:   this.version || 0,
      retake:    !!this.isRetake,
      sessionId: SESSION_ID,
      dataSig: sigOf(this.currentForm, this.version)   // the take's words when this try was saved (checkResume)
    }));
  },

  discardProgress() {
    this.showPinModal(
      '🗑️ Discard Progress',
      'Enter Teacher PIN to clear the current in-progress session. The student will start fresh.',
      () => {
        localStorage.removeItem(STORAGE_KEY);
        document.getElementById('resume-container').classList.add('hidden');
        applyFormLocks(this.studentName);
        this.checkResume();
      }
    );
  },

  /* ── OVERALL TIMER ── */
  startTimer() {
    this.stopTimerEngine();
    this.timerOn = true;
    this.timerInterval = setInterval(() => {
      this.timerSeconds++;
      this._tickTimer();
      if (this.timerSeconds % 30 === 0) this.saveProgress();
    }, 1000);
  },

  stopTimerEngine() {
    if (this.timerInterval) { clearInterval(this.timerInterval); this.timerInterval = null; }
    this.timerOn = false;
  },

  _tickTimer() {
    const m = String(Math.floor(this.timerSeconds / 60)).padStart(2, '0');
    const s = String(this.timerSeconds % 60).padStart(2, '0');
    const el = document.getElementById('timer-display');
    if (el) el.textContent = `${m}:${s}`;
  },

  /* ── INSTRUCTIONS LOCK (15s) ── */
  startInstructionsTimer() {
    if (this.instructInterval) { clearInterval(this.instructInterval); this.instructInterval = null; }
    const btn   = document.getElementById('ready-btn');
    const fill  = document.getElementById('instruct-fill');
    const count = document.getElementById('instruct-count');
    if (!btn) return;
    if (reviewMode) {
      btn.disabled = false; btn.style.opacity = '1'; btn.style.cursor = 'pointer';
      btn.textContent = "✅ Got It — Let's Begin!";
      return;
    }
    btn.disabled = true;
    btn.style.opacity = '0.45';
    btn.style.cursor  = 'not-allowed';
    if (count) count.textContent = INSTRUCT_SECS;
    if (fill) {
      fill.style.transition = 'none';
      fill.style.width = '100%';
      requestAnimationFrame(() => requestAnimationFrame(() => {
        fill.style.transition = `width ${INSTRUCT_SECS}s linear`;
        fill.style.width = '0%';
      }));
    }
    let remaining = INSTRUCT_SECS;
    this.instructInterval = setInterval(() => {
      remaining--;
      if (count) count.textContent = remaining;
      if (remaining <= 0) {
        clearInterval(this.instructInterval);
        this.instructInterval = null;
        btn.disabled = false;
        btn.style.opacity = '1';
        btn.style.cursor  = 'pointer';
        btn.textContent   = "✅ Got It — Let's Begin!";
      }
    }, 1000);
  },

  /* ── READING LOCK TIMER (15s) ── */
  startReadTimer() {
    if (this.readInterval) { clearInterval(this.readInterval); this.readInterval = null; }
    const bar   = document.getElementById('reading-timer-bar');
    const fill  = document.getElementById('reading-fill');
    const count = document.getElementById('reading-count');

    if (reviewMode) {
      bar.classList.add('hidden');
      answerControls().forEach(b => lockControl(b, false));
      setTimeout(() => this._autoAnswer(), 300);
      return;
    }

    bar.classList.remove('hidden');
    count.textContent = READ_SECS;

    // Single CSS transition — truly smooth over full duration
    fill.style.transition = 'none';
    fill.style.width = '100%';
    requestAnimationFrame(() => requestAnimationFrame(() => {
      fill.style.transition = `width ${READ_SECS}s linear`;
      fill.style.width = '0%';
    }));

    answerControls().forEach(b => lockControl(b, true));

    let remaining = READ_SECS;
    this.readInterval = setInterval(() => {
      remaining--;
      count.textContent = remaining;
      if (remaining <= 0) {
        clearInterval(this.readInterval);
        this.readInterval = null;
        bar.classList.add('hidden');
        answerControls().forEach(b => lockControl(b, false));
        document.getElementById('confirm-btn').classList.remove('hidden');
      }
    }, 1000);
  },

  /* ── NEXT SOAK TIMER (8s) ── */
  startNextTimer() {
    if (this.nextInterval) { clearInterval(this.nextInterval); this.nextInterval = null; }
    const bar   = document.getElementById('next-timer-bar');
    const fill  = document.getElementById('next-fill');
    const count = document.getElementById('next-count');

    if (reviewMode) {
      bar.classList.add('hidden');
      if (reviewAutoRun) {
        setTimeout(() => this.nextQuestion(), 800);
      } else {
        document.getElementById('next-btn').classList.remove('hidden');
      }
      return;
    }

    bar.classList.remove('hidden');
    count.textContent = NEXT_SECS;

    // Single CSS transition — truly smooth over full duration
    fill.style.transition = 'none';
    fill.style.width = '100%';
    requestAnimationFrame(() => requestAnimationFrame(() => {
      fill.style.transition = `width ${NEXT_SECS}s linear`;
      fill.style.width = '0%';
    }));

    let remaining = NEXT_SECS;
    this.nextInterval = setInterval(() => {
      remaining--;
      count.textContent = remaining;
      if (remaining <= 0) {
        clearInterval(this.nextInterval);
        this.nextInterval = null;
        bar.classList.add('hidden');
        document.getElementById('next-btn').classList.remove('hidden');
      }
    }, 1000);
  },

  /* ── RENDER QUESTION ── */
  renderQuestion() {
    const q     = this.currentBank[this.currentIndex];
    const total = this.currentBank.length;

    document.getElementById('progress-text').textContent = `Question ${this.currentIndex + 1} of ${total}`;
    document.getElementById('score-text').textContent    = `${getFirstName(this.studentName)} · ${this.score}`;
    document.getElementById('progress-fill').style.width = `${(this.currentIndex / total) * 100}%`;
    if (TEACH) this._teachSync();   // the teacher's ◀ menu ▶ on a Try-it run

    this._renderStreak();

    // The question: the stem with its cue words bold; on a two-part question, the intro line exactly as the draft (and
    // the real test) has it; each part carries its own question in its block
    const qtEl = document.getElementById('question-text');
    qtEl.innerHTML = q.type === 'ebsr' ? esc(q.intro) : cue(q.q);

    // Reset feedback / buttons
    const fb = document.getElementById('feedback');
    fb.className = 'feedback-box';
    fb.style.display = 'none';
    fb.textContent = '';

    document.getElementById('confirm-btn').classList.add('hidden');
    document.getElementById('next-btn').classList.add('hidden');
    document.getElementById('next-timer-bar').classList.add('hidden');

    // Build the answer area for this kind of question
    this.selectedAnswer = null;
    this.ebsrSelections = null;
    this.multiSelections = null;
    this.gridPicks = null;
    this.questionLocked = false;
    const wrap = document.getElementById('answers');
    wrap.innerHTML = '';
    wrap.className = 'options-grid';
    const hintSlot = document.getElementById('hint-slot');
    hintSlot.innerHTML = '';

    let hint = null;
    if (q.type === 'ebsr') hint = this._renderEbsr(q, wrap);
    else {
      hint = this._hintEl(q);
      if (hint) hintSlot.appendChild(hint);
      if (q.type === 'ms')        this._renderMulti(q, wrap);
      else if (q.type === 'grid') this._renderGrid(q, wrap);
      else                        this._renderChoices(q, wrap, q.choices, null);
    }

    submitScorePartial();   // 📍 Right Now: a row at every question (Marcos 11/18), not every 5th
    this.saveProgress();
    this.startReadTimer();
    // 💡 THE REMINDER READS ITSELF (the Warm Up only): open on the screen and read aloud as the question appears
    if (hint) { const btn = hint.querySelector('.speak-btn'); setTimeout(() => { if (btn.isConnected && activeSpeakBtn !== btn) speakSpans(btn, hint.querySelector('.hint-text'), READ_RATE); }, 300); }
  },

  /* 💡 Reminder (Warm Up only): a box with its own 🔊, open from the start (never behind a button) */
  _hintEl(q) {
    if (!reminders(this.currentForm) || !q.hint) return null;
    const box = document.createElement('div');
    box.className = 'hint-box';
    box.innerHTML = `<button class="speak-btn" title="Read the reminder aloud">🔊</button><span class="hint-text"><span aria-hidden="true">💡</span> Reminder: ${esc(q.hint)}</span>`;
    const btn = box.querySelector('.speak-btn');
    btn.onclick = () => speakSpans(btn, box.querySelector('.hint-text'), READ_RATE);
    return box;
  },

  /* ── MULTIPLE CHOICE (and the rows of a pick-2 / pick-3) ──
     `part` is null for a plain item, or 'A' / 'B' inside a two-part question so the two blocks select independently.
     pick = a pick-2 / pick-3: a check box instead of a single pick (the Read Literary IAB's). Each button carries the
     choice's place in the DATA (data-idx), never its screen letter. */
  _renderChoices(q, wrap, choices, part, pick) {
    choices.forEach((text, i) => {
      const row = document.createElement('div');
      row.className = 'answer-row';

      const btn = document.createElement('button');
      btn.className = 'answer-btn' + (pick ? ' multi-choice' : '');
      btn.dataset.answer = text;
      btn.dataset.idx = String(dataIndexOf(this.currentForm, this.version, q.id, part, text));
      if (part) btn.dataset.part = part;
      if (pick) {
        btn.dataset.multi = '1';
        btn.setAttribute('role', 'checkbox');
        btn.setAttribute('aria-checked', 'false');
      }
      btn.innerHTML = `${pick ? '<span class="ms-box" aria-hidden="true"></span>' : ''}<strong>${'ABCDEF'[i]}.</strong>&nbsp;<span class="choice-text">${choiceHTML(text)}</span>`;
      btn.onclick = () => pick ? this._toggleMulti(text, btn, pick)
                       : part ? this._selectPartChoice(part, text, btn) : this._selectChoice(text, btn);

      const speakBtn = document.createElement('button');
      speakBtn.className = 'choice-speak-btn';
      speakBtn.textContent = '🔊';
      speakBtn.title = 'Read this choice aloud';
      speakBtn.onclick = e => {
        e.stopPropagation();
        speakSpans(speakBtn, btn.querySelector('.choice-text'), READ_RATE);
      };

      // Speaker sits to the LEFT of the text it reads
      row.appendChild(speakBtn);
      row.appendChild(btn);
      wrap.appendChild(row);
    });
  },

  /* ── TWO PARTS · PART A + PART B ──────────────────────
     Both parts render on one screen, the way SBAC shows them, and both must be answered before confirm. Each part is
     scored and reported on its own (his choice). The 💡 reminder (Warm Up) sits under Part A's question. Question 8's
     Part B is the talk's own sentences, in the order they are said. Returns the reminder. */
  _renderEbsr(q, wrap) {
    this.ebsrSelections = { A: null, B: null };
    wrap.className = 'options-grid ebsr-item';
    let hint = null;

    [['A', q.partA], ['B', q.partB]].forEach(([part, data]) => {
      const block = document.createElement('div');
      block.className = 'ebsr-part';
      block.dataset.part = part;

      const label = document.createElement('div');
      label.className = 'ebsr-label part-' + part;
      label.textContent = 'Part ' + part;
      block.appendChild(label);

      const qRow = document.createElement('div');
      qRow.className = 'ebsr-q-row';
      const qText = document.createElement('div');
      qText.className = 'ebsr-q';
      qText.innerHTML = cue(data.q);
      const qSpeak = document.createElement('button');
      qSpeak.className = 'speak-btn';
      qSpeak.textContent = '🔊';
      qSpeak.title = `Read Part ${part} aloud`;
      qSpeak.onclick = () => speakSpans(qSpeak, qText, READ_RATE);
      qRow.appendChild(qSpeak);
      qRow.appendChild(qText);
      block.appendChild(qRow);

      if (part === 'A') {
        hint = this._hintEl(q);
        if (hint) block.appendChild(hint);
      }

      const choiceWrap = document.createElement('div');
      choiceWrap.className = 'ebsr-choices';
      this._renderChoices(q, choiceWrap, data.choices, part);
      block.appendChild(choiceWrap);

      wrap.appendChild(block);
    });
    return hint;
  },

  /* ── CHOOSE TWO / CHOOSE THREE (type 'ms', from the Read Literary IAB) ──
     Same rows as multiple choice, with a check box instead of a single pick. The student can hold at most `pick`
     answers at a time, so "choose TWO" really means two. */
  _renderMulti(q, wrap) {
    this.multiSelections = [];
    wrap.className = 'options-grid multi-item';
    this._renderChoices(q, wrap, q.choices, null, q.pick);
    this._renderMultiCount(wrap, q.pick);
  },

  _renderMultiCount(wrap, pick) {
    const c = document.createElement('div');
    c.className = 'multi-count';
    c.id = 'multi-count';
    c.textContent = `Chosen: 0 of ${pick}`;
    wrap.appendChild(c);
  },

  _toggleMulti(text, el, pick) {
    if (this.questionLocked || el.classList.contains('locked-choice')) return;
    const sel = this.multiSelections || (this.multiSelections = []);
    const at = sel.indexOf(text);
    if (at >= 0) {
      sel.splice(at, 1);
    } else if (sel.length >= pick) {
      this._warn(`⚠️ You can choose only ${pick}. Tap one you already chose to unselect it first.`);
      return;
    } else {
      sel.push(text);
    }
    const on = sel.includes(text);
    el.classList.toggle('selected', on);
    el.setAttribute('aria-checked', on ? 'true' : 'false');
    const c = document.getElementById('multi-count');
    if (c) {
      c.textContent = `Chosen: ${sel.length} of ${pick}`;
      c.classList.toggle('done', sel.length === pick);
    }
  },

  /* ── A TABLE (type 'grid', from the Place Value FIAB): one button per column in each row; each row has its own 🔊.
     One pick per row; one point only when every row is right. Rows are never shuffled. ── */
  _renderGrid(q, wrap) {
    const cols = q.cols;
    this.gridPicks = q.rows.map(() => null);
    wrap.className = 'options-grid grid-item';
    const table = document.createElement('div');
    table.className = 'tf-grid';
    q.rows.forEach((r, i) => {
      const row = document.createElement('div');
      row.className = 'tf-row';
      row.dataset.row = String(i);
      const stmt = document.createElement('div');
      stmt.className = 'tf-statement';
      const label = document.createElement('span');
      label.className = 'tf-text' + (q.n === 4 ? ' tf-area' : '');
      label.id = `tf-text-${i}`;
      label.innerHTML = rich(r.text);
      const speakBtn = document.createElement('button');
      speakBtn.className = 'choice-speak-btn';
      speakBtn.textContent = '🔊';
      speakBtn.title = 'Read this row aloud';
      speakBtn.onclick = e => { e.stopPropagation(); speakSpans(speakBtn, label, READ_RATE); };
      const mark = document.createElement('span');
      mark.className = 'tf-mark';
      stmt.append(speakBtn, label, mark);
      const picks = document.createElement('div');
      picks.className = 'tf-picks';
      picks.setAttribute('role', 'group');
      picks.setAttribute('aria-labelledby', label.id);
      cols.forEach(col => {
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'grid-cell';
        cell.dataset.row = String(i);
        cell.dataset.val = col;
        cell.dataset.idx = String(dataIndexOf(this.currentForm, this.version, q.id, null, col));
        cell.textContent = col;
        cell.setAttribute('aria-pressed', 'false');
        cell.onclick = () => this._pickGrid(i, col, cell);
        picks.appendChild(cell);
      });
      row.append(stmt, picks);
      table.appendChild(row);
    });
    wrap.appendChild(table);
  },

  _pickGrid(i, val, cell) {
    if (this.questionLocked || cell.disabled || !this.gridPicks) return;
    this.gridPicks[i] = val;
    document.querySelectorAll(`#answers .grid-cell[data-row="${i}"]`).forEach(c => {
      const on = c === cell;
      c.classList.toggle('selected', on);
      c.setAttribute('aria-pressed', String(on));
    });
  },

  _selectChoice(text, btn) {
    if (this.questionLocked) return;
    document.querySelectorAll('.answer-btn').forEach(b => b.classList.remove('selected'));
    this.selectedAnswer = text;
    btn.classList.add('selected');
  },

  _selectPartChoice(part, text, btn) {
    if (this.questionLocked) return;
    document.querySelectorAll(`.answer-btn[data-part="${part}"]`).forEach(b => b.classList.remove('selected'));
    this.ebsrSelections[part] = text;
    btn.classList.add('selected');
  },

  _renderStreak() {
    const el = document.getElementById('streak-bar');
    if (this.streak >= 3) {
      el.textContent = '🔥'.repeat(Math.min(this.streak, 8)) + ` ${this.streak} in a row!`;
    } else {
      el.textContent = '';
    }
  },

  /* ── CONFIRM ANSWER ── */
  _warn(msg) {
    let el = document.getElementById('answer-warning');
    if (!el) {
      el = document.createElement('div');
      el.id = 'answer-warning';
      el.className = 'answer-warning';
      document.getElementById('answers').appendChild(el);
    }
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(this._warnTimer);
    this._warnTimer = setTimeout(() => el.classList.add('hidden'), 2600);
  },

  confirmAnswer() {
    const q = this.currentBank[this.currentIndex];
    if (this.questionLocked) return;
    const missBefore = this.missedQuestions.length;   // this question's misses come after (logAnswers)
    const idxOf = (part, pick) => dataIndexOf(this.currentForm, this.version, q.id, part, pick);

    let correct, pointsEarned = 0, sel;
    const picks = {};   // each scored part's pick: the choice's place in the data

    if (q.type === 'ms') {
      const chosen = this.multiSelections || [];
      if (chosen.length !== q.pick) {
        this._warn(`⚠️ Choose ${q.pick} answers before you confirm. You have ${chosen.length}.`);
        return;
      }
      // the picks in the DATA's order, never this student's screen order: the same words on every student's sheet row, and
      // the same feedback (one Ava recording) for the same picks, whatever order the choices had on the screen
      const dq = setOf(this.currentForm, this.version).items.find(x => x.id === q.id) || q;
      sel = dq.choices.filter(t => chosen.includes(t));
      const multiRight = sel.filter(t => q.answers.includes(t)).length;
      correct = multiRight === q.pick;
      pointsEarned = correct ? 1 : 0;   // ms: one point, only when every pick is right
      picks[q.id] = sel.map(t => idxOf('', t)).sort((a, b) => a - b);
      if (!correct) {
        this.missedQuestions.push({
          id: q.id, q: q.q, skill: skillFor(q, 0),
          yourAnswer: sel.join(' | '), pick: picks[q.id], correct: q.answers.join(' | '),
          explanation: sel.filter(t => !q.answers.includes(t)).map(t => whyOf(q, t)).join(' ')
        });
      }
    } else if (q.type === 'grid') {
      const rows = this.gridPicks || [];
      if (rows.length !== q.rows.length || rows.some(v => v == null)) {
        this._warn('⚠️ Pick a box in every row before you confirm.');
        return;
      }
      sel = rows.slice();
      const rowsRight = q.rows.filter((r, i) => sel[i] === r.answer).length;
      correct = rowsRight === q.rows.length;
      pointsEarned = correct ? 1 : 0;   // grid: one point, only when every row is right
      picks[q.id] = sel.map(v => idxOf(null, v));
      if (!correct) {
        this.missedQuestions.push({
          id: q.id, q: q.q, skill: skillFor(q, 0),
          yourAnswer: sel.join(' | '), pick: picks[q.id], correct: q.rows.map(r => r.answer).join(' | '),
          explanation: q.rows.filter((r, i) => sel[i] !== r.answer).map(r => r.why).join(' ')
        });
      }
    } else if (q.type === 'ebsr') {
      if (!this.ebsrSelections || !this.ebsrSelections.A || !this.ebsrSelections.B) {
        this._warn('⚠️ Answer both Part A and Part B before you confirm.');
        return;
      }
      sel = { A: this.ebsrSelections.A, B: this.ebsrSelections.B };
      const rightA = sel.A === q.partA.answer;
      const rightB = sel.B === q.partB.answer;
      pointsEarned = (rightA ? 1 : 0) + (rightB ? 1 : 0);
      correct      = rightA && rightB;
      picks[`${q.id}.A`] = idxOf('A', sel.A);
      picks[`${q.id}.B`] = idxOf('B', sel.B);

      [['A', q.partA, rightA, 0], ['B', q.partB, rightB, 1]].forEach(([part, data, right, idx]) => {
        if (right) return;
        this.missedQuestions.push({
          id: `${q.id}.${part}`,
          q: data.q,
          skill: skillFor(q, idx),
          yourAnswer: sel[part],
          pick: picks[`${q.id}.${part}`],
          correct: data.answer,
          explanation: whyOf(data, sel[part])
        });
      });
    } else {
      if (!this.selectedAnswer) return;
      sel = this.selectedAnswer;
      correct = sel === q.answer;
      pointsEarned = correct ? 1 : 0;
      picks[q.id] = idxOf('', sel);
      if (!correct) {
        this.missedQuestions.push({
          id: q.id, q: q.q, skill: skillFor(q, 0),
          yourAnswer: sel, pick: picks[q.id], correct: q.answer,
          explanation: whyOf(q, sel)
        });
      }
    }

    this.questionLocked = true;
    this.score += pointsEarned;
    this.picks = Object.assign({}, this.picks, picks);   // saved with the student's place (saveProgress)
    logAnswers(q, this.missedQuestions.slice(missBefore), picks);   // 📍 Right Now: a box per scored part
    this.streak = correct ? this.streak + 1 : 0;

    /* FEEDBACK AFTER EVERY QUESTION: ✅ or ❌, the right choice marked, the Why for each pick (the drafts give every
       choice and every table row one), and after a miss the right answer — then it reads itself aloud. */
    const kind   = feedbackKind(this.currentForm);   // 'why' | 'mark' | 'none'
    const whyOn  = kind === 'why';
    const markOn = kind !== 'none';

    // Freeze the item and mark it up: the right choice green ('why'); the student's pick green or red ('why', 'mark')
    answerControls().forEach(el => { el.disabled = true; });
    const markUp = (el, isRight, isPicked) => {
      if (whyOn && isRight) el.classList.add('correct');
      else if (markOn && isPicked) el.classList.add(isRight ? 'correct' : 'incorrect');
    };
    if (q.type === 'ms') {
      document.querySelectorAll('#answers [data-multi]').forEach(el => {
        el.classList.add('locked-choice');
        markUp(el, q.answers.includes(el.dataset.answer), sel.includes(el.dataset.answer));
      });
    } else if (q.type === 'grid') {
      q.rows.forEach((r, i) => {
        const ok = sel[i] === r.answer;
        document.querySelectorAll(`#answers .grid-cell[data-row="${i}"]`).forEach(cell => {
          if (cell.dataset.val === sel[i]) { if (markOn) cell.classList.add(ok ? 'correct' : 'incorrect'); }
          else if (whyOn && cell.dataset.val === r.answer) cell.classList.add('correct', 'key');   // the right one, shown
        });
        const line = document.querySelector(`#answers .tf-row[data-row="${i}"]`);
        if (line && markOn) {
          line.classList.add(ok ? 'row-right' : 'row-wrong');
          const mark = line.querySelector('.tf-mark');
          if (mark) { mark.textContent = ok ? '✅' : '❌'; mark.setAttribute('aria-label', ok ? 'right' : 'not right'); }
        }
      });
    } else if (q.type === 'ebsr') {
      [['A', q.partA], ['B', q.partB]].forEach(([part, data]) => {
        document.querySelectorAll(`.answer-btn[data-part="${part}"]`).forEach(btn =>
          markUp(btn, btn.dataset.answer === data.answer, btn.dataset.answer === sel[part]));
      });
    } else {
      document.querySelectorAll('.answer-btn').forEach(btn =>
        markUp(btn, btn.dataset.answer === q.answer, btn.dataset.answer === sel));
    }

    const partial = !correct && (q.type === 'ebsr' ? pointsEarned === 1
      : q.type === 'ms' ? sel.some(t => q.answers.includes(t))
        : q.type === 'grid' ? q.rows.some((r, i) => sel[i] === r.answer) : false);
    const fb = document.getElementById('feedback');
    fb.className = 'feedback-box ' + (kind === 'none' ? 'saved' : correct ? 'correct' : partial ? 'partial' : 'incorrect');
    fb.style.display = 'block';
    const html = feedbackHTML(q, sel, kind);

    // Feedback read-aloud button; the feedback reads itself (next-waits.js holds Next until the voice is done)
    const fbBody = document.createElement('div');
    fbBody.className = 'fb-body';
    fbBody.innerHTML = html;
    fb.innerHTML = '';
    let fbSpeakBtn = null;
    if (kind !== 'none') {
      fbSpeakBtn = document.createElement('button');
      fbSpeakBtn.className = 'speak-btn';
      fbSpeakBtn.id = 'fb-speak-btn';
      fbSpeakBtn.style.cssText = 'float:left;margin:0 10px 4px 0;';
      fbSpeakBtn.textContent = '🔊';
      fbSpeakBtn.title = 'Read this aloud';
      fbSpeakBtn.onclick = () => speakSpans(fbSpeakBtn, fbBody, READ_RATE);
      fb.appendChild(fbSpeakBtn);
    }
    fb.appendChild(fbBody);

    document.getElementById('confirm-btn').classList.add('hidden');
    document.getElementById('score-text').textContent = `${getFirstName(this.studentName)} · ${this.score}`;
    this._renderStreak();
    this.saveProgress();
    this.startNextTimer();
    if (fbSpeakBtn) { stopActiveSpeech(); speakSpans(fbSpeakBtn, fbBody, READ_RATE); }
  },

  /* ── NEXT QUESTION ── */
  nextQuestion() {
    stopActiveSpeech();
    this.currentIndex++;
    // The answered item is behind us now. Left set, a save during the next talk screen (30-second tick, tab hidden,
    // page closed) would record currentIndex + 1 and the resume would skip that talk's first item.
    this.questionLocked = false;
    if (this.currentIndex >= this.currentBank.length) {
      this._finishSession();
    } else {
      this._enterQuestion();
    }
  },

  /* ── FINISH SESSION ── */
  _finishSession() {
    this.finishedAt = new Date().toISOString(); logEvent('finish');
    this.stopTimerEngine();
    localStorage.removeItem(STORAGE_KEY);
    Notes.clearRun();   // the try's notes go with the try
    Player.reset();

    const total = bankPoints(this.currentBank);
    const pct   = Math.round((this.score / total) * 100);
    const date  = new Date();

    const scores   = JSON.parse(localStorage.getItem(SCORES_KEY) || '[]');
    const attemptNum = this.currentAttemptNum || 1;

    if (!reviewMode && !SHARE_MODE) {   // a visitor's score is never saved, so no attempt lock ever starts
      scores.push({
        name:    this.studentName,
        form:    this.currentForm,
        version: (this.version || 0) + 1,
        retake:  !!this.isRetake,
        attempt: attemptNum,
        score:   this.score,
        total,
        pct,
        elapsed: this.timerSeconds,
        date:    date.toLocaleDateString(),
        time:    date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        done:    true
      });
      localStorage.setItem(SCORES_KEY, JSON.stringify(scores));
    }

    submitScoreFinal();

    let letter = 'F', msg = "Let's practice more! 📚";
    if (pct === 100) { letter = 'A+'; msg = "⭐ PERFECT SCORE! ⭐"; }
    else if (pct >= 90) { letter = 'A'; msg = "Outstanding Work! 🌟"; }
    else if (pct >= 80) { letter = 'B'; msg = "Great Job! 👏"; }
    else if (pct >= 70) { letter = 'C'; msg = "Good Effort! 💪"; }
    else if (pct >= 60) { letter = 'D'; msg = "Keep Practicing! 🔄"; }

    this.show('end-screen');

    const partName = `${FORM_NAMES[this.currentForm]}${retakeTag(this.currentForm)}`;
    document.getElementById('end-title').textContent = `🎉 ${partName} Complete!`;
    document.getElementById('final-score-sub').textContent = SHARE_MODE
      ? `${partName} · Guest view — this score was not saved`
      : `${partName} · Try ${attemptNum} · ${this.studentName}`;
    // what opens next (the gates): the Warm Up → the Review → Test A, at 70% of the points
    const nextNote = document.getElementById('final-next');
    const opens = { W: 'the Review', R: 'Test A' }[this.currentForm];
    nextNote.textContent = SHARE_MODE || !opens ? '' : pct >= PASS_PCT
      ? `🔓 ${score70(this.score, total)} — ${opens} is open!`
      : `Get ${Math.ceil(PASS_PCT / 100 * total)} of ${total} to open ${opens}. You can try again.`;
    nextNote.classList.toggle('hidden', !nextNote.textContent);
    document.getElementById('final-msg').textContent = msg;

    const pctEl = document.getElementById('final-percent');
    pctEl.innerHTML = `${this.score}/${total}<br><small style="font-size:0.5em;color:${pct>=70?'var(--correct)':'var(--danger)'};">${pct}% · ${letter}</small>`;
    setTimeout(() => pctEl.classList.add('revealed'), 50);

    // ── Skills to reteach — grouped, most-missed first ──
    const skillSec = document.getElementById('skill-section');
    if (skillSec) {
      const breakdown = skillBreakdown(this.missedQuestions);
      if (breakdown.length) {
        const worst = breakdown[0].count;
        skillSec.classList.remove('hidden');
        document.getElementById('skill-items').innerHTML = breakdown.map(s => {
          const pctWidth = Math.round((s.count / worst) * 100);
          return `<div class="skill-row">
            <div class="skill-name">${esc(s.skill)}</div>
            <div class="skill-bar-wrap"><div class="skill-bar" style="width:${pctWidth}%"></div></div>
            <div class="skill-count">${s.count} missed</div>
          </div>`;
        }).join('');
      } else {
        skillSec.classList.add('hidden');
      }
    }

    const missedSec = document.getElementById('missed-section');
    if (this.missedQuestions.length) {
      missedSec.classList.remove('hidden');
      document.getElementById('missed-items').innerHTML =
        this.missedQuestions.map(m =>
          `<div class="missed-item">
            <div class="mi-label">${esc(m.id)}${m.skill ? ` · <span class="mi-skill">${esc(m.skill)}</span>` : ''}</div>
            <div style="margin:3px 0;">${cue(m.q)}</div>
            <div>Your answer: <span style="color:var(--danger);">${choiceHTML(String(m.yourAnswer).replace(/ \| /g, ' / '))}</span></div>
            <div>✅ Correct: <strong style="color:var(--correct);">${choiceHTML(String(m.correct).replace(/ \| /g, ' / '))}</strong></div>
            ${m.explanation ? `<div style="margin-top:5px;font-size:0.85rem;color:#555;font-style:italic;">💡 ${esc(m.explanation)}</div>` : ''}
          </div>`
        ).join('');
    } else {
      missedSec.classList.add('hidden');
    }

    if (pct >= 70) startConfetti(pct);
  },

  /* ── SPEAK QUESTION ── */
  speakQuestion() {
    const qBtn = document.getElementById('speak-q-btn');
    speakSpans(qBtn, document.getElementById('question-text'), READ_RATE);
  },

  /* ── SCORES ── */
  showScores(autoShow = false) {
    this.show('scoreboard-screen');
    const teacherBtns = document.getElementById('teacher-score-btns');
    if (teacherBtns) teacherBtns.style.display = this.studentName === 'Mr. O (Teacher)' ? 'flex' : 'none';
    if (!reviewMode) this._startScoreLock(autoShow ? 60 : 0);

    const all    = JSON.parse(localStorage.getItem(SCORES_KEY) || '[]');
    const listEl = document.getElementById('score-list');
    const noEl   = document.getElementById('no-scores-msg');

    if (!all.length) {
      listEl.innerHTML = '';
      noEl.style.display = 'block';
      return;
    }
    noEl.style.display = 'none';

    const forms = FORMS;
    // a student sees their own tries; Mr. O sees everyone's on this computer
    const mine = this.studentName === 'Mr. O (Teacher)' ? all : all.filter(s => s.name === this.studentName);

    const summaryCards = forms.map(form => {
      const best = mine.filter(s => s.form === form && s.done)
        .reduce((b, r) => (!b || r.pct > b.pct) ? r : b, null);
      if (!best) {
        return `<div class="sb-summary-card">
          <div class="sb-summary-label">${FORM_NAMES[form]}</div>
          <div class="sb-summary-grade" style="color:#ccc;">—</div>
          <div class="sb-summary-score" style="color:#aaa;">Not yet completed</div>
        </div>`;
      }
      const grade = letterGrade(best.pct);
      const gc = best.pct>=90?'#27ae60':best.pct>=80?'#2980b9':best.pct>=70?'#f39c12':best.pct>=60?'#e67e22':'#e74c3c';
      return `<div class="sb-summary-card">
        <div class="sb-summary-label">${FORM_NAMES[form]}</div>
        <div class="sb-summary-grade" style="color:${gc};">${grade}</div>
        <div class="sb-summary-score">${best.score}/${best.total} · ${best.pct}%</div>
        <div class="sb-summary-attempt">Best of ${mine.filter(s=>s.form===form&&s.done).length} tr${mine.filter(s=>s.form===form&&s.done).length === 1 ? 'y' : 'ies'}</div>
      </div>`;
    }).join('');

    const details = forms.map(form => {
      const rows = mine.filter(s => s.form === form && s.done);
      if (!rows.length) return '';
      return `<h3 style="color:var(--primary);margin:22px 0 8px;border-bottom:2px solid #e0e0e0;padding-bottom:6px;">${FORM_NAMES[form]}</h3>
        <table class="scoreboard-table">
          <thead><tr><th>Try</th>${versionCount(form) > 1 ? '<th>Take</th>' : ''}<th>Score</th><th>%</th><th>Grade</th><th>Time</th><th>Date</th></tr></thead>
          <tbody>${rows.map(r => {
            const grade = letterGrade(r.pct);
            const cls   = r.pct>=90?'score-good':r.pct>=70?'score-ok':'score-bad';
            return `<tr>
              <td>${r.attempt || 1}${r.retake ? ' (Retake)' : ''}</td>
              ${versionCount(form) > 1 ? `<td>${r.version || 1}</td>` : ''}
              <td>${r.score}/${r.total}</td>
              <td class="${cls}">${r.pct}%</td>
              <td class="${cls}" style="font-weight:800;">${grade}</td>
              <td>${r.time||'—'}</td>
              <td>${r.date}</td>
            </tr>`;
          }).join('')}</tbody>
        </table>`;
    }).join('');

    listEl.innerHTML = `
      <div style="margin-bottom:6px;font-size:0.8rem;font-weight:700;color:#888;text-transform:uppercase;letter-spacing:1px;">Your Best Scores</div>
      <div class="sb-summary-row">${summaryCards}</div>
      <div style="margin-top:24px;">${details}</div>`;
  },

  _startScoreLock(secs) {
    const bar     = document.getElementById('sb-lock-bar');
    const fill    = document.getElementById('sb-lock-fill');
    const count   = document.getElementById('sb-lock-count');
    const buttons = document.querySelectorAll('#scoreboard-screen button:not(#sb-lock-bar button)');
    if (!secs || secs <= 0) { if (bar) bar.classList.add('hidden'); return; }
    bar.classList.remove('hidden');
    fill.style.width = '100%';
    count.textContent = secs;
    buttons.forEach(b => { b.disabled = true; b.style.opacity = '0.4'; });
    let remaining = secs;
    const iv = setInterval(() => {
      remaining--;
      count.textContent = remaining;
      fill.style.width = (remaining / secs * 100) + '%';
      if (remaining <= 0) unlock();
    }, 1000);
    const unlock = () => {   // the lock's end — and ⏩ Skip the wait on a Try-it run
      clearInterval(iv);
      if (this._scoreUnlock === unlock) this._scoreUnlock = null;
      bar.classList.add('hidden');
      buttons.forEach(b => { b.disabled = false; b.style.opacity = '1'; });
    };
    this._scoreUnlock = unlock;
  },

  clearScores() {
    const panel = document.getElementById('clear-confirm-panel');
    panel.classList.remove('hidden');
    document.getElementById('clear-pin-input').value = '';
    document.getElementById('clear-pin-error').textContent = '';
    setTimeout(() => document.getElementById('clear-pin-input').focus(), 80);
  },

  confirmClearScores() {
    const pin = document.getElementById('clear-pin-input').value.trim();
    if (pin === '9377') {
      localStorage.removeItem(SCORES_KEY);
      document.getElementById('clear-confirm-panel').classList.add('hidden');
      this.showScores();
    } else {
      document.getElementById('clear-pin-error').textContent = '❌ Incorrect PIN. Try again.';
      document.getElementById('clear-pin-input').value = '';
      document.getElementById('clear-pin-input').focus();
    }
  },

  cancelClearScores() {
    document.getElementById('clear-confirm-panel').classList.add('hidden');
  },

  printResults() {
    const all = JSON.parse(localStorage.getItem(SCORES_KEY) || '[]');
    if (!all.length) { alert('No scores to print yet!'); return; }
    const rows = FORMS.flatMap(form =>
      all.filter(s => s.form === form).map(r => {
        const cc  = r.pct >= 80 ? 'good' : r.pct >= 60 ? 'ok' : 'bad';
        return `<tr>
          <td>${esc(r.name||'—')}</td>
          <td>${FORM_NAMES[form]}${r.retake ? ' — Retake' : ''}${versionCount(form) > 1 ? ' · Take ' + (r.version || 1) : ''}</td>
          <td>Try ${r.attempt || 1}</td>
          <td>${r.score}/${r.total}</td>
          <td class="${cc}">${r.pct}%</td>
          <td>${r.time||'—'}</td>
          <td>${r.date}</td>
        </tr>`;
      })
    ).join('');
    const html = `<html><head><title>${SITE_TITLE} · Score Report</title>
      <style>body{font-family:Arial;padding:20px;}h2{color:#6b21a8;}
      table{width:100%;border-collapse:collapse;margin-top:12px;}
      th,td{border:1px solid #ccc;padding:8px 12px;text-align:center;}
      th{background:#6b21a8;color:white;}
      .good{color:green;font-weight:bold;}.ok{color:orange;font-weight:bold;}.bad{color:red;font-weight:bold;}</style>
      </head><body>
      <h2>🎧 ${SITE_TITLE} · Score Report</h2>
      <p>Smarter Balanced FIAB Practice · Listen/Interpret · ${STANDARD} · Mr. O's 4th Grade · Printed: ${new Date().toLocaleString()}</p>
      <table><tr><th>Name</th><th>Part</th><th>Try</th><th>Score</th><th>%</th><th>Time</th><th>Date</th></tr>${rows}</table>
      </body></html>`;
    const w = window.open('', '_blank');
    w.document.write(html); w.document.close(); w.print();
  },

  /* ── END SCREEN ACTIONS ── */
  tryAgain() {
    stopConfetti();
    this.timerSeconds = 0;
    this.show('start-screen');
    document.getElementById('welcome-panel').classList.add('hidden');
    document.getElementById('student-login-panel').classList.remove('hidden');
    applyFormLocks(this.studentName);
    this.checkResume();
  },

  /* Marcos 10/14: "Back to …" keeps a signed-in student signed in; only Sign Out starts over. */
  backToMenu() {
    if (!this.studentName) { this.restart(); return; }
    this.tryAgain();
  },

  restart() {
    stopConfetti();
    this.stopTimerEngine();
    this.timerSeconds   = 0;
    this.studentName    = '';
    loggedInName        = '';
    unlockedForms       = new Set();
    retakeFor           = '';
    document.getElementById('name-select').value = '';
    document.getElementById('student-pin').value = '';
    document.getElementById('pin-section').classList.add('hidden');
    document.getElementById('form-select-section').classList.add('hidden');
    document.getElementById('resume-container').classList.add('hidden');
    document.getElementById('login-error').textContent = '';
    const loginCard = document.getElementById('login-step-card');
    if (loginCard) loginCard.classList.remove('hidden');
    this.show('start-screen');
    document.getElementById('welcome-panel').classList.remove('hidden');
    document.getElementById('student-login-panel').classList.add('hidden');
  },

  /* ── GLOBAL PIN MODAL ── */
  showPinModal(title, msg, onSuccess) {
    pinModalCallback = onSuccess;
    document.getElementById('pin-modal-title').textContent = title;
    document.getElementById('pin-modal-msg').textContent   = msg;
    document.getElementById('pin-modal-input').value       = '';
    document.getElementById('pin-modal-error').textContent = '';
    document.getElementById('pin-modal').classList.remove('hidden');
    setTimeout(() => document.getElementById('pin-modal-input').focus(), 80);
  },

  confirmPinModal() {
    const pin = document.getElementById('pin-modal-input').value.trim();
    if (pin === '9377') {
      document.getElementById('pin-modal').classList.add('hidden');
      const cb = pinModalCallback;
      pinModalCallback = null;
      if (cb) cb();
    } else {
      document.getElementById('pin-modal-error').textContent = '❌ Incorrect PIN. Try again.';
      document.getElementById('pin-modal-input').value = '';
      document.getElementById('pin-modal-input').focus();
    }
  },

  cancelPinModal() {
    document.getElementById('pin-modal').classList.add('hidden');
    pinModalCallback = null;
  }
};

/* ── LEAVING ENDS THE READ-ALOUD (and pauses the talk) ──────────────────────
   Marcos 10/23 (the QPS hub): "if I leave I still hear the read aloud". Another tab or leaving the site ends everything
   being read and pauses the talk. */
function hushReadAloud() {
  introToken++; clearTimeout(introTimer);
  stopActiveSpeech();
  Player.pause();
}
window.addEventListener('pagehide', hushReadAloud);
document.addEventListener('visibilitychange', () => { if (document.hidden) hushReadAloud(); });

/* ── VISIBILITY / UNLOAD ─────────────────────────────── */
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (!app.timerOn) return;
    tabSwitchCount++;
    logEvent('leave');
    app.stopTimerEngine();
    app.saveProgress();
    if (app.instructInterval) { clearInterval(app.instructInterval); }
    if (app.readInterval)     { clearInterval(app.readInterval); app.readInterval = null; app._readLockPaused = true; }
    app._wasTimerRunning = true;
  } else {
    if (!app._wasTimerRunning) return;
    app._wasTimerRunning = false;
    logEvent('return');
    const warnBanner = document.getElementById('tab-warning-banner');
    if (warnBanner) warnBanner.classList.remove('hidden');
    app.stopTimerEngine();
    app.timerInterval = setInterval(() => {
      app.timerSeconds++;
      app._tickTimer();
      if (app.timerSeconds % 30 === 0) app.saveProgress();
    }, 1000);
    app.timerOn = true;
    // The read lock stopped while the page was hidden; start it over so the answers unlock again.
    if (app._readLockPaused) { app._readLockPaused = false; app.startReadTimer(); }
  }
});

window.addEventListener('beforeunload', () => {
  if (app.timerOn) logEvent('close');
  if (app.timerOn) app.saveProgress();
});

/* ── CONFETTI ────────────────────────────────────────── */
const canvas = document.getElementById('confetti-canvas');
const ctx    = canvas.getContext('2d');
let particles = [], animId = null;

function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
window.addEventListener('resize', resize); resize();

function startConfetti(pct) {
  particles = [];
  let count, cols;
  if (pct === 100) {
    count = 300;
    cols = ['#FFD700','#FFA500','#FFFACD','#f39c12','#ffffff','#FFD700'];
  } else if (pct >= 90) {
    count = 220;
    cols = ['#6b21a8','#9b59b6','#2ecc71','#3498db','#e67e22','#e74c3c','#FFD700'];
  } else if (pct >= 80) {
    count = 160;
    cols = ['#6b21a8','#9b59b6','#2ecc71','#3498db','#e74c3c','#f39c12'];
  } else {
    count = 80;
    cols = ['#6b21a8','#9b59b6','#7f8c8d','#95a5a6','#bdc3c7'];
  }
  for (let i = 0; i < count; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height - canvas.height,
      c: cols[~~(Math.random() * cols.length)],
      s: Math.random() * 5 + 3,
      d: Math.random() * 5 + 2,
      r: Math.random() * Math.PI * 2
    });
  }
  animateConfetti();
}

function animateConfetti() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles.forEach(p => {
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r += 0.05);
    ctx.fillStyle = p.c; ctx.fillRect(-p.s/2, -p.s/2, p.s, p.s);
    ctx.restore();
    p.y += p.d; p.x += Math.sin(p.r) * 1.5;
    if (p.y > canvas.height) { p.y = -10; p.x = Math.random() * canvas.width; }
  });
  animId = requestAnimationFrame(animateConfetti);
}

function stopConfetti() {
  if (animId) cancelAnimationFrame(animId);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  animId = null;
}

/* ── BOOT ────────────────────────────────────────────── */
document.title = SITE_TITLE;
fillCounts();
app.init();
if (TEACH) app._teachReady();                                              // a Try-it link from the Teacher screen
else if (location.hash === '#teacher' && teacherUnlocked()) app.openTeacher();   // ← Teacher screen from a Try-it run

/* ── CLOSED-TO-STUDENTS LOCK ────────────────────────── */
(function applyReviewLock() {
  if (ANY_OPEN || SHARE_MODE) return;
  const btn = document.querySelector('.lgs-btn');
  if (!btn) return;
  btn.disabled = true;
  btn.classList.add('locked');
  btn.textContent = '🔒 Not Open Yet';
  const note = document.createElement('p');
  note.className = 'locked-note';
  note.textContent = "Mr. O will let you know when this review is ready!";
  btn.insertAdjacentElement('afterend', note);
})();

/* ── A KEY ON A HIDDEN BUTTON DOES NOTHING (10/27/2026) ──
   After a tap the keyboard stays on that button, even once it is hidden, so Enter or Space pressed it again: a right
   answer counted twice and Next skipped a question. Enter and Space on a button that is hidden or turned off are ignored. */
['keydown', 'keyup'].forEach(type => document.addEventListener(type, e => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  const el = document.activeElement;
  if (el && el.tagName === 'BUTTON' && (el.disabled || !el.getClientRects().length)) {
    e.preventDefault();
    e.stopPropagation();
  }
}, true));

/* ── PICK UP ON ANY COMPUTER (Marcos 11/12) — spot-sync.js (the same file on every site) keeps a copy of this site's save
   (STORAGE_KEY) on the sheet. 📝 My notes are NOT in that save (NOTES_KEY): they never leave the computer. */
if (window.SpotSync) SpotSync.init({
  site: 'sbac-listening-fiab-review', key: STORAGE_KEY, url: SHEET_URL, app,
  who: () => loggedInName,
  skip: () => SHARE_MODE || reviewMode,
  // a save of these questions only: one from before the words changed is never brought back
  usable: s => Array.isArray(s.currentBank) && s.currentBank.length > 0 && saveIsCurrent(s),
  // finished parts follow the student too
  records: [{ key: SCORES_KEY }],
  refresh: name => applyFormLocks(name)
});

/* ── TESTS ARE TAKEN AT SCHOOL (Marcos 11/12/2026) ──
   school-clock.js says whether it is the school day: Monday–Friday, 8:40 AM–3:10 PM (12:50 PM on early-dismissal days),
   by the clock of the site's own address. Outside it Test A and Test B (and their retakes) are shut — each button reads
   "At school only" — and a test started at school waits for the next school day (its Resume button is shut, with a
   note). The Warm Up and the Review stay open at home. The guest view (?share=), Try it and Teacher Access are never shut. */
const SCHOOL_NOTE = 'You finish the test at school. It opens on school days from 8:40 to 3:10.';
function atSchoolNow() { return !window.SchoolClock || SchoolClock.atSchool(); }
function schoolOnly(form) { return !SHARE_MODE && isTest(form) && testFlag(form) && !atSchoolNow(); }
// The "Welcome back" box: a saved TEST outside the school day — Resume shut, a note under it
function markSchoolResume() {
  const rc = document.getElementById('resume-container');
  const btn = rc && rc.querySelector('.resume-btn');
  if (!btn) return;
  let data = null;
  try { data = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); } catch (e) { data = null; }
  const shut = !!data && !rc.classList.contains('hidden') && schoolOnly(data.currentForm);
  btn.disabled = shut;
  btn.classList.toggle('locked', shut);
  let note = document.getElementById('resume-school-note');
  if (shut && !note) {
    note = document.createElement('p');
    note.id = 'resume-school-note';
    note.className = 'locked-note';
    note.textContent = '🏫 ' + SCHOOL_NOTE;
    btn.insertAdjacentElement('afterend', note);
  } else if (!shut && note) note.remove();
}
function applySchoolLock() {
  if (loggedInName && !SHARE_MODE) applyFormLocks(loggedInName);
  markSchoolResume();
}
if (window.SchoolClock) SchoolClock.whenKnown(applySchoolLock);
setInterval(applySchoolLock, 30000);

/* the teacher/admin guest link (share.js, Marcos 11/13): its 🧑‍🏫 Teacher / admin guest button opens the Teacher screen, no PIN */
if (window.SHARE_TEACHER) window.SHARE_OPEN_TEACHER = () => app.openTeacher();
