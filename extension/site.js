// Shared by the popup and the content script.

/** Returns the hostname used to identify a site, ignoring a leading "www.". */
function siteName(hostname) {
  return hostname.replace(/^www\./, "");
}

/** Returns the storage key that holds the dark mode setting of a site. */
function siteKey(hostname) {
  return `site:${siteName(hostname)}`;
}
