<script lang="ts">
  import { app, openSheet } from "#lib/store.svelte.js";
  import { TRACKS, trackResult } from "#lib/model.js";
  import type { TrackId } from "#lib/model.js";
  import Topbar from "./Topbar.svelte";
  import Hero from "./Hero.svelte";
  import SkillsTab from "./tabs/SkillsTab.svelte";
  import TasksTab from "./tabs/TasksTab.svelte";
  import KpmTab from "./tabs/KpmTab.svelte";

  let activeTrack = $state<TrackId>("skills");
</script>

<div class="app-shell">
  <div class="page">
    <Topbar />
    <Hero />

    {#if !app.code}
      <button class="save-banner" onclick={() => openSheet("save")}>
        <span class="save-banner-copy">
          <strong>Bewaar je voortgang</strong>
          <span>Maak een code aan en ga later verder waar je was.</span>
        </span>
        <span class="save-banner-action">Code maken</span>
      </button>
    {:else if app.saveStatus === "error"}
      <button class="save-banner error" onclick={() => openSheet("save")}>
        <span class="save-banner-copy">
          <strong>Opslaan ging mis</strong>
          <span>{app.saveError || "Probeer het opnieuw."}</span>
        </span>
        <span class="save-banner-action">Opnieuw</span>
      </button>
    {/if}

    <div class="tabs" role="tablist">
      {#each TRACKS as track (track.id)}
        {@const result = trackResult(app.state, track.id)}
        <button
          role="tab"
          class={["tab", { active: track.id === activeTrack }]}
          aria-selected={track.id === activeTrack}
          onclick={() => (activeTrack = track.id)}
        >
          <span>{track.label}</span>
          <b>{result ? result.have + "/" + result.need : "—"}</b>
        </button>
      {/each}
    </div>

    <section class="track">
      {#if activeTrack === "skills"}<SkillsTab />
      {:else if activeTrack === "tasks"}<TasksTab />
      {:else}<KpmTab />{/if}
    </section>
  </div>
</div>
