<script lang="ts">
  import { app, setSkillRoundLevel, showToast } from "#lib/store.svelte.js";
  import { LEVELS, SKILLS, roundLabel, skillRounds } from "#lib/model.js";
  import Modal from "../Modal.svelte";

  let { code, index, onclose }: {
    code: string;
    index: number;
    onclose: () => void;
  } = $props();

  const skill = $derived(SKILLS.find((item) => item.code === code));
  const current = $derived(Number(skillRounds(app.state, code)[index]?.level || 0));

  function choose(level: number): void {
    setSkillRoundLevel(code, index, level);
    showToast(level ? "Niveau opgeslagen" : "Niveau verwijderd");
    onclose();
  }
</script>

<Modal title={skill?.name ?? "Vaardigheid"} subtitle={`${roundLabel(index)} · kies het behaalde niveau`} {onclose}>
  <div class="choices">
    {#each LEVELS as option (option.value)}
      <button class={["choice", { selected: current === option.value }]} onclick={() => choose(option.value)}>
        <b>{option.short}</b>
        <span><strong>{option.label}</strong><em>{option.blurb}</em></span>
      </button>
    {/each}
  </div>
  <button class="danger-button" onclick={() => choose(0)}>Niveau leegmaken</button>
</Modal>
