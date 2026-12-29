const site = document.getElementById("site");
const toggle = document.getElementById("toggle");

document.getElementById("version").textContent = `v${chrome.runtime.getManifest().version}`;

async function init() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const url = URL.parse(tab?.url ?? "");

  if (!url || !["http:", "https:"].includes(url.protocol)) {
    site.textContent = "Not available here";
    return;
  }

  const key = siteKey(url.hostname);
  const stored = await chrome.storage.local.get(key);

  site.textContent = siteName(url.hostname);
  site.title = site.textContent;
  toggle.checked = Boolean(stored[key]);
  toggle.disabled = false;

  toggle.addEventListener("change", () => {
    if (toggle.checked) {
      chrome.storage.local.set({ [key]: true });
    } else {
      chrome.storage.local.remove(key);
    }
  });
}

init();
