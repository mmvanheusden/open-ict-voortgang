<script lang="ts">
  import { app, closeSheet, loadCode } from "#lib/store.svelte.js";
  import { formatCode, isCompleteCode } from "#lib/code.js";
  import Modal from "../Modal.svelte";

  let value = $state("");
  let error = $state("");
  const complete = $derived(isCompleteCode(value));

  function onInput(input: HTMLInputElement): void {
    value = formatCode(input.value);
    error = "";
  }

  async function submit(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    error = "";
    if (!complete) {
      error = "Vul een volledige code van 16 tekens in.";
      return;
    }
    const result = await loadCode(value);
    if (!result.ok) {
      error = result.error || "Deze code is niet gevonden.";
      return;
    }
    closeSheet();
  }
</script>

<Modal title="Code invoeren" subtitle="Vul de code in die je kreeg toen je je voortgang bewaarde." onclose={closeSheet}>
  <form onsubmit={submit}>
    <label class="field">
      <span>Jouw code</span>
      <input
        class="code-input"
        value={value}
        oninput={(event) => onInput(event.currentTarget)}
        placeholder="XXXX-XXXX-XXXX-XXXX"
        autocomplete="off"
        autocapitalize="characters"
        spellcheck="false"
        maxlength="19"
      />
    </label>
    {#if error}<p class="sheet-error">{error}</p>{/if}
    <button class="primary-button" type="submit" disabled={!complete || app.loading}>
      {app.loading ? "Laden..." : "Openen"}
    </button>
  </form>
  <p class="settings-note">Je kunt de code met of zonder streepjes plakken. Zonder code is je oude voortgang niet meer op te halen.</p>
</Modal>
