/* Open ICT - vaste gegevens, het rekenwerk achter de semestereisen en het
   normaliseren van opgeslagen voortgang. Dit bestand is puur: geen browser,
   geen server, geen opslag. */

/* ---------- types ---------- */

export type Theme = "system" | "light" | "dark";
export type TrackId = "skills" | "tasks" | "kpm";
export type SkillGroupId = "product" | "sociaal" | "vorming";

export interface LevelOption {
  value: number;
  short: string;
  label: string;
  blurb: string;
}

export interface Skill {
  code: string;
  name: string;
  group: SkillGroupId;
}

export interface SkillGroup {
  id: SkillGroupId;
  label: string;
  note: string;
}

export interface Layer {
  id: string;
  name: string;
}

export interface Activity {
  id: string;
  name: string;
}

export interface Tier {
  level: number;
  count: number;
}

export interface Semester {
  id: string;
  title: string;
  course: string;
  targetLevel: string;
  skillRule: string;
  skillTiers: Tier[] | null;
  hboRule: string;
  hboTiers: Tier[] | null;
  kpmRule: string;
  kpmTiers: Tier[] | null;
}

export interface Track {
  id: TrackId;
  label: string;
  short: string;
}

export interface Round {
  level: number;
  note: string;
}

export interface SkillEntry {
  rounds: Round[];
}

export interface KpmEntry {
  name: string;
  level: number;
}

export interface SemesterProgress {
  skills: Record<string, SkillEntry>;
  tasks: Record<string, number>;
  kpm: KpmEntry[];
}

export interface AppState {
  selectedSemesterId: string;
  hideDone: boolean;
  theme: Theme;
  progress: Record<string, SemesterProgress>;
}

export interface EvaluateItem {
  id: string;
  level: number | null;
}

export interface EvaluateRow {
  level: number;
  count: number;
  ids: string[];
}

export interface EvaluateResult {
  rows: EvaluateRow[];
  assigned: Record<string, number>;
  need: number;
  have: number;
  missing: string[];
  met: boolean;
  percent: number;
}

export interface TrackPart {
  track: Track;
  result: EvaluateResult | null;
}

export interface SemesterSummary {
  parts: TrackPart[];
  need: number;
  have: number;
  percent: number;
  met: boolean;
  manual: boolean;
}

export type ImportResult =
  | { ok: true; state: AppState; semesters: number }
  | { ok: false; error: string };

/* ---------- vaste gegevens ---------- */

// De LEF-niveaus hebben namen, geen nummers: die staan erbij zodat je niet hoeft te onthouden
// wat "niveau 2" ook alweer betekende.
export const LEVELS: LevelOption[] = [
  { value: -1, short: "Start", label: "Startniveau", blurb: "je begint hieraan" },
  { value: 1, short: "N1", label: "Niveau 1", blurb: "taakgericht" },
  { value: 2, short: "N2", label: "Niveau 2", blurb: "probleemgericht" },
  { value: 3, short: "N3", label: "Niveau 3", blurb: "situatiegericht" },
  { value: 4, short: "N4", label: "Niveau 4", blurb: "professiegericht" }
];

export const TASK_LEVELS: LevelOption[] = LEVELS.filter((level) => level.value > 0);

export const SKILLS: Skill[] = [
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

export const SKILL_GROUPS: SkillGroup[] = [
  { id: "product", label: "Product", note: "wat je oplevert" },
  { id: "sociaal", label: "Sociaal", note: "hoe je samenwerkt" },
  { id: "vorming", label: "Persoonlijke vorming", note: "hoe je jezelf stuurt" }
];

// HBO-i: vijf architectuurlagen maal vijf activiteiten is 25 beroepstaken.
export const LAYERS: Layer[] = [
  { id: "GI", name: "Gebruikersinteractie" },
  { id: "OP", name: "Organisatieprocessen" },
  { id: "IN", name: "Infrastructuur" },
  { id: "SO", name: "Software" },
  { id: "HW", name: "Hardware interfacing" }
];

export const ACTIVITIES: Activity[] = [
  { id: "AN", name: "Analyseren" },
  { id: "AD", name: "Adviseren" },
  { id: "ON", name: "Ontwerpen" },
  { id: "RE", name: "Realiseren" },
  { id: "MC", name: "Manage & Control" }
];

export const SEMESTERS: Semester[] = [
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

export const TRACKS: Track[] = [
  { id: "skills", label: "Vaardigheden", short: "Vaardigheden" },
  { id: "tasks", label: "Beroepstaken", short: "Beroepstaken" },
  { id: "kpm", label: "KPM", short: "KPM" }
];

/* ---------- opslagvorm ---------- */

export function emptySemester(): SemesterProgress {
  return { skills: {}, tasks: {}, kpm: [] };
}

export function blankState(): AppState {
  return { selectedSemesterId: "", hideDone: false, theme: "system", progress: {} };
}

export function currentSemester(
  state: { selectedSemesterId?: string } | null | undefined
): Semester {
  return SEMESTERS.find((semester) => semester.id === state?.selectedSemesterId) || SEMESTERS[0];
}

export function semesterData(
  state: AppState | null | undefined,
  semesterId: string = currentSemester(state).id
): SemesterProgress {
  return state?.progress?.[semesterId] || emptySemester();
}

function cleanLevel(value: unknown, allowStart = false): number {
  const level = Number(value);
  if (allowStart && level === -1) return -1;
  return [0, 1, 2, 3, 4].includes(level) ? level : 0;
}

function cleanNote(value: unknown): string {
  return typeof value === "string" ? value.slice(0, 1000) : "";
}

// Maakt van alles wat uit de database of een back-up komt een voorspelbare staat.
// Onbekende semesters, vakken en niveaus worden weggegooid.
export function normalizeState(raw: unknown): AppState {
  const state = blankState();
  if (!raw || typeof raw !== "object") return state;

  const input = raw as Record<string, any>;

  state.selectedSemesterId = SEMESTERS.some((semester) => semester.id === input.selectedSemesterId)
    ? input.selectedSemesterId : "";
  state.hideDone = Boolean(input.hideDone);
  state.theme = (["system", "light", "dark"] as const).includes(input.theme) ? input.theme : "system";

  const progress = input.progress && typeof input.progress === "object" ? input.progress : {};
  for (const semester of SEMESTERS) {
    const stored = progress[semester.id];
    if (!stored || typeof stored !== "object") continue;

    const clean = emptySemester();
    let skillsSource = stored.skills;
    // v1 bewaarde de vaardigheden direct onder het semester.
    if ((!skillsSource || typeof skillsSource !== "object") && !stored.tasks && !stored.kpm) {
      skillsSource = {};
      for (const skill of SKILLS) {
        if (stored[skill.code]) skillsSource[skill.code] = stored[skill.code];
      }
    }

    if (skillsSource && typeof skillsSource === "object") {
      for (const skill of SKILLS) {
        const entry = skillsSource[skill.code];
        if (!entry || typeof entry !== "object") continue;
        const rounds = (Array.isArray(entry.rounds) ? entry.rounds : [])
          .slice(0, 20)
          .map((round: any) => ({ level: cleanLevel(round?.level, true), note: cleanNote(round?.note) }));
        while (rounds.length < 2) rounds.push({ level: 0, note: "" });
        clean.skills[skill.code] = { rounds };
      }
    }

    const tasks = stored.tasks && typeof stored.tasks === "object" ? stored.tasks : {};
    for (const layer of LAYERS) {
      for (const activity of ACTIVITIES) {
        const key = taskKey(layer.id, activity.id);
        const level = cleanLevel(tasks[key]);
        if (level) clean.tasks[key] = level;
      }
    }

    if (Array.isArray(stored.kpm)) {
      clean.kpm = stored.kpm.slice(0, 50).map((entry: any) => ({
        name: typeof entry?.name === "string" ? entry.name.slice(0, 200) : "",
        level: cleanLevel(entry?.level)
      }));
    }

    if (Object.keys(clean.skills).length || Object.keys(clean.tasks).length || clean.kpm.length) {
      state.progress[semester.id] = clean;
    }
  }

  return state;
}

/* ---------- toegang tot voortgang ---------- */

export function skillRounds(state: AppState, code: string): Round[] {
  const entry = semesterData(state).skills?.[code];
  const rounds = Array.isArray(entry?.rounds) ? entry.rounds : [];
  const copy = rounds.map((round) => ({
    level: Number(round?.level) || 0,
    note: typeof round?.note === "string" ? round.note : ""
  }));
  while (copy.length < 2) copy.push({ level: 0, note: "" });
  return copy;
}

export function taskKey(layerId: string, activityId: string): string {
  return layerId + "-" + activityId;
}

export function taskLevel(state: AppState, layerId: string, activityId: string): number {
  return Number(semesterData(state).tasks?.[taskKey(layerId, activityId)] || 0);
}

export function kpmEntries(state: AppState): KpmEntry[] {
  const entries = semesterData(state).kpm;
  return Array.isArray(entries) ? entries : [];
}

/* ---------- het rekenwerk ---------- */

// Hoogste bereikte niveau, of null als er nog niets staat.
// Startniveau is -1, dus een kale Math.max tegen 0 zou dat verbergen.
export function highestOf(levels: Array<number | null | undefined>): number | null {
  const set = levels.map(Number).filter((level) => level !== 0 && !Number.isNaN(level));
  return set.length ? Math.max(...set) : null;
}

export function skillLevel(state: AppState, code: string): number | null {
  return highestOf(skillRounds(state, code).map((round) => round.level));
}

// Verdeelt items over de niveau-eisen, hoogste eis eerst. Een item op niveau 2 voldoet
// ook aan een niveau 1-eis, dus van boven af verdelen levert altijd de beste verdeling.
export function evaluate(
  tiers: Tier[] | null | undefined,
  items: EvaluateItem[]
): EvaluateResult | null {
  if (!tiers) return null;
  const pool = items
    .map((item) => ({ id: item.id, level: Number(item.level) }))
    .filter((item) => Number.isFinite(item.level) && item.level !== 0)
    .sort((a, b) => b.level - a.level);
  const rows: EvaluateRow[] = tiers
    .map((tier) => ({ level: tier.level, count: tier.count, ids: [] as string[] }))
    .sort((a, b) => b.level - a.level);
  for (const row of rows) {
    for (let index = 0; index < pool.length && row.ids.length < row.count; index++) {
      if (pool[index].level >= row.level) {
        row.ids.push(pool[index].id);
        pool.splice(index, 1);
        index--;
      }
    }
  }
  const assigned: Record<string, number> = {};
  rows.forEach((row) => row.ids.forEach((id) => { assigned[id] = row.level; }));
  const need = rows.reduce((total, row) => total + row.count, 0);
  const have = rows.reduce((total, row) => total + row.ids.length, 0);
  const missing = rows
    .filter((row) => row.ids.length < row.count)
    .sort((a, b) => a.level - b.level)
    .map((row) => (row.count - row.ids.length) + " op " + levelLabel(row.level).toLowerCase());
  return { rows, assigned, need, have, missing, met: have >= need, percent: need ? Math.round((have / need) * 100) : 0 };
}

export function skillsResult(
  state: AppState,
  semester: Semester = currentSemester(state)
): EvaluateResult | null {
  return evaluate(semester.skillTiers, SKILLS.map((skill) => ({ id: skill.code, level: skillLevel(state, skill.code) })));
}

export function tasksResult(
  state: AppState,
  semester: Semester = currentSemester(state)
): EvaluateResult | null {
  const items: EvaluateItem[] = [];
  for (const layer of LAYERS) {
    for (const activity of ACTIVITIES) {
      items.push({ id: taskKey(layer.id, activity.id), level: taskLevel(state, layer.id, activity.id) || null });
    }
  }
  return evaluate(semester.hboTiers, items);
}

export function kpmResult(
  state: AppState,
  semester: Semester = currentSemester(state)
): EvaluateResult | null {
  return evaluate(semester.kpmTiers, kpmEntries(state).map((entry, index) => ({
    id: String(index),
    level: Number(entry.level) || null
  })));
}

export function trackResult(state: AppState, trackId: TrackId): EvaluateResult | null {
  if (trackId === "skills") return skillsResult(state);
  if (trackId === "tasks") return tasksResult(state);
  return kpmResult(state);
}

export function trackRule(trackId: TrackId, semester: Semester = SEMESTERS[0]): string {
  if (trackId === "skills") return semester.skillRule;
  if (trackId === "tasks") return semester.hboRule;
  return semester.kpmRule;
}

// Alles bij elkaar: het semester is af als elke telbare eis gehaald is.
export function semesterSummary(state: AppState): SemesterSummary {
  const parts: TrackPart[] = TRACKS.map((track) => ({ track, result: trackResult(state, track.id) }));
  const countable = parts.filter((part): part is TrackPart & { result: EvaluateResult } => part.result !== null);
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

export function isSemesterMet(state: AppState, semester: Semester): boolean {
  const results = [
    semester.skillTiers && skillsResult(state, semester),
    semester.hboTiers && tasksResult(state, semester),
    semester.kpmTiers && kpmResult(state, semester)
  ].filter((result): result is EvaluateResult => Boolean(result));
  return results.length > 0 && results.every((result) => result.met);
}

export function roundStats(state: AppState): { done: number; total: number } {
  let done = 0, total = 0;
  for (const skill of SKILLS) {
    const rounds = skillRounds(state, skill.code);
    total += rounds.length;
    done += rounds.filter((round) => round.level).length;
  }
  return { done, total };
}

export function isSkillDone(state: AppState, code: string): boolean {
  return skillRounds(state, code).every((round) => round.level);
}

export function groupSummary(
  state: AppState,
  groupId: SkillGroupId
): { total: number; counting: number; withLevel: number } {
  const codes = SKILLS.filter((skill) => skill.group === groupId).map((skill) => skill.code);
  const result = skillsResult(state);
  const counting = result ? codes.filter((code) => result.assigned[code] !== undefined).length : 0;
  const withLevel = codes.filter((code) => skillLevel(state, code) !== null).length;
  return { total: codes.length, counting, withLevel };
}

/* ---------- labels ---------- */

export function levelLabel(level: number | null | undefined): string {
  return Number(level) === -1 ? "Startniveau" : "Niveau " + level;
}

export function shortLevel(level: number | null | undefined): string {
  return Number(level) === -1 ? "Start" : "N" + level;
}

export function levelBlurb(level: number | null | undefined): string {
  return (LEVELS.find((option) => option.value === Number(level)) || {} as LevelOption).blurb || "";
}

export function roundLabel(index: number): string {
  return "Ronde " + (index + 1);
}

/* ---------- back-up ---------- */

export function exportPayload(state: AppState): string {
  return JSON.stringify({
    app: "open-ict-voortgang",
    version: 2,
    exportedAt: new Date().toISOString(),
    state: {
      selectedSemesterId: state.selectedSemesterId,
      hideDone: state.hideDone,
      theme: state.theme,
      progress: state.progress
    }
  }, null, 2);
}

export function exportFilename(): string {
  return "open-ict-voortgang-" + new Date().toISOString().slice(0, 10) + ".json";
}

// Geeft een leesbare reden terug in plaats van te gooien: de melding gaat rechtstreeks naar het scherm.
export function importPayload(text: string): ImportResult {
  let parsed: any;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, error: "Dit bestand is geen geldige JSON." };
  }
  if (!parsed || parsed.app !== "open-ict-voortgang" || !parsed.state) {
    return { ok: false, error: "Dit lijkt geen back-up van Open ICT Voortgang." };
  }
  const state = normalizeState(parsed.state);
  return { ok: true, state, semesters: Object.keys(state.progress).length };
}
