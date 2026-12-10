<script lang="ts">
  import { addKpm, app, removeKpm, showToast } from "#lib/store.svelte.js";
  import { TASK_LEVELS, kpmEntries, kpmResult, levelBlurb, levelLabel, shortLevel } from "#lib/model.js";
  import LevelTrack from "../LevelTrack.svelte";
  import RuleBar from "../RuleBar.svelte";
  import KpmSheet from "../sheets/KpmSheet.svelte";

  let editIndex = $state<number | null>(null);

  const entries = $derived(kpmEntries(app.state));
  const result = $derived(kpmResult(app.state));

  function add(): void {
    editIndex = addKpm();
  }
</script>

<RuleBar trackId="kpm" />
<p class="list-note">KPM staat voor kennis en professioneel handelen. Voeg elke module toe die je hebt afgerond.</p>

{#if entries.length}
  <div class="kpm-list">
    {#each entries as entry, index (index)}
      {@const level = Number(entry.level) || 0}
      {@const counts = Boolean(result && result.assigned[String(index)] !== undefined)}
      <article class={["row kpm", { counts }]}>
        <button class="row-main" onclick={() => (editIndex = index)}>
          <span class="row-copy">
            <strong>{entry.name || "Naamloze module"}</strong>
            <span>{level ? levelLabel(level) + " · " + levelBlurb(level) : "Nog geen niveau"}</span>
          </span>
          <LevelTrack level={level || null} options={TASK_LEVELS} />
          <span class="row-level">{level ? shortLevel(level) : "–"}</span>
        </button>
        <button
          class="delete-button floating"
          aria-label="Module verwijderen"
          onclick={() => {
            removeKpm(index);
            showToast("Module verwijderd");
          }}
        >×</button>
      </article>
    {/each}
  </div>
{:else}
  <p class="empty">Nog geen modules toegevoegd.</p>
{/if}

<button class="ghost-button wide" onclick={add}>+ module toevoegen</button>

{#if editIndex !== null}
  <KpmSheet index={editIndex} onclose={() => (editIndex = null)} />
{/if}
