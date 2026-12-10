<script lang="ts">
  import { app } from "#lib/store.svelte.js";
  import { currentSemester, semesterSummary } from "#lib/model.js";

  const semester = $derived(currentSemester(app.state));
  const summary = $derived(semesterSummary(app.state));
</script>

<section class={["hero", { met: summary.met }]}>
  <div class="hero-head">
    <span class="pill">{semester.title}</span>
    <span class="pill ghost">{summary.percent}%</span>
  </div>
  <h2>{semester.course}</h2>
  <p>{summary.met ? "Alle eisen voor dit semester gehaald" : "Nog niet compleet — kijk per onderdeel wat er mist"}</p>
  <div class="hero-meter"><i style="--fill:{summary.percent}%"></i></div>
  <div class="hero-tracks">
    {#each summary.parts as part (part.track.id)}
      <div class={["hero-track", { met: Boolean(part.result?.met) }]}>
        <span>{part.track.short}</span>
        <b>{part.result ? part.result.have + "/" + part.result.need : "—"}</b>
        <i style="--fill:{part.result ? part.result.percent : 0}%"></i>
      </div>
    {/each}
  </div>
  {#if summary.manual}<p class="hero-note">Onderdelen zonder telbare eis beoordeel je zelf.</p>{/if}
</section>
