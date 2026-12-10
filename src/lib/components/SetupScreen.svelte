<script lang="ts">
  import { app, chooseSemester, openSheet } from "#lib/store.svelte.js";
  import { SEMESTERS, isSemesterMet } from "#lib/model.js";
  import Topbar from "./Topbar.svelte";

  let { completed = false }: { completed?: boolean } = $props();

  const changing = $derived(!completed && Boolean(app.state.selectedSemesterId));
  const hasProgress = $derived(Object.keys(app.state.progress).length > 0);
  const title = $derived(completed ? "Goed bezig." : changing ? "Kies je semester" : "Waar zit je nu?");
  const lede = $derived(
    completed
      ? "Alle eisen van dit semester zijn gehaald. Kies je volgende semester om verder te gaan."
      : changing
        ? "Kies het semester waar je nu mee bezig bent."
        : "Kies je huidige semester. Daarna opent de app direct op jouw voortgang."
  );
</script>

<div class="app-shell">
  <div class="page">
    <Topbar />
    <section class="panel setup">
      <p class="eyebrow">{completed ? "Semester afgerond" : changing ? "Semester" : "Eerste keer"}</p>
      <h2>{title}</h2>
      <p class="lede">{lede}</p>
      {#if !app.code && hasProgress}
        <button class="save-banner" onclick={() => openSheet("save")}>
          <span class="save-banner-copy">
            <strong>Bewaar je voortgang</strong>
            <span>Maak een code aan en ga later verder waar je was.</span>
          </span>
          <span class="save-banner-action">Code maken</span>
        </button>
      {/if}
      <ol class="semester-list">
        {#each SEMESTERS as semester, index (semester.id)}
          {@const done = isSemesterMet(app.state, semester)}
          {@const isCurrent = semester.id === app.state.selectedSemesterId}
          <li>
            <button class={["semester-choice", { current: isCurrent }]} onclick={() => chooseSemester(semester.id)}>
              <span class="semester-step">{done ? "✓" : index + 1}</span>
              <span class="semester-copy">
                <strong>{semester.title}</strong>
                <span>{semester.course}</span>
              </span>
              {#if isCurrent}
                <span class="semester-tag">nu</span>
              {:else if done}
                <span class="semester-tag done">klaar</span>
              {/if}
            </button>
          </li>
        {/each}
      </ol>
      <div class="setup-code">
        <span>Heb je al een code?</span>
        <button class="ghost-button" onclick={() => openSheet("load")}>Code invoeren</button>
      </div>
    </section>
    <p class="credit">Made by Rami Darkazouni</p>
  </div>
</div>
