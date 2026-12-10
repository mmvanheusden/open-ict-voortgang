<script lang="ts">
  import { closeSheet, importProgress, showToast } from "#lib/store.svelte.js";
  import Modal from "../Modal.svelte";

  let text = $state("");
  let error = $state("");

  async function pickFile(input: HTMLInputElement): Promise<void> {
    const file = input.files?.[0];
    if (!file) return;
    text = await file.text();
    error = "";
  }

  function submit(): void {
    const content = text.trim();
    if (!content) {
      error = "Kies een bestand of plak de inhoud.";
      return;
    }
    const result = importProgress(content);
    if (!result.ok) {
      error = result.error;
      return;
    }
    closeSheet();
    showToast("Voortgang teruggezet (" + result.semesters + " semesters)");
  }
</script>

<Modal title="Back-up terugzetten" subtitle="Dit vervangt je huidige voortgang." onclose={closeSheet}>
  <input type="file" accept="application/json,.json" onchange={(event) => pickFile(event.currentTarget)} />
  <label class="field">
    <span>of plak de inhoud</span>
    <textarea rows="5" bind:value={text} placeholder={'{ "app": "open-ict-voortgang", ... }'}></textarea>
  </label>
  {#if error}<p class="sheet-error">{error}</p>{/if}
  <button class="primary-button" onclick={submit}>Terugzetten</button>
</Modal>
