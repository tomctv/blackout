// Shows in the toolbar whether dark mode is on for each tab.

/** Returns the icon files for a state, matching a dark or light toolbar. */
function iconPaths(enabled, darkToolbar) {
  const name = `${enabled ? "on" : "off"}-${darkToolbar ? "dark" : "light"}`;
  return { 16: `/icons/${name}-16.png`, 32: `/icons/${name}-32.png` };
}

/** Sets the icon of the tabs that don't run content.js, such as browser pages. */
function setDefaultIcon(darkToolbar) {
  return chrome.action.setIcon({ path: iconPaths(false, darkToolbar) });
}

async function updateTab(tabId, { enabled, darkToolbar }) {
  try {
    await chrome.action.setIcon({ tabId, path: iconPaths(enabled, darkToolbar) });
    await chrome.action.setTitle({ tabId, title: enabled ? "Blackout (on)" : "Blackout" });
  } catch {
    // The tab was closed in the meantime.
  }
}

// Service workers can't read the browser theme, so content.js reports it.
chrome.runtime.onMessage.addListener((state, { tab }) => {
  if (!tab) return;
  updateTab(tab.id, state);
  setDefaultIcon(state.darkToolbar);
  chrome.storage.local.set({ darkToolbar: state.darkToolbar });
});

// The default icon is lost when the browser closes.
chrome.runtime.onStartup.addListener(async () => {
  const { darkToolbar } = await chrome.storage.local.get("darkToolbar");
  if (darkToolbar !== undefined) setDefaultIcon(darkToolbar);
});
