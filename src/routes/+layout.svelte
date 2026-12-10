<script>
  import "../app.css";
  import { onMount } from "svelte";
  import { app, init } from "#lib/store.svelte.js";

  let { children } = $props();

  onMount(() => {
    init();
  });

  $effect(() => {
    const theme = app.state.theme || "system";
    if (theme === "system") document.documentElement.removeAttribute("data-theme");
    else document.documentElement.setAttribute("data-theme", theme);
  });
</script>

{@render children()}
