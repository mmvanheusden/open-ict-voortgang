/* Open ICT - schermen. Het model en het rekenwerk staan in data.js. */

let view = state.selectedSemesterId ? "main" : "setup";
let activeTrack = "skills";
let expandedSkill = "";
let expandedLayer = LAYERS[0].id;

const app = document.querySelector("#app");
const toast = document.querySelector("#toast");

/* ---------- thema ---------- */

function applyTheme() {
  const theme = state.theme || "system";
  if (theme === "system") document.documentElement.removeAttribute("data-theme");
  else document.documentElement.setAttribute("data-theme", theme);
}

/* ---------- kleine bouwstenen ---------- */

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => (
  { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character]
));

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 1800);
}

function persist(message) {
  if (saveState()) { if (message) showToast(message); }
  else showToast("Opslaan lukt niet in deze browser");
}

/* ---------- render ---------- */

function render() {
  applyTheme();
  app.innerHTML = "";
  const shell = document.createElement("main");
  shell.className = "app-shell";
  app.appendChild(shell);
  if (view === "setup") renderSetup(shell, false);
  else if (view === "complete") renderSetup(shell, true);
  else renderMain(shell);
}

/* ---------- semesterkeuze ---------- */

function renderSetup(shell, completed) {
  const chosen = state.selectedSemesterId;
  shell.innerHTML = `
    <div class="page">
      ${topbar()}
      <section class="panel setup">
        <p class="eyebrow">${completed ? "Semester afgerond" : "Eerste keer"}</p>
        <h2>Waar zit je nu?</h2>
        <p class="lede">${completed
          ? "Goed bezig. Kies je volgende semester om verder te gaan."
          : "Kies je huidige semester. Daarna opent de app direct op jouw voortgang."}</p>
        <ol class="semester-list">
          ${SEMESTERS.map((semester, index) => {
            const done = isSemesterMet(semester);
            const isCurrent = semester.id === chosen;
            return `
            <li>
              <button class="semester-choice${isCurrent ? " current" : ""}" data-semester="${semester.id}">
                <span class="semester-step">${done ? "&#10003;" : index + 1}</span>
                <span class="semester-copy">
                  <strong>${escapeHtml(semester.title)}</strong>
                  <span>${escapeHtml(semester.course)}</span>
                </span>
                ${isCurrent ? '<span class="semester-tag">nu</span>'
                  : done ? '<span class="semester-tag done">klaar</span>' : ""}
              </button>
            </li>`;
          }).join("")}
        </ol>
      </section>
      <p class="credit">Made by Rami Darkazouni</p>
    </div>`;
  shell.querySelector("#openSettings").addEventListener("click", showSettings);
  shell.querySelectorAll("[data-semester]").forEach((button) => {
    button.addEventListener("click", () => {
      state.selectedSemesterId = button.dataset.semester;
      expandedSkill = "";
      activeTrack = "skills";
      view = "main";
      persist("Semester opgeslagen");
      render();
    });
  });
}

// Een semester telt als afgerond zodra elke telbare eis gehaald is.
function isSemesterMet(semester) {
  const previous = state.selectedSemesterId;
  state.selectedSemesterId = semester.id;
  const results = [
    semester.skillTiers && skillsResult(semester),
    semester.hboTiers && tasksResult(semester),
    semester.kpmTiers && kpmResult(semester)
  ];
  state.selectedSemesterId = previous;
  const countable = results.filter(Boolean);
  return countable.length > 0 && countable.every((result) => result.met);
}

/* ---------- hoofdscherm ---------- */

function renderMain(shell) {
  shell.innerHTML = `
    <div class="page">
      ${topbar()}
      ${heroMarkup()}
      <nav class="tabs" role="tablist">
        ${TRACKS.map((track) => {
          const result = trackResult(track.id);
          return `<button role="tab" class="tab${track.id === activeTrack ? " active" : ""}"
            data-track="${track.id}" aria-selected="${track.id === activeTrack}">
            <span>${track.label}</span>
            <b>${result ? result.have + "/" + result.need : "&mdash;"}</b>
          </button>`;
        }).join("")}
      </nav>
      <section class="track" id="trackPanel">${trackMarkup()}</section>
    </div>`;
  shell.querySelector("#openSettings").addEventListener("click", showSettings);
  shell.querySelectorAll("[data-track]").forEach((button) => {
    button.addEventListener("click", () => {
      if (activeTrack === button.dataset.track) return;
      activeTrack = button.dataset.track;
      render();
    });
  });
  bindTrackPanel();
}

function topbar() {
  return `
    <header class="topbar">
      <span class="hu-logo" aria-hidden="true">HU</span>
      <span class="brand">
        <strong>Open ICT</strong>
        <span>Voortgang per vaardigheid</span>
      </span>
      <button class="icon-button" id="openSettings" aria-label="Instellingen">
        <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" fill="none"
          stroke="currentColor" stroke-width="1.7" stroke-linecap="round">
          <path d="M3 6h9M15.5 6H17M3 14h3.5M10 14h7"/>
          <circle cx="13.8" cy="6" r="1.9"/><circle cx="8.2" cy="14" r="1.9"/>
        </svg>
      </button>
    </header>`;
}

function heroMarkup() {
  const semester = currentSemester();
  const summary = semesterSummary();
  return `
    <section class="hero${summary.met ? " met" : ""}" id="hero">
      <div class="hero-head">
        <span class="pill">${escapeHtml(semester.title)}</span>
        <span class="pill ghost">${summary.percent}%</span>
      </div>
      <h2>${escapeHtml(semester.course)}</h2>
      <p>${summary.met
        ? "Alle eisen voor dit semester gehaald"
        : "Nog niet compleet &mdash; kijk per onderdeel wat er mist"}</p>
      <div class="hero-meter"><i style="--fill:${summary.percent}%"></i></div>
      <div class="hero-tracks">
        ${summary.parts.map((part) => `
          <div class="hero-track${part.result && part.result.met ? " met" : ""}">
            <span>${part.track.short}</span>
            <b>${part.result ? part.result.have + "/" + part.result.need : "&mdash;"}</b>
            <i style="--fill:${part.result ? part.result.percent : 0}%"></i>
          </div>`).join("")}
      </div>
      ${summary.manual ? '<p class="hero-note">Onderdelen zonder telbare eis beoordeel je zelf.</p>' : ""}
    </section>`;
}

function updateHero() {
  const hero = document.querySelector("#hero");
  if (!hero) return;
  hero.outerHTML = heroMarkup();
  document.querySelectorAll("[data-track]").forEach((button) => {
    const result = trackResult(button.dataset.track);
    button.querySelector("b").innerHTML = result ? result.have + "/" + result.need : "&mdash;";
  });
}

/* ---------- tabbladen ---------- */

function trackMarkup() {
  if (activeTrack === "skills") return skillsMarkup();
  if (activeTrack === "tasks") return tasksMarkup();
  return kpmMarkup();
}

function refreshTrack() {
  const panel = document.querySelector("#trackPanel");
  if (!panel) return;
  panel.innerHTML = trackMarkup();
  bindTrackPanel();
  updateHero();
}

function bindTrackPanel() {
  if (activeTrack === "skills") bindSkills();
  else if (activeTrack === "tasks") bindTasks();
  else bindKpm();
}

function ruleBar(trackId) {
  const result = trackResult(trackId);
  return `
    <div class="rule-bar${result && result.met ? " met" : ""}">
      <p class="rule-eyebrow">Eis voor dit semester</p>
      <strong>${escapeHtml(trackRule(trackId))}</strong>
      <p class="rule-status">${result
        ? (result.met ? "Gehaald" : "Nog nodig: " + escapeHtml(result.missing.join(" en ")))
        : "Wordt handmatig beoordeeld"}</p>
      ${result ? `<div class="tier-chips">${result.rows.slice().sort((a, b) => a.level - b.level).map((row) =>
        `<span class="chip${row.ids.length >= row.count ? " met" : ""}">${shortLevel(row.level)} ${row.ids.length}/${row.count}</span>`
      ).join("")}</div>` : ""}
    </div>`;
}

/* ---------- tab: vaardigheden ---------- */

function levelTrack(level, options = LEVELS) {
  return `<span class="level-track" aria-hidden="true">${options.map((option) =>
    `<i class="${level !== null && level >= option.value ? "on" : ""}"></i>`).join("")}</span>`;
}

function skillsMarkup() {
  const result = skillsResult();
  const stats = roundStats();
  return `
    ${ruleBar("skills")}
    <div class="list-head">
      <p>${stats.done}/${stats.total} rondes ingevuld</p>
      <button class="switch-button" id="hideDone" aria-pressed="${state.hideDone}">
        <span>verberg klaar</span><span class="switch${state.hideDone ? " on" : ""}"><i></i></span>
      </button>
    </div>
    ${SKILL_GROUPS.map((group) => {
      const members = SKILLS.filter((skill) => skill.group === group.id)
        .filter((skill) => !state.hideDone || !isSkillDone(skill.code));
      if (!members.length) return "";
      const summary = groupSummary(group.id);
      return `
        <section class="group group-${group.id}">
          <header class="group-head">
            <span class="group-dot" aria-hidden="true"></span>
            <span class="group-copy">
              <strong>${group.label}</strong>
              <span>${group.note}</span>
            </span>
            <span class="group-count">${summary.counting}/${summary.total}</span>
          </header>
          ${members.map((skill) => skillRow(skill, result)).join("")}
        </section>`;
    }).join("")}`;
}

function skillRow(skill, result) {
  const data = skillProgress(skill.code);
  const level = skillLevel(skill.code);
  const countsFor = result ? result.assigned[skill.code] : undefined;
  const filled = data.rounds.filter((round) => round.level).length;
  const expanded = expandedSkill === skill.code;
  return `
    <article class="row skill${expanded ? " open" : ""}${countsFor === undefined ? "" : " counts"}" data-skill="${skill.code}">
      <button class="row-main" aria-expanded="${expanded}">
        <span class="code">${skill.code}</span>
        <span class="row-copy">
          <strong>${escapeHtml(skill.name)}</strong>
          <span>${countsFor === undefined
            ? (level === null ? "Nog geen niveau" : "Behaald: " + levelLabel(level))
            : "Telt mee voor " + levelLabel(countsFor).toLowerCase()}</span>
        </span>
        ${levelTrack(level)}
        <span class="row-level">${level === null ? "&ndash;" : shortLevel(level)}</span>
      </button>
      ${expanded ? `
        <div class="rounds">
          ${data.rounds.map((round, index) => roundRow(skill.code, index, round)).join("")}
          <div class="round-actions">
            <button class="ghost-button" data-add-round="${skill.code}">+ ronde toevoegen</button>
            <span class="round-meta">${filled}/${data.rounds.length} ingevuld</span>
          </div>
        </div>` : ""}
    </article>`;
}

function roundRow(code, index, round) {
  const level = Number(round.level || 0);
  return `
    <div class="round${level ? " done" : ""}">
      <button class="round-main" data-round="${code}:${index}">
        <span class="row-copy">
          <strong>${roundLabel(index)}</strong>
          <span>${level ? levelLabel(level) + " &middot; " + levelBlurb(level) : "Tik om een niveau te kiezen"}</span>
        </span>
        <span class="badge${level ? "" : " empty"}">${level ? shortLevel(level) : "Kies"}</span>
      </button>
      <div class="round-foot">
        <button class="note-button${round.note ? " filled" : ""}" data-note="${code}:${index}">
          ${round.note ? escapeHtml(round.note) : "Bewijs of project toevoegen"}
        </button>
        ${index > 1 ? `<button class="delete-button" data-delete="${code}:${index}" aria-label="Ronde verwijderen">&times;</button>` : ""}
      </div>
    </div>`;
}

function isSkillDone(code) { return skillProgress(code).rounds.every((round) => round.level); }

function bindSkills() {
  const panel = document.querySelector("#trackPanel");
  panel.querySelector("#hideDone").addEventListener("click", () => {
    state.hideDone = !state.hideDone;
    persist();
    refreshTrack();
  });
  panel.querySelectorAll(".skill .row-main").forEach((button) => {
    button.addEventListener("click", () => {
      const code = button.closest("[data-skill]").dataset.skill;
      expandedSkill = expandedSkill === code ? "" : code;
      refreshTrack();
    });
  });
  panel.querySelectorAll("[data-round]").forEach((button) => {
    button.addEventListener("click", () => {
      const [code, index] = button.dataset.round.split(":");
      showLevelSheet(code, Number(index));
    });
  });
  panel.querySelectorAll("[data-note]").forEach((button) => {
    button.addEventListener("click", () => {
      const [code, index] = button.dataset.note.split(":");
      showNoteSheet(code, Number(index));
    });
  });
  panel.querySelectorAll("[data-delete]").forEach((button) => {
    button.addEventListener("click", () => {
      const [code, index] = button.dataset.delete.split(":");
      const rounds = skillProgress(code).rounds;
      if (Number(index) < 2 || Number(index) >= rounds.length) return;
      rounds.splice(Number(index), 1);
      persist("Ronde verwijderd");
      refreshTrack();
    });
  });
  panel.querySelectorAll("[data-add-round]").forEach((button) => {
    button.addEventListener("click", () => {
      skillProgress(button.dataset.addRound).rounds.push({ level: 0, note: "" });
      persist("Ronde toegevoegd");
      refreshTrack();
    });
  });
}

/* ---------- tab: beroepstaken ---------- */

function tasksMarkup() {
  const result = tasksResult();
  return `
    ${ruleBar("tasks")}
    <p class="list-note">Een beroepstaak is een architectuurlaag gecombineerd met een activiteit: vijf lagen maal vijf activiteiten is 25 taken.</p>
    ${LAYERS.map((layer) => {
      const open = expandedLayer === layer.id;
      const levels = ACTIVITIES.map((activity) => taskLevel(layer.id, activity.id)).filter(Boolean);
      return `
        <section class="group layer${open ? " open" : ""}" data-layer="${layer.id}">
          <button class="group-head as-button" aria-expanded="${open}">
            <span class="group-copy">
              <strong>${layer.name}</strong>
              <span>${levels.length ? levels.length + " van 5 taken vastgelegd" : "nog niets vastgelegd"}</span>
            </span>
            <span class="group-count">${levels.length ? shortLevel(Math.max(...levels)) : "&ndash;"}</span>
          </button>
          ${open ? ACTIVITIES.map((activity) => {
            const level = taskLevel(layer.id, activity.id);
            const counts = result && result.assigned[taskKey(layer.id, activity.id)] !== undefined;
            return `
              <button class="row task${counts ? " counts" : ""}" data-task="${layer.id}:${activity.id}">
                <span class="row-copy">
                  <strong>${activity.name}</strong>
                  <span>${level ? levelLabel(level) + " &middot; " + levelBlurb(level) : "Nog niet vastgelegd"}</span>
                </span>
                ${levelTrack(level || null, TASK_LEVELS)}
                <span class="row-level">${level ? shortLevel(level) : "&ndash;"}</span>
              </button>`;
          }).join("") : ""}
        </section>`;
    }).join("")}`;
}

function bindTasks() {
  const panel = document.querySelector("#trackPanel");
  panel.querySelectorAll(".layer .group-head").forEach((button) => {
    button.addEventListener("click", () => {
      const id = button.closest("[data-layer]").dataset.layer;
      expandedLayer = expandedLayer === id ? "" : id;
      refreshTrack();
    });
  });
  panel.querySelectorAll("[data-task]").forEach((button) => {
    button.addEventListener("click", () => {
      const [layerId, activityId] = button.dataset.task.split(":");
      showTaskSheet(layerId, activityId);
    });
  });
}

/* ---------- tab: KPM ---------- */

function kpmMarkup() {
  const entries = kpmEntries();
  const result = kpmResult();
  return `
    ${ruleBar("kpm")}
    <p class="list-note">KPM staat voor kennis en professioneel handelen. Voeg elke module toe die je hebt afgerond.</p>
    ${entries.length ? '<div class="kpm-list">' + entries.map((entry, index) => {
      const counts = result && result.assigned[String(index)] !== undefined;
      const level = Number(entry.level) || 0;
      return `
        <article class="row kpm${counts ? " counts" : ""}">
          <button class="row-main" data-kpm="${index}">
            <span class="row-copy">
              <strong>${entry.name ? escapeHtml(entry.name) : "Naamloze module"}</strong>
              <span>${level ? levelLabel(level) + " &middot; " + levelBlurb(level) : "Nog geen niveau"}</span>
            </span>
            ${levelTrack(level || null, TASK_LEVELS)}
            <span class="row-level">${level ? shortLevel(level) : "&ndash;"}</span>
          </button>
          <button class="delete-button floating" data-kpm-delete="${index}" aria-label="Module verwijderen">&times;</button>
        </article>`;
    }).join("") + '</div>' : '<p class="empty">Nog geen modules toegevoegd.</p>'}
    <button class="ghost-button wide" id="addKpm">+ module toevoegen</button>`;
}

function bindKpm() {
  const panel = document.querySelector("#trackPanel");
  panel.querySelector("#addKpm").addEventListener("click", () => {
    kpmEntries().push({ name: "", level: 0 });
    persist();
    refreshTrack();
    showKpmSheet(kpmEntries().length - 1);
  });
  panel.querySelectorAll("[data-kpm]").forEach((button) => {
    button.addEventListener("click", () => showKpmSheet(Number(button.dataset.kpm)));
  });
  panel.querySelectorAll("[data-kpm-delete]").forEach((button) => {
    button.addEventListener("click", () => {
      kpmEntries().splice(Number(button.dataset.kpmDelete), 1);
      persist("Module verwijderd");
      refreshTrack();
    });
  });
}

/* ---------- sheets ---------- */

function openSheet(html, setup) {
  const backdrop = document.createElement("div");
  backdrop.className = "backdrop";
  backdrop.innerHTML = `<section class="sheet" role="dialog" aria-modal="true">${html}</section>`;
  const close = () => { backdrop.remove(); document.removeEventListener("keydown", onKey); };
  const onKey = (event) => { if (event.key === "Escape") close(); };
  backdrop.addEventListener("click", (event) => { if (event.target === backdrop) close(); });
  document.addEventListener("keydown", onKey);
  document.body.appendChild(backdrop);
  setup(backdrop, close);
  const first = backdrop.querySelector("input, textarea, button");
  if (first) first.focus();
}

function levelChoices(options, current) {
  return `<div class="choices">${options.map((option) => `
    <button class="choice${current === option.value ? " selected" : ""}" data-level="${option.value}">
      <b>${option.short}</b>
      <span><strong>${option.label}</strong><em>${option.blurb}</em></span>
    </button>`).join("")}</div>`;
}

function showLevelSheet(code, index) {
  const skill = SKILLS.find((item) => item.code === code);
  const current = Number(skillProgress(code).rounds[index] ? skillProgress(code).rounds[index].level : 0) || 0;
  openSheet(`
    <h2>${escapeHtml(skill.name)}</h2>
    <p>${roundLabel(index)} &middot; kies het behaalde niveau</p>
    ${levelChoices(LEVELS, current)}
    <button class="danger-button" data-level="0">Niveau leegmaken</button>
  `, (backdrop, close) => {
    backdrop.querySelectorAll("[data-level]").forEach((button) => {
      button.addEventListener("click", () => {
        const before = semesterSummary().met;
        skillProgress(code).rounds[index].level = Number(button.dataset.level);
        persist(Number(button.dataset.level) ? "Niveau opgeslagen" : "Niveau verwijderd");
        close();
        refreshTrack();
        celebrateIfComplete(before);
      });
    });
  });
}

function showTaskSheet(layerId, activityId) {
  const layer = LAYERS.find((item) => item.id === layerId);
  const activity = ACTIVITIES.find((item) => item.id === activityId);
  openSheet(`
    <h2>${activity.name}</h2>
    <p>${layer.name} &middot; kies het beheersingsniveau</p>
    ${levelChoices(TASK_LEVELS, taskLevel(layerId, activityId))}
    <button class="danger-button" data-level="0">Niveau leegmaken</button>
  `, (backdrop, close) => {
    backdrop.querySelectorAll("[data-level]").forEach((button) => {
      button.addEventListener("click", () => {
        const before = semesterSummary().met;
        setTaskLevel(layerId, activityId, Number(button.dataset.level));
        persist(Number(button.dataset.level) ? "Beroepstaak opgeslagen" : "Niveau verwijderd");
        close();
        refreshTrack();
        celebrateIfComplete(before);
      });
    });
  });
}

function showKpmSheet(index) {
  const entry = kpmEntries()[index];
  if (!entry) return;
  openSheet(`
    <h2>KPM-module</h2>
    <p>Naam en behaald niveau</p>
    <label class="field">
      <span>Naam</span>
      <input type="text" id="kpmName" value="${escapeHtml(entry.name || "")}" placeholder="bijvoorbeeld: Security Testing" />
    </label>
    ${levelChoices(TASK_LEVELS, Number(entry.level) || 0)}
    <button class="danger-button" data-level="0">Niveau leegmaken</button>
  `, (backdrop, close) => {
    const input = backdrop.querySelector("#kpmName");
    backdrop.querySelectorAll("[data-level]").forEach((button) => {
      button.addEventListener("click", () => {
        const before = semesterSummary().met;
        entry.name = input.value.trim();
        entry.level = Number(button.dataset.level);
        persist("Module opgeslagen");
        close();
        refreshTrack();
        celebrateIfComplete(before);
      });
    });
  });
}

function showNoteSheet(code, index) {
  const round = skillProgress(code).rounds[index];
  openSheet(`
    <h2>Bewijs</h2>
    <p>${roundLabel(index)} &middot; waar heb je dit laten zien?</p>
    <label class="field">
      <span>Project of bewijsstuk</span>
      <textarea id="noteText" rows="3" placeholder="bijvoorbeeld: sprint 3 van het Move-project">${escapeHtml(round.note || "")}</textarea>
    </label>
    <button class="primary-button" id="saveNote">Opslaan</button>
  `, (backdrop, close) => {
    backdrop.querySelector("#saveNote").addEventListener("click", () => {
      round.note = backdrop.querySelector("#noteText").value.trim();
      persist("Bewijs opgeslagen");
      close();
      refreshTrack();
    });
  });
}

function celebrateIfComplete(wasMet) {
  if (wasMet || !semesterSummary().met) return;
  setTimeout(() => { view = "complete"; render(); }, 700);
}

/* ---------- instellingen en back-up ---------- */

function showSettings() {
  const theme = state.theme || "system";
  openSheet(`
    <h2>Instellingen</h2>
    <p>Thema, semester en back-up</p>
    <div class="segmented" role="group" aria-label="Thema">
      ${[["system", "Systeem"], ["light", "Licht"], ["dark", "Donker"]].map(([id, label]) =>
        `<button class="${theme === id ? "on" : ""}" data-theme="${id}">${label}</button>`).join("")}
    </div>
    <button class="ghost-button wide" id="changeSemester">Semester wijzigen</button>
    <p class="settings-note">Je voortgang staat alleen op dit apparaat. Maak af en toe een back-up.</p>
    <div class="button-row">
      <button class="primary-button" id="doExport">Back-up maken</button>
      <button class="ghost-button" id="doImport">Terugzetten</button>
    </div>
  `, (backdrop, close) => {
    backdrop.querySelectorAll("[data-theme]").forEach((button) => {
      button.addEventListener("click", () => {
        state.theme = button.dataset.theme;
        persist();
        applyTheme();
        backdrop.querySelectorAll("[data-theme]").forEach((other) => other.classList.toggle("on", other === button));
      });
    });
    backdrop.querySelector("#changeSemester").addEventListener("click", () => { close(); view = "setup"; render(); });
    backdrop.querySelector("#doExport").addEventListener("click", () => { close(); showExport(); });
    backdrop.querySelector("#doImport").addEventListener("click", () => { close(); showImport(); });
  });
}

function showExport() {
  const payload = exportPayload();
  openSheet(`
    <h2>Back-up maken</h2>
    <p>Bewaar dit in Drive, of stuur het naar jezelf.</p>
    <textarea class="payload" id="payload" rows="6" readonly>${escapeHtml(payload)}</textarea>
    <div class="button-row">
      <button class="primary-button" id="copyPayload">Kopieer</button>
      <button class="ghost-button" id="downloadPayload">Download</button>
    </div>
  `, (backdrop, close) => {
    backdrop.querySelector("#copyPayload").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(payload);
        showToast("Gekopieerd");
      } catch {
        // Klembordtoegang kan geweigerd zijn; dan selecteren zodat de gebruiker zelf kopieert.
        backdrop.querySelector("#payload").select();
        showToast("Selecteer en kopieer handmatig");
      }
    });
    backdrop.querySelector("#downloadPayload").addEventListener("click", () => {
      const url = URL.createObjectURL(new Blob([payload], { type: "application/json" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = exportFilename();
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      close();
    });
  });
}

function showImport() {
  openSheet(`
    <h2>Back-up terugzetten</h2>
    <p>Dit vervangt je huidige voortgang.</p>
    <input type="file" id="pickFile" accept="application/json,.json" />
    <label class="field">
      <span>of plak de inhoud</span>
      <textarea id="pastePayload" rows="5" placeholder='{ "app": "open-ict-voortgang", ... }'></textarea>
    </label>
    <p class="sheet-error" id="importError" hidden></p>
    <button class="primary-button" id="confirmImport">Terugzetten</button>
  `, (backdrop, close) => {
    const error = backdrop.querySelector("#importError");
    const paste = backdrop.querySelector("#pastePayload");
    const fail = (message) => { error.textContent = message; error.hidden = false; };

    backdrop.querySelector("#pickFile").addEventListener("change", async (event) => {
      const file = event.target.files && event.target.files[0];
      if (!file) return;
      paste.value = await file.text();
      error.hidden = true;
    });

    backdrop.querySelector("#confirmImport").addEventListener("click", () => {
      const text = paste.value.trim();
      if (!text) { fail("Kies een bestand of plak de inhoud."); return; }
      const result = importPayload(text);
      if (!result.ok) { fail(result.error); return; }
      close();
      view = state.selectedSemesterId ? "main" : "setup";
      expandedSkill = "";
      render();
      showToast("Voortgang teruggezet (" + result.semesters + " semesters)");
    });
  });
}

/* ---------- start ---------- */

applyTheme();
render();
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
}
