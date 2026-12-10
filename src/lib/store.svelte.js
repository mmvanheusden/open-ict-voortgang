import { browser } from "$app/environment";
import { blankState, currentSemester, exportPayload, importPayload, isSemesterMet, normalizeState } from "./model.js";
import { formatCode, isCompleteCode, normalizeCode } from "./code.js";

const CODE_KEY = "open-ict-code-v1";

export const app = $state({
  ready: false,
  loading: false,
  view: "setup",
  state: blankState(),
  code: "",
  dirty: false,
  saveStatus: "idle",
  saveError: "",
  lastSavedAt: null,
  sheet: "",
  toast: ""
});

let initialized = false;
let creating = false;
let saveTimer = null;
let saveInFlight = false;
let saveQueued = false;
let changeVersion = 0;
let toastTimer = null;

export function init() {
  if (initialized || !browser) return;
  initialized = true;

  const stored = localStorage.getItem(CODE_KEY);
  if (!stored) {
    app.ready = true;
    return;
  }

  loadCode(stored, { silent: true }).then((result) => {
    app.ready = true;
    if (result.ok) return;
    if (result.status === 404) {
      localStorage.removeItem(CODE_KEY);
      showToast("De bewaarde code bestaat niet meer.");
    } else {
      showToast("Kon je voortgang niet laden. Controleer je verbinding.");
    }
  });
}

/* ---------- kleine meldingen ---------- */

export function showToast(message) {
  app.toast = message;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    app.toast = "";
    toastTimer = null;
  }, 2200);
}

export function openSheet(name) {
  app.sheet = name;
}

export function closeSheet() {
  app.sheet = "";
}

/* ---------- voortgang die direct bewaard moet worden ---------- */

function snapshot() {
  return JSON.parse(JSON.stringify(app.state));
}

function currentMet() {
  return isSemesterMet(app.state, currentSemester(app.state));
}

function ensureSemester() {
  const semester = currentSemester(app.state);
  if (!app.state.progress[semester.id]) {
    app.state.progress[semester.id] = { skills: {}, tasks: {}, kpm: [] };
  }
  const data = app.state.progress[semester.id];
  if (!data.skills || typeof data.skills !== "object") data.skills = {};
  if (!data.tasks || typeof data.tasks !== "object") data.tasks = {};
  if (!Array.isArray(data.kpm)) data.kpm = [];
  return data;
}

function ensureSkill(code) {
  const data = ensureSemester();
  if (!data.skills[code]) data.skills[code] = { rounds: [] };
  const entry = data.skills[code];
  if (!Array.isArray(entry.rounds)) entry.rounds = [];
  while (entry.rounds.length < 2) entry.rounds.push({ level: 0, note: "" });
  return entry;
}

function touch() {
  changeVersion++;
  app.dirty = true;
  if (app.saveStatus !== "saving") app.saveStatus = "idle";
  if (!app.code) return;
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    saveTimer = null;
    void flushSave();
  }, 700);
}

function commit(beforeMet) {
  touch();
  if (!beforeMet && currentMet()) {
    setTimeout(() => {
      app.view = "complete";
    }, 700);
  }
}

/* ---------- gebruikersacties ---------- */

export function chooseSemester(semesterId) {
  app.state.selectedSemesterId = semesterId;
  app.view = "main";
  touch();
}

export function setHideDone(value) {
  app.state.hideDone = Boolean(value);
  touch();
}

export function setTheme(theme) {
  if (!["system", "light", "dark"].includes(theme)) return;
  app.state.theme = theme;
  touch();
}

export function setSkillRoundLevel(code, index, level) {
  const before = currentMet();
  const entry = ensureSkill(code);
  if (!entry.rounds[index]) entry.rounds[index] = { level: 0, note: "" };
  entry.rounds[index].level = Number(level) || 0;
  commit(before);
}

export function setSkillRoundNote(code, index, note) {
  const before = currentMet();
  const entry = ensureSkill(code);
  if (!entry.rounds[index]) entry.rounds[index] = { level: 0, note: "" };
  entry.rounds[index].note = String(note || "").slice(0, 1000);
  commit(before);
}

export function addSkillRound(code) {
  const before = currentMet();
  const entry = ensureSkill(code);
  entry.rounds.push({ level: 0, note: "" });
  commit(before);
}

export function removeSkillRound(code, index) {
  const before = currentMet();
  const entry = ensureSkill(code);
  if (index <= 1 || index >= entry.rounds.length) return;
  entry.rounds.splice(index, 1);
  commit(before);
}

export function setTaskLevel(layerId, activityId, level) {
  const before = currentMet();
  const data = ensureSemester();
  const key = layerId + "-" + activityId;
  const value = Number(level) || 0;
  if (value) data.tasks[key] = value;
  else delete data.tasks[key];
  commit(before);
}

export function addKpm() {
  const before = currentMet();
  const data = ensureSemester();
  data.kpm.push({ name: "", level: 0 });
  commit(before);
  return data.kpm.length - 1;
}

export function updateKpm(index, { name, level }) {
  const before = currentMet();
  const data = ensureSemester();
  const entry = data.kpm[index];
  if (!entry) return;
  entry.name = String(name || "").slice(0, 200);
  entry.level = Number(level) || 0;
  commit(before);
}

export function removeKpm(index) {
  const before = currentMet();
  const data = ensureSemester();
  if (index < 0 || index >= data.kpm.length) return;
  data.kpm.splice(index, 1);
  commit(before);
}

/* ---------- opslaan en laden ---------- */

export async function saveNow() {
  if (!app.code) return createCode();
  return flushSave({ manual: true });
}

async function createCode() {
  if (creating) return { ok: false };
  creating = true;
  app.saveStatus = "saving";
  app.saveError = "";
  try {
    const response = await fetch("/api/progress", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ state: snapshot() })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "Opslaan lukt niet.");
    const code = normalizeCode(data.code);
    if (!isCompleteCode(code)) throw new Error("De server gaf een ongeldige code terug.");
    app.code = code;
    localStorage.setItem(CODE_KEY, code);
    app.dirty = false;
    app.saveStatus = "saved";
    app.lastSavedAt = Date.now();
    app.sheet = "code";
    return { ok: true, code };
  } catch (error) {
    app.saveStatus = "error";
    app.saveError = error instanceof Error ? error.message : "Opslaan lukt niet.";
    showToast(app.saveError);
    return { ok: false, error: app.saveError };
  } finally {
    creating = false;
  }
}

async function flushSave({ manual = false } = {}) {
  if (saveTimer) {
    clearTimeout(saveTimer);
    saveTimer = null;
  }
  if (!app.code) return { ok: false };
  if (saveInFlight) {
    saveQueued = true;
    return { ok: true };
  }

  saveInFlight = true;
  const version = changeVersion;
  app.saveStatus = "saving";
  app.saveError = "";
  try {
    const response = await fetch("/api/progress", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ code: app.code, state: snapshot() })
    });
    if (response.status === 404) {
      app.saveStatus = "error";
      app.saveError = "Deze code bestaat niet meer.";
      if (manual) showToast(app.saveError);
      return { ok: false, status: 404 };
    }
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "Opslaan lukt niet.");
    app.saveStatus = "saved";
    app.lastSavedAt = Date.now();
    if (version === changeVersion) app.dirty = false;
    else saveQueued = true;
    if (manual) showToast("Opgeslagen");
    return { ok: true };
  } catch {
    app.saveStatus = "error";
    app.saveError = "Opslaan lukt niet. Probeer het opnieuw.";
    if (manual) showToast(app.saveError);
    return { ok: false };
  } finally {
    saveInFlight = false;
    if (saveQueued || version !== changeVersion) {
      saveQueued = false;
      if (app.code) {
        if (saveTimer) clearTimeout(saveTimer);
        saveTimer = setTimeout(() => {
          saveTimer = null;
          void flushSave();
        }, 350);
      }
    }
  }
}

export async function loadCode(input, { silent = false } = {}) {
  const code = normalizeCode(input);
  if (!isCompleteCode(code)) {
    const error = "Vul een volledige code van 16 tekens in.";
    if (!silent) showToast(error);
    return { ok: false, error };
  }
  if (app.code && app.code !== code && app.dirty) await flushSave();

  app.loading = true;
  try {
    const response = await fetch("/api/progress/load", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ code })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = data.error || "Deze code is niet gevonden.";
      if (!silent) showToast(error);
      return { ok: false, error, status: response.status };
    }

    app.state = normalizeState(data.state);
    app.code = code;
    localStorage.setItem(CODE_KEY, code);
    app.dirty = false;
    app.saveStatus = "saved";
    app.saveError = "";
    app.lastSavedAt = Date.now();
    app.view = app.state.selectedSemesterId ? "main" : "setup";
    app.sheet = "";
    if (!silent) showToast("Voortgang geladen");
    return { ok: true };
  } catch {
    const error = "Geen verbinding met de server.";
    if (!silent) showToast(error);
    return { ok: false, error, status: 0 };
  } finally {
    app.loading = false;
  }
}

export async function resetProgress() {
  if (app.code && app.dirty) await flushSave();
  localStorage.removeItem(CODE_KEY);
  const theme = app.state.theme;
  app.code = "";
  app.state = blankState();
  app.state.theme = theme;
  app.dirty = false;
  app.saveStatus = "idle";
  app.saveError = "";
  app.lastSavedAt = null;
  app.view = "setup";
  app.sheet = "";
  changeVersion = 0;
}

/* ---------- back-up ---------- */

export function exportText() {
  return exportPayload(app.state);
}

export function importProgress(text) {
  const result = importPayload(text);
  if (!result.ok) return result;
  app.state = result.state;
  app.view = app.state.selectedSemesterId ? "main" : "setup";
  app.sheet = "";
  touch();
  return result;
}

export { formatCode };
