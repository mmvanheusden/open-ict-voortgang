<script lang="ts">
  import { app, closeSheet, saveNow } from "#lib/store.svelte.js";
  import Modal from "../Modal.svelte";
</script>

<Modal title="Voortgang bewaren" subtitle="Je krijgt één code waarmee je er later weer in kunt." onclose={closeSheet}>
  <p class="settings-note">Je voortgang wordt op de server opgeslagen. De code die je krijgt is je toegang: bewaar hem goed.</p>
  <button class="primary-button" onclick={() => saveNow()} disabled={app.saveStatus === "saving"}>
    {app.saveStatus === "saving" ? "Bezig..." : "Maak mijn code"}
  </button>
</Modal>
