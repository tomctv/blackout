const key = siteKey(location.hostname);
const root = document.documentElement;
const darkTheme = matchMedia("(prefers-color-scheme: dark)");

function render(enabled) {
  root.toggleAttribute("data-blackout", Boolean(enabled));
  root.removeAttribute("data-blackout-fill");
  fillBackground();

  if (enabled) {
    watchSurfaces();
  } else {
    unwatchSurfaces();
  }

  updateIcon();
}

/** Asks background.js to show the state of this page in the toolbar. */
function updateIcon() {
  // A page loaded in advance isn't in the tab yet.
  if (document.prerendering) return;

  chrome.runtime.sendMessage({
    enabled: root.hasAttribute("data-blackout"),
    darkToolbar: darkTheme.matches,
  });
}

/**
 * The filter doesn't affect the browser's own white canvas, so a site that makes
 * its root transparent would stay white. Force a background on those pages.
 */
function fillBackground() {
  if (!root.hasAttribute("data-blackout")) return;

  if (getComputedStyle(root).backgroundColor === "rgba(0, 0, 0, 0)") {
    root.setAttribute("data-blackout-fill", "");
  }
}

async function restore() {
  const stored = await chrome.storage.local.get(key);
  render(stored[key]);
}

restore();

// The site's stylesheets may not be loaded yet when the setting is restored.
document.addEventListener("DOMContentLoaded", fillBackground);
window.addEventListener("load", fillBackground);

darkTheme.addEventListener("change", updateIcon);
document.addEventListener("prerenderingchange", updateIcon);

// Update open tabs as soon as the popup changes the setting.
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && key in changes) render(changes[key].newValue);
});

// Pages restored by the back/forward button may have missed a change.
window.addEventListener("pageshow", (event) => {
  if (event.persisted) restore();
});
