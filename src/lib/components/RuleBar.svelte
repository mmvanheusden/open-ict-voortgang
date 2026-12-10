<script>
  import { app } from "#lib/store.svelte.js";
  import { currentSemester, shortLevel, trackResult, trackRule } from "#lib/model.js";

  let { trackId } = $props();

  const semester = $derived(currentSemester(app.state));
  const result = $derived(trackResult(app.state, trackId));
  const rule = $derived(trackRule(trackId, semester));
  const rows = $derived(result ? result.rows.slice().sort((a, b) => a.level - b.level) : []);
</script>

<div class="rule-bar" class:met={Boolean(result?.met)}>
  <p class="rule-eyebrow">Eis voor dit semester</p>
  <strong>{rule}</strong>
  <p class="rule-status">
    {#if result}
      {result.met ? "Gehaald" : "Nog nodig: " + result.missing.join(" en ")}
    {:else}
      Wordt handmatig beoordeeld
    {/if}
  </p>
  {#if result}
    <div class="tier-chips">
      {#each rows as row (row.level)}
        <span class="chip" class:met={row.ids.length >= row.count}>{shortLevel(row.level)} {row.ids.length}/{row.count}</span>
      {/each}
    </div>
  {/if}
</div>
