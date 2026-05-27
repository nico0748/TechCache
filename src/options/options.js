const STORAGE_KEY = "techcache.entries";

const entryCountEl = document.getElementById("entry-count");
const exportButton = document.getElementById("export-button");
const importInput = document.getElementById("import-input");
const clearButton = document.getElementById("clear-button");
const statusEl = document.getElementById("status");

async function readAll() {
  const result = await chrome.storage.local.get(STORAGE_KEY);
  return Array.isArray(result[STORAGE_KEY]) ? result[STORAGE_KEY] : [];
}

async function writeAll(entries) {
  await chrome.storage.local.set({ [STORAGE_KEY]: entries });
}

async function refreshCount() {
  const entries = await readAll();
  entryCountEl.textContent = String(entries.length);
}

function setStatus(message) {
  statusEl.textContent = message;
}

exportButton.addEventListener("click", async () => {
  const entries = await readAll();
  const blob = new Blob([JSON.stringify(entries, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `techcache-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  setStatus(`${entries.length} 件をエクスポートしました`);
});

importInput.addEventListener("change", async () => {
  const file = importInput.files?.[0];
  if (!file) return;
  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    if (!Array.isArray(parsed)) throw new Error("配列ではありません");
    await writeAll(parsed);
    setStatus(`${parsed.length} 件をインポートしました`);
    await refreshCount();
  } catch (error) {
    setStatus(`インポートに失敗: ${error.message}`);
  } finally {
    importInput.value = "";
  }
});

clearButton.addEventListener("click", async () => {
  if (!confirm("すべてのキャッシュを削除します。よろしいですか?")) return;
  await writeAll([]);
  setStatus("すべて削除しました");
  await refreshCount();
});

refreshCount();
