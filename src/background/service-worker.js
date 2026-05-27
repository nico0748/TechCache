import { addEntry, listEntries, removeEntry, searchEntries } from "./storage.js";

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  handleMessage(message)
    .then((data) => sendResponse({ ok: true, data }))
    .catch((error) => sendResponse({ ok: false, error: error.message }));
  return true;
});

async function handleMessage(message) {
  switch (message?.type) {
    case "entry.add":
      return addEntry(message.payload);
    case "entry.list":
      return listEntries();
    case "entry.remove":
      return removeEntry(message.payload.id);
    case "entry.search":
      return searchEntries(message.payload.query);
    default:
      throw new Error(`unknown message type: ${message?.type}`);
  }
}
