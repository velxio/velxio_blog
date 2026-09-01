/* Theme switching, on the velxio.dev-wide preference.
 *
 * The blog, the simulator and the docs portal are three builds on one
 * origin. They share the preference through localStorage:
 *
 *   velxio-theme = "dark" | "light" | "system"    <- the source of truth
 *   starlight-theme                               <- what the docs' own picker reads
 *   theme                                         <- what this blog used before
 *
 * Whoever changes the preference writes all three, so no site's built-in
 * control ever shows a stale state, and every open tab picks the change up
 * through the `storage` event. The inline bootstrap in Layout.astro already
 * applied the right theme before this module loaded; this file owns the
 * toggle button and the two ways the preference can change underneath us.
 */
const KEY = "velxio-theme";
const KEY_STARLIGHT = "starlight-theme";
const KEY_LEGACY = "theme";
const LIGHT = "light";
const DARK = "dark";
const SYSTEM = "system";

type Mode = "dark" | "light" | "system";

function isMode(v: unknown): v is Mode {
  return v === DARK || v === LIGHT || v === SYSTEM;
}

/** localStorage can throw outright (Safari private mode, blocked cookies) —
 *  a reader with storage denied still gets a themed page, just not a
 *  remembered one. */
function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* ignore */
  }
}

function systemTheme(): "dark" | "light" {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? DARK : LIGHT;
}

function getMode(): Mode {
  const own = read(KEY);
  if (isMode(own)) return own;
  const starlight = read(KEY_STARLIGHT);
  if (starlight === "auto") return SYSTEM;
  if (isMode(starlight)) return starlight;
  const legacy = read(KEY_LEGACY);
  if (legacy === DARK || legacy === LIGHT) return legacy;
  // Velxio is dark-first: no preference means dark, not "ask the OS".
  return DARK;
}

function resolve(mode: Mode): "dark" | "light" {
  return mode === SYSTEM ? systemTheme() : mode;
}

// The inline bootstrap already resolved this before the first paint; reuse
// its answer rather than reading storage a second time. `mode` is typed
// `string` on the global, so it is re-narrowed here.
const bootstrapped = window.theme?.mode;
let mode: Mode = isMode(bootstrapped) ? bootstrapped : getMode();
let themeValue: string = window.theme?.themeValue ?? resolve(mode);

/** Persist the preference everywhere the other two surfaces will look. */
function setPreference(): void {
  write(KEY, mode);
  write(KEY_STARLIGHT, mode === SYSTEM ? "auto" : mode);
  write(KEY_LEGACY, themeValue);
  reflectPreference();
}

function reflectPreference(): void {
  document.firstElementChild?.setAttribute("data-theme", themeValue);
  document.querySelector("#theme-btn")?.setAttribute("aria-label", themeValue);

  // Get a reference to the body element
  const body = document.body;

  // Check if the body element exists before using getComputedStyle
  if (body) {
    // Get the computed styles for the body element
    const computedStyles = window.getComputedStyle(body);

    // Get the background color property
    const bgColor = computedStyles.backgroundColor;

    // Set the background color in <meta theme-color ... />
    document
      .querySelector("meta[name='theme-color']")
      ?.setAttribute("content", bgColor);
  }
}

/** Adopt a preference that changed elsewhere, without rewriting it. */
function adopt(next: Mode): void {
  mode = next;
  themeValue = resolve(mode);
  if (window.theme) {
    window.theme.mode = mode;
    window.theme.themeValue = themeValue;
  }
  reflectPreference();
}

// Update the global theme API
if (window.theme) {
  window.theme.setPreference = setPreference;
  window.theme.reflectPreference = reflectPreference;
} else {
  window.theme = {
    mode,
    themeValue,
    setPreference,
    reflectPreference,
    getTheme: () => themeValue,
    setTheme: (val: string) => {
      themeValue = val;
    },
  };
}

// Ensure theme is reflected (in case body wasn't ready when inline script ran)
reflectPreference();

function setThemeFeature(): void {
  // set on load so screen readers can get the latest value on the button
  reflectPreference();

  // now this script can find and listen for clicks on the control
  document.querySelector("#theme-btn")?.addEventListener("click", () => {
    // The button is two-state on purpose: it always sets an EXPLICIT mode,
    // including out of "system". The three-way choice lives in the app's
    // View menu and the docs portal's picker.
    mode = themeValue === LIGHT ? DARK : LIGHT;
    themeValue = mode;
    window.theme?.setTheme(themeValue);
    if (window.theme) window.theme.mode = mode;
    setPreference();
  });
}

// Set up theme features after page load
setThemeFeature();

// Runs on view transitions navigation
document.addEventListener("astro:after-swap", setThemeFeature);

// Set theme-color value before page transition
// to avoid navigation bar color flickering in Android dark mode
document.addEventListener("astro:before-swap", event => {
  const astroEvent = event;
  const bgColor = document
    .querySelector("meta[name='theme-color']")
    ?.getAttribute("content");

  if (bgColor) {
    astroEvent.newDocument
      .querySelector("meta[name='theme-color']")
      ?.setAttribute("content", bgColor);
  }
});

// The OS flipping, which only matters while the reader is in "system" mode.
// Previously this overrode an explicit choice: a reader who had picked light
// was dragged back to dark the moment their machine switched at sunset.
window
  .matchMedia("(prefers-color-scheme: dark)")
  .addEventListener("change", () => {
    if (mode === SYSTEM) adopt(SYSTEM);
  });

// Another velxio.dev tab changing the preference — the simulator's switch,
// the docs portal's picker, or this blog in a second tab.
window.addEventListener("storage", e => {
  if (e.key === null) {
    adopt(getMode());
    return;
  }
  if (e.key === KEY) {
    adopt(isMode(e.newValue) ? e.newValue : getMode());
  } else if (e.key === KEY_STARLIGHT) {
    adopt(e.newValue === "auto" ? SYSTEM : isMode(e.newValue) ? e.newValue : getMode());
  } else if (e.key === KEY_LEGACY && (e.newValue === DARK || e.newValue === LIGHT)) {
    adopt(e.newValue);
  }
});
