const currentTitleEl = document.getElementById("current-title");
const currentUrlEl = document.getElementById("current-url");
const noteInput = document.getElementById("note-input");
const saveButton = document.getElementById("save-button");
const searchInput = document.getElementById("search-input");
const entriesEl = document.getElementById("entries");
const emptyStateEl = document.getElementById("empty-state");

let activeTab = null;

async function sendMessage(message) {
  const response = await chrome.runtime.sendMessage(message);
  if (!response?.ok) throw new Error(response?.error ?? "unknown error");
  return response.data;
}

async function refreshList() {
  const query = searchInput.value;
  const entries = query
    ? await sendMessage({ type: "entry.search", payload: { query } })
    : await sendMessage({ type: "entry.list" });
  render(entries);
}

function render(entries) {
  entriesEl.innerHTML = "";
  emptyStateEl.hidden = entries.length > 0;

  for (const entry of entries) {
    const li = document.createElement("li");

    const row = document.createElement("div");
    row.className = "tc-entry-row";

    const main = document.createElement("div");
    main.className = "tc-entry-main";

    const title = document.createElement("div");
    title.className = "tc-entry-title";
    const link = document.createElement("a");
    link.href = entry.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = entry.title;
    title.appendChild(link);

    const meta = document.createElement("div");
    meta.className = "tc-entry-meta";
    meta.textContent = `${formatDate(entry.savedAt)} · ${hostnameOf(entry.url)}`;

    main.append(title, meta);

    if (entry.note) {
      const note = document.createElement("div");
      note.className = "tc-entry-note";
      note.textContent = entry.note;
      main.appendChild(note);
    }

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "tc-remove";
    removeBtn.textContent = "削除";
    removeBtn.addEventListener("click", async () => {
      await sendMessage({ type: "entry.remove", payload: { id: entry.id } });
      await refreshList();
    });

    row.append(main, removeBtn);
    li.appendChild(row);
    entriesEl.appendChild(li);
  }
}

function formatDate(ms) {
  const d = new Date(ms);
  return d.toLocaleString();
}

function hostnameOf(url) {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

async function loadActiveTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  activeTab = tab ?? null;
  if (activeTab) {
    currentTitleEl.textContent = activeTab.title ?? activeTab.url ?? "(無題)";
    currentUrlEl.textContent = activeTab.url ?? "";
    saveButton.disabled = !activeTab.url;
  } else {
    currentTitleEl.textContent = "アクティブなタブがありません";
    saveButton.disabled = true;
  }
}

saveButton.addEventListener("click", async () => {
  if (!activeTab?.url) return;
  saveButton.disabled = true;
  try {
    await sendMessage({
      type: "entry.add",
      payload: {
        url: activeTab.url,
        title: activeTab.title ?? activeTab.url,
        note: noteInput.value,
      },
    });
    noteInput.value = "";
    await refreshList();
  } finally {
    saveButton.disabled = false;
  }
});

searchInput.addEventListener("input", () => {
  refreshList();
});

(async function init() {
  await loadActiveTab();
  await refreshList();
})();
