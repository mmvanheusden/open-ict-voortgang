<script lang="ts">
  import "../app.css";
  import { onMount } from "svelte";
  import type { Snippet } from "svelte";
  import { app, init } from "#lib/store.svelte.js";

  let { children }: { children: Snippet } = $props();

  onMount(() => {
    init();
  });

  $effect(() => {
    const theme = app.state.theme || "system";
    if (theme === "system") delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = theme;
  });
</script>

{@render children()}
