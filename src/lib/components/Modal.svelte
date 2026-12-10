<script lang="ts">
  import type { Snippet } from "svelte";

  let { title, subtitle = "", onclose, children }: {
    title: string;
    subtitle?: string;
    onclose: () => void;
    children: Snippet;
  } = $props();

  function handleKeydown(event: KeyboardEvent) {
    if (event.key === "Escape") onclose();
  }
</script>

<svelte:window onkeydown={handleKeydown} />

<div
  class="backdrop"
  role="presentation"
  onclick={(event) => {
    if (event.target === event.currentTarget) onclose();
  }}
>
  <div class="sheet" role="dialog" aria-modal="true" aria-label={title}>
    <h2>{title}</h2>
    {#if subtitle}<p>{subtitle}</p>{/if}
    {@render children()}
  </div>
</div>
