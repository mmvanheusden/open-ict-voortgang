<script lang="ts">
  import {
    app,
    closeSheet,
    openSheet,
    resetProgress,
    saveNow,
    setTheme,
    showToast
  } from "#lib/store.svelte.js";
  import { formatCode } from "#lib/code.js";
  import type { Theme } from "#lib/model.js";
  import Modal from "../Modal.svelte";

  const themes: Array<[Theme, string]> = [
    ["system", "Systeem"],
    ["light", "Licht"],
    ["dark", "Donker"]
  ];

  const theme = $derived(app.state.theme || "system");

  async function copyCode(): Promise<void> {
    try {
      await navigator.clipboard.writeText(formatCode(app.code));
      showToast("Code gekopieerd");
    } catch {
      showToast("Kopiëren lukt niet");
    }
  }

  function changeSemester(): void {
    closeSheet();
    app.view = "setup";
  }

  async function newProgress(): Promise<void> {
    const message = app.code
      ? "Opnieuw beginnen? Je huidige voortgang blijft op de server staan en is met je code terug te halen."
      : "Opnieuw beginnen? Je niet-bewaarde voortgang gaat verloren.";
    if (!confirm(message)) return;
    await resetProgress();
    showToast("Nieuwe voortgang gestart");
  }
</script>

<Modal title="Instellingen" subtitle="Thema, semester, code en back-up" onclose={closeSheet}>
  <div class="segmented" role="group" aria-label="Thema">
    {#each themes as [id, label] (id)}
      <button class={{ on: theme === id }} onclick={() => setTheme(id)}>{label}</button>
    {/each}
  </div>

  {#if app.code}
    <div class="settings-code">
      <p class="rule-eyebrow">Jouw code</p>
      <code>{formatCode(app.code)}</code>
      <div class="button-row">
        <button class="ghost-button" onclick={copyCode}>Kopiëren</button>
        <button class="ghost-button" onclick={() => openSheet("code")}>Toon code</button>
      </div>
      <p class="settings-note">Met deze code open je je voortgang op elk toestel. Bewaar hem goed; zonder code is je voortgang niet terug te halen.</p>
    </div>
  {:else}
    <div class="settings-code">
      <p class="rule-eyebrow">Nog geen code</p>
      <p class="settings-note">Bewaar je voortgang om een code te krijgen. Met die code kom je er later weer in.</p>
      <button class="primary-button" onclick={() => saveNow()} disabled={app.saveStatus === "saving"}>
        {app.saveStatus === "saving" ? "Bezig..." : "Code maken"}
      </button>
    </div>
  {/if}

  <button class="ghost-button wide" onclick={() => openSheet("load")}>Andere code invoeren</button>
  <button class="ghost-button wide" onclick={changeSemester}>Semester wijzigen</button>

  <div class="settings-backup">
    <p class="rule-eyebrow">Back-up</p>
    <p class="settings-note">Je voortgang staat op de server. Maak af en toe een back-up voor de zekerheid.</p>
    <div class="button-row">
      <button class="primary-button" onclick={() => openSheet("export")}>Back-up maken</button>
      <button class="ghost-button" onclick={() => openSheet("import")}>Terugzetten</button>
    </div>
  </div>

  {#if app.code}
    <button class="danger-button" onclick={newProgress}>Nieuwe voortgang beginnen</button>
  {/if}
</Modal>
