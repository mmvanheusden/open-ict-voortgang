<script lang="ts">
  import { untrack } from "svelte";
  import { app, updateKpm, showToast } from "#lib/store.svelte.js";
  import { TASK_LEVELS, kpmEntries } from "#lib/model.js";
  import Modal from "../Modal.svelte";

  let { index, onclose }: { index: number; onclose: () => void } = $props();

  const entry = $derived(kpmEntries(app.state)[index]);
  let name = $state(untrack(() => entry?.name ?? ""));
  let level = $state(untrack(() => Number(entry?.level) || 0));

  function save(value: number = level): void {
    updateKpm(index, { name: name.trim(), level: value });
    showToast("Module opgeslagen");
    onclose();
  }
</script>

<Modal title="KPM-module" subtitle="Naam en behaald niveau" {onclose}>
  <label class="field">
    <span>Naam</span>
    <input type="text" bind:value={name} maxlength="200" placeholder="bijvoorbeeld: Security Testing" />
  </label>

  <div class="choices">
    {#each TASK_LEVELS as option (option.value)}
      <button class={["choice", { selected: level === option.value }]} onclick={() => (level = option.value)}>
        <b>{option.short}</b>
        <span><strong>{option.label}</strong><em>{option.blurb}</em></span>
      </button>
    {/each}
  </div>

  <button class="primary-button kpm-save" onclick={() => save()}>Opslaan</button>
  <button class="danger-button" onclick={() => save(0)}>Niveau leegmaken</button>
</Modal>
