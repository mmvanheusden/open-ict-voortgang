/* Open ICT - model, opslag en het rekenwerk achter de semestereisen.
   Bewust los van de rendering, zodat de Android-versie dezelfde opzet kan volgen. */

const STORAGE_KEY = "open-ict-pwa-state-v2";
const LEGACY_KEY = "open-ict-pwa-state-v1";

/* ---------- vaste gegevens ---------- */

// De LEF-niveaus hebben namen, geen nummers: die staan erbij zodat je niet hoeft te onthouden
// wat "niveau 2" ook alweer betekende.
const LEVELS = [
  { value: -1, short: "Start", label: "Startniveau", blurb: "je begint hieraan" },
  { value: 1, short: "N1", label: "Niveau 1", blurb: "taakgericht" },
  { value: 2, short: "N2", label: "Niveau 2", blurb: "probleemgericht" },
  { value: 3, short: "N3", label: "Niveau 3", blurb: "situatiegericht" },
  { value: 4, short: "N4", label: "Niveau 4", blurb: "professiegericht" }
];

const TASK_LEVELS = LEVELS.filter((level) => level.value > 0);

const SKILLS = [
  { code: "OC", name: "Overzicht creeren", group: "product" },
  { code: "KO", name: "Kritisch oordelen", group: "product" },
  { code: "JO", name: "Juiste kennis ontwikkelen", group: "product" },
  { code: "KP", name: "Kwalitatief product maken", group: "product" },
  { code: "PL", name: "Plannen", group: "sociaal" },
  { code: "BD", name: "Boodschap delen", group: "sociaal" },
  { code: "SW", name: "Samenwerken", group: "sociaal" },
  { code: "FO", name: "Flexibel opstellen", group: "vorming" },
  { code: "PH", name: "Pro-actief handelen", group: "vorming" },
  { code: "RE", name: "Reflecteren", group: "vorming" }
];

// De drie LEF-categorieen. De app kleurde ze al, maar noemde ze nergens.
const SKILL_GROUPS = [
  { id: "product", label: "Product", note: "wat je oplevert" },
  { id: "sociaal", label: "Sociaal", note: "hoe je samenwerkt" },
  { id: "vorming", label: "Persoonlijke vorming", note: "hoe je jezelf stuurt" }
];

// HBO-i: vijf architectuurlagen maal vijf activiteiten is 25 beroepstaken.
const LAYERS = [
  { id: "GI", name: "Gebruikersinteractie" },
  { id: "OP", name: "Organisatieprocessen" },
  { id: "IN", name: "Infrastructuur" },
  { id: "SO", name: "Software" },
  { id: "HW", name: "Hardware interfacing" }
];

const ACTIVITIES = [
  { id: "AN", name: "Analyseren" },
  { id: "AD", name: "Adviseren" },
  { id: "ON", name: "Ontwerpen" },
  { id: "RE", name: "Realiseren" },
  { id: "MC", name: "Manage & Control" }
];

const SEMESTERS = [
  {
    id: "1-sem-1", title: "Jaar 1 - Semester 1", course: "Open Propedeuse Prod & Dev. 1",
    targetLevel: "Taak (niveau 1)",
    skillRule: "4 van 10 op niveau 1", skillTiers: [{ level: 1, count: 4 }],
    hboRule: "Nog geen HBO-i-eis", hboTiers: null,
    kpmRule: "Nog geen KPM-eis", kpmTiers: null
  },
  {
    id: "1-sem-2", title: "Jaar 1 - Semester 2", course: "Open Propedeuse Prod & Dev. 2",
    targetLevel: "Taak (niveau 1)",
    skillRule: "8 van 10 op niveau 1", skillTiers: [{ level: 1, count: 8 }],
    hboRule: "4 op niveau 1", hboTiers: [{ level: 1, count: 4 }],
    kpmRule: "Minimaal KPM op niveau 1", kpmTiers: [{ level: 1, count: 1 }]
  },
  {
    id: "2-sem-1", title: "Jaar 2 - Semester 1", course: "Open Projecten 1 met beroepsrol",
    targetLevel: "Probleem (niveau 2)",
    skillRule: "4 op niveau 2 en 6 op niveau 1", skillTiers: [{ level: 2, count: 4 }, { level: 1, count: 6 }],
    hboRule: "6 op niveau 1", hboTiers: [{ level: 1, count: 6 }],
    kpmRule: "Minimaal KPM op niveau 1", kpmTiers: [{ level: 1, count: 1 }]
  },
  {
    id: "2-sem-2", title: "Jaar 2 - Semester 2", course: "Open Projecten 2 met beroepsrol",
    targetLevel: "Probleem (niveau 2)",
    skillRule: "8 op niveau 2 en 2 op niveau 1", skillTiers: [{ level: 2, count: 8 }, { level: 1, count: 2 }],
    hboRule: "4 op niveau 2 en 2 op niveau 1", hboTiers: [{ level: 2, count: 4 }, { level: 1, count: 2 }],
    kpmRule: "Minimaal KPM op niveau 2", kpmTiers: [{ level: 2, count: 1 }]
  },
  {
    id: "3-innovation-1", title: "Jaar 3", course: "Open Innovation 1 met beroepsrol",
    targetLevel: "Situatie (niveau 3)",
    skillRule: "3 op niveau 3 en 7 op niveau 2", skillTiers: [{ level: 3, count: 3 }, { level: 2, count: 7 }],
    hboRule: "1 op niveau 3 en 4 op niveau 2", hboTiers: [{ level: 3, count: 1 }, { level: 2, count: 4 }],
    kpmRule: "Minimaal KPM op niveau 2", kpmTiers: [{ level: 2, count: 1 }]
  },
  {
    id: "3-4-innovation-2", title: "Jaar 3 of 4", course: "Open Innovation 2 met beroepsrol",
    targetLevel: "Situatie (niveau 3)",
    skillRule: "4 op niveau 3 en 6 op niveau 2", skillTiers: [{ level: 3, count: 4 }, { level: 2, count: 6 }],
    hboRule: "2 op niveau 3 en 4 op niveau 2", hboTiers: [{ level: 3, count: 2 }, { level: 2, count: 4 }],
    kpmRule: "Minimaal KPM op niveau 2", kpmTiers: [{ level: 2, count: 1 }]
  },
  {
    id: "3-4-innovation-3", title: "Jaar 3 of 4", course: "Open Innovation 3 + beroepsrol",
    targetLevel: "Situatie (niveau 3)",
    skillRule: "5 op niveau 3 en 5 op niveau 2", skillTiers: [{ level: 3, count: 5 }, { level: 2, count: 5 }],
    hboRule: "2 op niveau 3 en 4 op niveau 2", hboTiers: [{ level: 3, count: 2 }, { level: 2, count: 4 }],
    kpmRule: "Minimaal KPM op niveau 2", kpmTiers: [{ level: 2, count: 1 }]
  },
  {
    id: "4-sem-2", title: "Jaar 4 - Semester 2", course: "Afstuderen",
    targetLevel: "Afstuderen",
    skillRule: "Geen vaste LEF-eis, beoordeling via het assessment", skillTiers: null,
    hboRule: "1 op niveau 3 en 1 op niveau 2", hboTiers: [{ level: 3, count: 1 }, { level: 2, count: 1 }],
    kpmRule: "BOKSA", kpmTiers: null
  }
];

const TRACKS = [
  { id: "skills", label: "Vaardigheden", short: "Vaardigheden" },
  { id: "tasks", label: "Beroepstaken", short: "Beroepstaken" },
  { id: "kpm", label: "KPM", short: "KPM" }
];

/* ---------- opslag ---------- */

function emptySemester() {
  return { skills: {}, tasks: {}, kpm: [] };
}

function blankState() {
  return { selectedSemesterId: "", hideDone: false, theme: "system", progress: {} };
}

// v1 bewaarde de vaardigheden direct onder het semester; v2 zet ze onder .skills
// zodat beroepstaken en KPM ernaast passen.
function migrate(parsed) {
  const state = Object.assign(blankState(), {
    selectedSemesterId: parsed.selectedSemesterId || "",
    hideDone: !!parsed.hideDone,
    theme: parsed.theme || "system",
    progress: {}
  });
  const codes = SKILLS.map((skill) => skill.code);
  for (const [semesterId, stored] of Object.entries(parsed.progress || {})) {
    const semester = emptySemester();
    if (stored && (stored.skills || stored.tasks || stored.kpm)) {
      semester.skills = stored.skills || {};
      semester.tasks = stored.tasks || {};
      semester.kpm = Array.isArray(stored.kpm) ? stored.kpm : [];
    } else {
      for (const [key, value] of Object.entries(stored || {})) {
        if (codes.includes(key)) semester.skills[key] = value;
      }
    }
    state.progress[semesterId] = semester;
  }
  return state;
}

function readStored() {
  try {
    const current = localStorage.getItem(STORAGE_KEY);
    if (current) return migrate(JSON.parse(current));
    const legacy = localStorage.getItem(LEGACY_KEY);
    if (legacy) return migrate(JSON.parse(legacy));
  } catch {
    /* onleesbare opslag: liever leeg beginnen dan vastlopen */
  }
  return blankState();
}

let state = readStored();

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

/* ---------- toegang tot voortgang ---------- */

function currentSemester() {
  return SEMESTERS.find((semester) => semester.id === state.selectedSemesterId) || SEMESTERS[0];
}

function semesterData(semesterId = currentSemester().id) {
  if (!state.progress[semesterId]) state.progress[semesterId] = emptySemester();
  const data = state.progress[semesterId];
  data.skills ||= {};
  data.tasks ||= {};
  data.kpm ||= [];
  return data;
}

function skillProgress(code) {
  const skills = semesterData().skills;
  if (!skills[code]) skills[code] = { rounds: [{ level: 0, note: "" }, { level: 0, note: "" }] };
  const entry = skills[code];
  entry.rounds ||= [];
  while (entry.rounds.length < 2) entry.rounds.push({ level: 0, note: "" });
  entry.rounds.forEach((round) => { round.note ||= ""; });
  return entry;
}

function taskKey(layerId, activityId) { return layerId + "-" + activityId; }
function taskLevel(layerId, activityId) { return Number(semesterData().tasks[taskKey(layerId, activityId)] || 0); }
function setTaskLevel(layerId, activityId, level) {
  const tasks = semesterData().tasks;
  if (level) tasks[taskKey(layerId, activityId)] = level;
  else delete tasks[taskKey(layerId, activityId)];
}

function kpmEntries() { return semesterData().kpm; }

/* ---------- het rekenwerk ---------- */

// Hoogste bereikte niveau, of null als er nog niets staat.
// Startniveau is -1, dus een kale Math.max tegen 0 zou dat verbergen.
function highestOf(levels) {
  const set = levels.map(Number).filter((level) => level !== 0 && !Number.isNaN(level));
  return set.length ? Math.max(...set) : null;
}

function skillLevel(code) { return highestOf(skillProgress(code).rounds.map((round) => round.level)); }

// Verdeelt items over de niveau-eisen, hoogste eis eerst. Een item op niveau 2 voldoet
// ook aan een niveau 1-eis, dus van boven af verdelen levert altijd de beste verdeling.
function evaluate(tiers, items) {
  if (!tiers) return null;
  const pool = items.filter((item) => item.level !== null && item.level !== 0).sort((a, b) => b.level - a.level);
  const rows = tiers.map((tier) => ({ level: tier.level, count: tier.count, ids: [] })).sort((a, b) => b.level - a.level);
  for (const row of rows) {
    for (let index = 0; index < pool.length && row.ids.length < row.count; index++) {
      if (pool[index].level >= row.level) { row.ids.push(pool[index].id); pool.splice(index, 1); index--; }
    }
  }
  const assigned = {};
  rows.forEach((row) => row.ids.forEach((id) => { assigned[id] = row.level; }));
  const need = rows.reduce((total, row) => total + row.count, 0);
  const have = rows.reduce((total, row) => total + row.ids.length, 0);
  const missing = rows
    .filter((row) => row.ids.length < row.count)
    .sort((a, b) => a.level - b.level)
    .map((row) => (row.count - row.ids.length) + " op " + levelLabel(row.level).toLowerCase());
  return { rows, assigned, need, have, missing, met: have >= need, percent: need ? Math.round((have / need) * 100) : 0 };
}

function skillsResult(semester = currentSemester()) {
  return evaluate(semester.skillTiers, SKILLS.map((skill) => ({ id: skill.code, level: skillLevel(skill.code) })));
}

function tasksResult(semester = currentSemester()) {
  const items = [];
  for (const layer of LAYERS) {
    for (const activity of ACTIVITIES) {
      items.push({ id: taskKey(layer.id, activity.id), level: taskLevel(layer.id, activity.id) || null });
    }
  }
  return evaluate(semester.hboTiers, items);
}

function kpmResult(semester = currentSemester()) {
  return evaluate(semester.kpmTiers, kpmEntries().map((entry, index) => ({ id: String(index), level: Number(entry.level) || null })));
}

function trackResult(trackId) {
  if (trackId === "skills") return skillsResult();
  if (trackId === "tasks") return tasksResult();
  return kpmResult();
}

function trackRule(trackId, semester = currentSemester()) {
  if (trackId === "skills") return semester.skillRule;
  if (trackId === "tasks") return semester.hboRule;
  return semester.kpmRule;
}

// Alles bij elkaar: het semester is af als elke telbare eis gehaald is.
function semesterSummary() {
  const parts = TRACKS.map((track) => ({ track, result: trackResult(track.id) }));
  const countable = parts.filter((part) => part.result);
  const need = countable.reduce((total, part) => total + part.result.need, 0);
  const have = countable.reduce((total, part) => total + part.result.have, 0);
  return {
    parts,
    need,
    have,
    percent: need ? Math.round((have / need) * 100) : 0,
    met: countable.length > 0 && countable.every((part) => part.result.met),
    manual: countable.length < TRACKS.length
  };
}

function roundStats() {
  let done = 0, total = 0;
  for (const skill of SKILLS) {
    const rounds = skillProgress(skill.code).rounds;
    total += rounds.length;
    done += rounds.filter((round) => round.level).length;
  }
  return { done, total };
}

function groupSummary(groupId) {
  const codes = SKILLS.filter((skill) => skill.group === groupId).map((skill) => skill.code);
  const result = skillsResult();
  const counting = result ? codes.filter((code) => result.assigned[code] !== undefined).length : 0;
  const withLevel = codes.filter((code) => skillLevel(code) !== null).length;
  return { total: codes.length, counting, withLevel };
}

/* ---------- labels ---------- */

function levelLabel(level) { return level === -1 ? "Startniveau" : "Niveau " + level; }
function shortLevel(level) { return level === -1 ? "Start" : "N" + level; }
function levelBlurb(level) { return (LEVELS.find((option) => option.value === level) || {}).blurb || ""; }
function roundLabel(index) { return "Ronde " + (index + 1); }

/* ---------- back-up ---------- */

function exportPayload() {
  return JSON.stringify({
    app: "open-ict-voortgang",
    version: 2,
    exportedAt: new Date().toISOString(),
    state: { selectedSemesterId: state.selectedSemesterId, theme: state.theme, progress: state.progress }
  }, null, 2);
}

function exportFilename() {
  return "open-ict-voortgang-" + new Date().toISOString().slice(0, 10) + ".json";
}

// Geeft een leesbare reden terug in plaats van te gooien: de melding gaat rechtstreeks naar het scherm.
function importPayload(text) {
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, error: "Dit bestand is geen geldige JSON." };
  }
  if (!parsed || parsed.app !== "open-ict-voortgang" || !parsed.state) {
    return { ok: false, error: "Dit lijkt geen back-up van Open ICT Voortgang." };
  }
  const next = migrate(parsed.state);
  const semesters = Object.keys(next.progress).length;
  state = next;
  if (!saveState()) return { ok: false, error: "Opslaan lukt niet in deze browser." };
  return { ok: true, semesters };
}
