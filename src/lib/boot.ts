// The boot screen (index.html's #boot) stays over the app a little past the
// moment it could show, on purpose: long enough for its timeline to draw
// and its works to light, and until what's slow to paint (the globe) has.
// Then every work lights, it says so, and it fades into the app.

// How long it shows at least, from the page's start: the whole sequence
// the first time in a tab, a glimpse after.
const FIRST_MS = 1800;
const AGAIN_MS = 600;
// However long anything holds it, it goes by then.
const MOST_MS = 8000;
const SEEN_KEY = "marvel-timeline:booted";

const holds = new Set<symbol>();
let rendered = false;
let shortEnough = false;
let finished = false;

function seenBefore() {
  try {
    return sessionStorage.getItem(SEEN_KEY) !== null;
  } catch {
    return false;
  }
}

function finish() {
  if (finished) return;
  finished = true;
  const boot = document.getElementById("boot");
  if (!boot) return;
  try {
    sessionStorage.setItem(SEEN_KEY, "1");
  } catch {
    // Private modes may refuse; it shows in full again, no harm.
  }
  const status = document.getElementById("boot-status");
  if (status) status.textContent = boot.dataset.ja ? "時間軸、同期完了" : "Timeline synced";
  boot.classList.add("ready");
  // The fade itself waits a beat (see #boot's transition) so the lit
  // timeline is seen.
  requestAnimationFrame(() => boot.classList.add("done"));
  setTimeout(() => boot.remove(), 1200);
}

function check() {
  if (rendered && shortEnough && holds.size === 0) finish();
}

// Keeps the boot screen up until the returned function is called.
export function holdBoot(): () => void {
  if (finished) return () => {};
  const key = Symbol();
  holds.add(key);
  return () => {
    holds.delete(key);
    check();
  };
}

// The app has rendered: the boot screen may go once it's shown long enough
// and nothing holds it. Under automation it goes at once.
export function appRendered() {
  rendered = true;
  if (navigator.webdriver) {
    finish();
    return;
  }
  const least = seenBefore() ? AGAIN_MS : FIRST_MS;
  setTimeout(
    () => {
      shortEnough = true;
      check();
    },
    Math.max(0, least - performance.now()),
  );
  setTimeout(finish, Math.max(0, MOST_MS - performance.now()));
}
