<script lang="ts">
  import { closeSheet, exportText, showToast } from "#lib/store.svelte.js";
  import { exportFilename } from "#lib/model.js";
  import Modal from "../Modal.svelte";

  const payload = exportText();

  async function copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(payload);
      showToast("Gekopieerd");
    } catch {
      showToast("Selecteer en kopieer handmatig");
    }
  }

  function download(): void {
    const url = URL.createObjectURL(new Blob([payload], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = exportFilename();
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    closeSheet();
  }
</script>

<Modal title="Back-up maken" subtitle="Bewaar dit in Drive, of stuur het naar jezelf." onclose={closeSheet}>
  <textarea class="payload" id="payload" rows="6" readonly>{payload}</textarea>
  <div class="button-row">
    <button class="primary-button" onclick={copy}>Kopieer</button>
    <button class="ghost-button" onclick={download}>Download</button>
  </div>
</Modal>
