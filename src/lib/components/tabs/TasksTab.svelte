<script lang="ts">
  import { app } from "#lib/store.svelte.js";
  import {
    ACTIVITIES,
    LAYERS,
    TASK_LEVELS,
    levelBlurb,
    levelLabel,
    shortLevel,
    taskKey,
    taskLevel,
    tasksResult
  } from "#lib/model.js";
  import LevelTrack from "../LevelTrack.svelte";
  import RuleBar from "../RuleBar.svelte";
  import TaskLevelSheet from "../sheets/TaskLevelSheet.svelte";

  let expandedLayer = $state(LAYERS[0]?.id ?? "GI");
  let taskSheet = $state<{ layerId: string; activityId: string } | null>(null);

  const result = $derived(tasksResult(app.state));

  function levelsFor(layerId: string): number[] {
    return ACTIVITIES.map((activity) => taskLevel(app.state, layerId, activity.id)).filter(Boolean);
  }
</script>

<RuleBar trackId="tasks" />
<p class="list-note">Een beroepstaak is een architectuurlaag gecombineerd met een activiteit: vijf lagen maal vijf activiteiten is 25 taken.</p>

{#each LAYERS as layer (layer.id)}
  {@const levels = levelsFor(layer.id)}
  {@const open = expandedLayer === layer.id}
  <section class={["group layer", { open }]}>
    <button class="group-head as-button" aria-expanded={open} onclick={() => (expandedLayer = open ? "" : layer.id)}>
      <span class="group-copy">
        <strong>{layer.name}</strong>
        <span>{levels.length ? levels.length + " van 5 taken vastgelegd" : "nog niets vastgelegd"}</span>
      </span>
      <span class="group-count">{levels.length ? shortLevel(Math.max(...levels)) : "–"}</span>
    </button>

    {#if open}
      {#each ACTIVITIES as activity (activity.id)}
        {@const level = taskLevel(app.state, layer.id, activity.id)}
        {@const counts = Boolean(result && result.assigned[taskKey(layer.id, activity.id)] !== undefined)}
        <button class={["row task", { counts }]} onclick={() => (taskSheet = { layerId: layer.id, activityId: activity.id })}>
          <span class="row-copy">
            <strong>{activity.name}</strong>
            <span>{level ? levelLabel(level) + " · " + levelBlurb(level) : "Nog niet vastgelegd"}</span>
          </span>
          <LevelTrack level={level || null} options={TASK_LEVELS} />
          <span class="row-level">{level ? shortLevel(level) : "–"}</span>
        </button>
      {/each}
    {/if}
  </section>
{/each}

{#if taskSheet}
  <TaskLevelSheet
    layerId={taskSheet.layerId}
    activityId={taskSheet.activityId}
    onclose={() => (taskSheet = null)}
  />
{/if}
