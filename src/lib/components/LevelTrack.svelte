<script>
  import { LEVELS } from "#lib/model.js";

  let { level = null, options = LEVELS } = $props();
</script>

<span class="level-track" aria-hidden="true">
  {#each options as option (option.value)}
    <i class:on={level !== null && level >= option.value}></i>
  {/each}
</span>
