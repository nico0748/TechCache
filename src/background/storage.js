const STORAGE_KEY = "techcache.entries";
const MAX_NOTE_LENGTH = 500;

async function readAll() {
  const result = await chrome.storage.local.get(STORAGE_KEY);
  return Array.isArray(result[STORAGE_KEY]) ? result[STORAGE_KEY] : [];
}

async function writeAll(entries) {
  await chrome.storage.local.set({ [STORAGE_KEY]: entries });
}

export async function listEntries() {
  const entries = await readAll();
  return [...entries].sort((a, b) => b.savedAt - a.savedAt);
}

export async function addEntry(payload) {
  if (!payload?.url) throw new Error("url is required");
  const note = (payload.note ?? "").slice(0, MAX_NOTE_LENGTH);
  const entry = {
    id: crypto.randomUUID(),
    url: payload.url,
    title: payload.title ?? payload.url,
    note,
    savedAt: Date.now(),
    starred: false,
  };
  const entries = await readAll();
  entries.push(entry);
  await writeAll(entries);
  return entry;
}

export async function removeEntry(id) {
  const entries = await readAll();
  const next = entries.filter((e) => e.id !== id);
  await writeAll(next);
  return { removed: entries.length - next.length };
}

export async function searchEntries(query) {
  const entries = await listEntries();
  const q = (query ?? "").trim().toLowerCase();
  if (!q) return entries;
  return entries.filter((e) =>
    [e.title, e.url, e.note].some((field) =>
      (field ?? "").toLowerCase().includes(q),
    ),
  );
}
