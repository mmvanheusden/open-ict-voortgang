<script lang="ts">
  import { app } from "#lib/store.svelte.js";
</script>

<div class={["toast", { show: Boolean(app.toast) }]} role="status" aria-live="polite">{app.toast}</div>
