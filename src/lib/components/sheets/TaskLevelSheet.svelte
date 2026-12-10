<script lang="ts">
  import { app, setTaskLevel, showToast } from "#lib/store.svelte.js";
  import { ACTIVITIES, LAYERS, TASK_LEVELS, taskLevel } from "#lib/model.js";
  import Modal from "../Modal.svelte";

  let { layerId, activityId, onclose }: {
    layerId: string;
    activityId: string;
    onclose: () => void;
  } = $props();

  const layer = $derived(LAYERS.find((item) => item.id === layerId));
  const activity = $derived(ACTIVITIES.find((item) => item.id === activityId));
  const current = $derived(taskLevel(app.state, layerId, activityId));

  function choose(level: number): void {
    setTaskLevel(layerId, activityId, level);
    showToast(level ? "Beroepstaak opgeslagen" : "Niveau verwijderd");
    onclose();
  }
</script>

<Modal title={activity?.name ?? "Beroepstaak"} subtitle={`${layer?.name ?? ""} · kies het beheersingsniveau`} {onclose}>
  <div class="choices">
    {#each TASK_LEVELS as option (option.value)}
      <button class={["choice", { selected: current === option.value }]} onclick={() => choose(option.value)}>
        <b>{option.short}</b>
        <span><strong>{option.label}</strong><em>{option.blurb}</em></span>
      </button>
    {/each}
  </div>
  <button class="danger-button" onclick={() => choose(0)}>Niveau leegmaken</button>
</Modal>
