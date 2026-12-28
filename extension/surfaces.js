// Keeps large areas that are already dark, such as headers and selected items,
// from turning light. content.css inverts the marked elements a second time.

const SURFACE = "data-blackout-surface";
const RAISE = "data-blackout-raise";
const STATIC = "data-blackout-static";
const ATTRIBUTES = [SURFACE, RAISE, STATIC];
const MIN_WIDTH = 200;
const MIN_HEIGHT = 32;
const SCAN_INTERVAL = 200;

const canvas = new OffscreenCanvas(1, 1).getContext("2d", { willReadFrequently: true });
const tones = new Map();

let watcher = null;
let timer = null;
let lastScan = 0;

/** Returns "dark", "light", or null for transparent and mid-tone colors. */
function measureTone(color) {
  // Drawing the color supports every CSS format, such as oklch().
  canvas.clearRect(0, 0, 1, 1);
  canvas.fillStyle = color;
  canvas.fillRect(0, 0, 1, 1);
  const [red, green, blue, alpha] = canvas.getImageData(0, 0, 1, 1).data;
  if (alpha < 230) return null;

  const brightness = (0.299 * red + 0.587 * green + 0.114 * blue) / 255;
  if (brightness < 0.35) return "dark";
  if (brightness > 0.65) return "light";
  return null;
}

function backgroundTone(element) {
  const color = getComputedStyle(element).backgroundColor;
  if (!tones.has(color)) tones.set(color, measureTone(color));
  return tones.get(color);
}

function isInTopLayer(element) {
  return element.matches(":modal, :popover-open, :fullscreen");
}

/** A filter would make fixed descendants scroll with the element. */
function hasFixedDescendant(element) {
  return [...element.querySelectorAll("*")].some(
    (child) =>
      getComputedStyle(child).position === "fixed" && child.checkVisibility() && !isInTopLayer(child),
  );
}

/** Returns the visible area, in square pixels, that two elements share. */
function overlap(first, second) {
  const a = first.getBoundingClientRect();
  const b = second.getBoundingClientRect();
  const width = Math.min(a.right, b.right) - Math.max(a.left, b.left);
  const height = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
  return Math.max(0, width) * Math.max(0, height);
}

/**
 * A filter also traps the z-index of descendants, so a menu that opens out of a
 * header would end up behind the page. Returns the attributes that raise the
 * whole surface to the level of the menu.
 */
function raiseAttributes(element) {
  const { position, zIndex } = getComputedStyle(element);
  const raised = element.hasAttribute(RAISE);
  if (zIndex !== "auto" && !raised) return {};

  const box = element.getBoundingClientRect();
  let level = 0;

  for (const child of element.querySelectorAll("*")) {
    const style = getComputedStyle(child);
    const childLevel = style.position === "static" ? 0 : Number.parseInt(style.zIndex, 10);
    if (!(childLevel > level) || !child.checkVisibility({ visibilityProperty: true })) continue;

    const { top, right, bottom, left } = child.getBoundingClientRect();
    if (top < box.top || right > box.right || bottom > box.bottom || left < box.left) level = childLevel;
  }

  if (level === 0) return {};
  const isStatic = position === "static" || element.hasAttribute(STATIC);
  return { [RAISE]: String(level), ...(isStatic && { [STATIC]: "" }) };
}

/** Tells whether light surfaces cover most of a dark one, leaving just a frame. */
function isFrame({ element, covered }) {
  return covered > (element.offsetWidth * element.offsetHeight) / 2;
}

/**
 * Finds the elements whose tone differs from the surface that contains them.
 * Returns the attributes to set on each one.
 */
function findSurfaces() {
  const { body, documentElement } = document;
  if (!body || [body, documentElement].some((page) => backgroundTone(page) === "dark")) return new Map();

  const page = { element: body, tone: "light", covered: 0 };
  const containers = new Map([[body, page]]);
  const surfaces = [];

  for (const element of body.querySelectorAll(":not(img, video, iframe, canvas, svg, svg *)")) {
    const container = containers.get(element.parentElement) ?? page;
    const topLayer = isInTopLayer(element);
    const large = element.offsetWidth >= MIN_WIDTH && element.offsetHeight >= MIN_HEIGHT;
    let { tone } = container;

    if (topLayer || large) {
      const ownTone = backgroundTone(element);
      if (ownTone && ownTone !== tone && (topLayer || !hasFixedDescendant(element))) tone = ownTone;
    }

    // The page filter doesn't reach the top layer, so its tone is always needed.
    if (topLayer || tone !== container.tone) {
      const surface = { element, tone, covered: 0 };
      surfaces.push(surface);
      containers.set(element, surface);
      if (!topLayer && tone === "light") container.covered += overlap(container.element, element);
    } else {
      containers.set(element, container);
    }
  }

  return new Map(
    surfaces.map((surface) => {
      const { element, tone } = surface;
      const value = tone === "dark" && isFrame(surface) ? "dark frame" : tone;
      return [element, { [SURFACE]: value, ...raiseAttributes(element) }];
    }),
  );
}

function setAttributes(element, attributes) {
  for (const name of ATTRIBUTES) {
    if (!(name in attributes)) {
      element.removeAttribute(name);
    } else if (element.getAttribute(name) !== attributes[name]) {
      element.setAttribute(name, attributes[name]);
    }
  }
}

function scan() {
  timer = null;
  const surfaces = findSurfaces();

  for (const element of document.querySelectorAll(`[${SURFACE}]`)) {
    if (!surfaces.has(element)) setAttributes(element, {});
  }

  for (const [element, attributes] of surfaces) setAttributes(element, attributes);

  lastScan = performance.now();
}

/** Scans right away when the page is idle, and at a limited rate when it is busy. */
function scheduleScan() {
  timer ??= setTimeout(scan, Math.max(0, lastScan + SCAN_INTERVAL - performance.now()));
}

function watchSurfaces() {
  if (watcher) return;
  watcher = new AbortController();
  const { signal } = watcher;

  const observer = new MutationObserver(scheduleScan);
  observer.observe(document.documentElement, {
    subtree: true,
    childList: true,
    attributeFilter: ["class", "open"],
  });
  signal.addEventListener("abort", () => observer.disconnect());

  // Changes that don't modify the DOM: late stylesheets, color transitions,
  // popovers and fullscreen.
  for (const event of ["load", "transitionend", "toggle", "fullscreenchange"]) {
    document.addEventListener(event, scheduleScan, { capture: true, signal });
  }

  scheduleScan();
}

function unwatchSurfaces() {
  watcher?.abort();
  watcher = null;
  clearTimeout(timer);
  timer = null;

  for (const element of document.querySelectorAll(`[${SURFACE}]`)) setAttributes(element, {});
}
