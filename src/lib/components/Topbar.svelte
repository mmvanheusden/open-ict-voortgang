<script lang="ts">
  import { app, openSheet, saveNow } from "#lib/store.svelte.js";

  const label = $derived(
    app.saveStatus === "saving"
      ? "Bewaren..."
      : app.dirty || !app.code
        ? "Bewaren"
        : "Bewaard"
  );
</script>

<header class="topbar">
  <span class="hu-logo" aria-hidden="true">HU</span>
  <span class="brand">
    <strong>Open ICT</strong>
    <span>Voortgang per vaardigheid</span>
  </span>
  {#if app.code || app.state.selectedSemesterId}
  <button
    class={["save-pill", {
      saved: app.code && !app.dirty && app.saveStatus !== "error",
      dirty: !app.code || app.dirty,
      error: app.saveStatus === "error"
    }]}
    onclick={() => saveNow()}
    aria-label={label}
    title={label}
  >
    <svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor"
      stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M6 15h8.5a3 3 0 0 0 .4-5.97A4.5 4.5 0 0 0 6.3 8.2 3.5 3.5 0 0 0 6 15Z" />
      {#if app.code && !app.dirty && app.saveStatus !== "error"}
        <path d="m8 11.5 1.5 1.5 2.5-2.5" />
      {:else}
        <path d="M10 9v4M8 11h4" />
      {/if}
    </svg>
    <span>{label}</span>
  </button>
  {/if}
  <button class="icon-button" onclick={() => openSheet("settings")} aria-label="Instellingen">
    <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" fill="none"
      stroke="currentColor" stroke-width="1.7" stroke-linecap="round">
      <path d="M3 6h9M15.5 6H17M3 14h3.5M10 14h7" />
      <circle cx="13.8" cy="6" r="1.9" />
      <circle cx="8.2" cy="14" r="1.9" />
    </svg>
  </button>
</header>
