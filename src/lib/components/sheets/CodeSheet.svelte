<script lang="ts">
  import { app, closeSheet, showToast } from "#lib/store.svelte.js";
  import { formatCode } from "#lib/code.js";
  import Modal from "../Modal.svelte";

  const code = $derived(formatCode(app.code));

  async function copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(code);
      showToast("Code gekopieerd");
    } catch {
      showToast("Kopiëren lukt niet; selecteer de code zelf.");
    }
  }
</script>

<Modal title="Je code" subtitle="Bewaar deze code. Hiermee kom je later weer in je voortgang." onclose={closeSheet}>
  <div class="code-display">{code}</div>
  <button class="primary-button" onclick={copy}>Kopieer code</button>
  <p class="settings-note">De code werkt als een wachtwoord. Bewaar hem in je wachtwoordmanager of ergens veilig. Zonder code kan de voortgang niet worden teruggehaald.</p>
  <button class="ghost-button wide" onclick={closeSheet}>Ik heb de code bewaard</button>
</Modal>
