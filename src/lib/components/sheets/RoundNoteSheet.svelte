<script lang="ts">
  import { untrack } from "svelte";
  import { app, setSkillRoundNote, showToast } from "#lib/store.svelte.js";
  import { roundLabel, skillRounds } from "#lib/model.js";
  import Modal from "../Modal.svelte";

  let { code, index, onclose }: {
    code: string;
    index: number;
    onclose: () => void;
  } = $props();

  let text = $state(untrack(() => skillRounds(app.state, code)[index]?.note ?? ""));

  function save(): void {
    setSkillRoundNote(code, index, text.trim());
    showToast("Bewijs opgeslagen");
    onclose();
  }
</script>

<Modal title="Bewijs" subtitle={`${roundLabel(index)} · waar heb je dit laten zien?`} {onclose}>
  <label class="field">
    <span>Project of bewijsstuk</span>
    <textarea rows="3" bind:value={text} maxlength="1000" placeholder="bijvoorbeeld: sprint 3 van het Move-project"></textarea>
  </label>
  <button class="primary-button" onclick={save}>Opslaan</button>
</Modal>
