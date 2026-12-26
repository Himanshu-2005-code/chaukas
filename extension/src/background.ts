/* Right-click any selected text or link → check it in Unbait. */
const SITE = "https://unbait-app.vercel.app/";

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({ id: "unbait-text", title: "Check this text with Unbait", contexts: ["selection"] });
  chrome.contextMenus.create({ id: "unbait-link", title: "Check this link with Unbait", contexts: ["link"] });
  chrome.storage.sync.get({ guard: true }, (s) => chrome.storage.sync.set(s));
});

chrome.contextMenus.onClicked.addListener((info) => {
  const text = info.menuItemId === "unbait-link" ? info.linkUrl : info.selectionText;
  if (!text) return;
  const kind = info.menuItemId === "unbait-link" ? "link" : "message";
  chrome.tabs.create({ url: `${SITE}?k=${kind}&text=${encodeURIComponent(text.slice(0, 4000))}` });
});
