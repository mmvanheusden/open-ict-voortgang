<script lang="ts">
  import { LEVELS } from "#lib/model.js";
  import type { LevelOption } from "#lib/model.js";

  let { level = null, options = LEVELS }: {
    level?: number | null;
    options?: LevelOption[];
  } = $props();
</script>

<span class="level-track" aria-hidden="true">
  {#each options as option (option.value)}
    <i class={{ on: level !== null && level >= option.value }}></i>
  {/each}
</span>
