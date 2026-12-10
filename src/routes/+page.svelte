<script lang="ts">
  import { app } from "#lib/store.svelte.js";
  import SetupScreen from "#lib/components/SetupScreen.svelte";
  import MainScreen from "#lib/components/MainScreen.svelte";
  import Toast from "#lib/components/Toast.svelte";
  import SettingsSheet from "#lib/components/sheets/SettingsSheet.svelte";
  import CodeSheet from "#lib/components/sheets/CodeSheet.svelte";
  import LoadSheet from "#lib/components/sheets/LoadSheet.svelte";
  import SaveSheet from "#lib/components/sheets/SaveSheet.svelte";
  import ExportSheet from "#lib/components/sheets/ExportSheet.svelte";
  import ImportSheet from "#lib/components/sheets/ImportSheet.svelte";
</script>

{#if !app.ready}
  <div class="app-shell">
    <div class="page">
      <p class="loading">Laden...</p>
    </div>
  </div>
{:else if app.view === "setup"}
  <SetupScreen />
{:else if app.view === "complete"}
  <SetupScreen completed />
{:else}
  <MainScreen />
{/if}

{#if app.sheet === "settings"}<SettingsSheet />{/if}
{#if app.sheet === "code"}<CodeSheet />{/if}
{#if app.sheet === "load"}<LoadSheet />{/if}
{#if app.sheet === "save"}<SaveSheet />{/if}
{#if app.sheet === "export"}<ExportSheet />{/if}
{#if app.sheet === "import"}<ImportSheet />{/if}

<Toast />
