/**
 * Small, dependency-free enhancements.
 * Everything here is progressive: the publication reads without JavaScript.
 */

const root = document.documentElement;
const liveRegion = document.getElementById("live-region");

function announce(message: string) {
  if (liveRegion) {
    liveRegion.textContent = "";
    window.setTimeout(() => {
      liveRegion.textContent = message;
    }, 30);
  }
}

/* --- Theme ---------------------------------------------------------------- */

const themeToggle = document.querySelector<HTMLButtonElement>(
  "[data-theme-toggle]",
);

function syncThemeControl() {
  if (!themeToggle) return;
  const dark = root.dataset.theme === "dark";
  const label = themeToggle.querySelector<HTMLElement>("[data-theme-label]");
  if (label) label.textContent = dark ? "Light" : "Dark";
  const description = dark
    ? "Switch to light theme"
    : "Switch to dark theme";
  themeToggle.setAttribute("aria-label", description);
  themeToggle.setAttribute("title", description);
}

syncThemeControl();

themeToggle?.addEventListener("click", () => {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  root.classList.add("theme-transition");
  root.dataset.theme = next;
  try {
    localStorage.setItem("uth-theme", next);
  } catch {
    /* storage may be unavailable; the session still works */
  }
  syncThemeControl();
  announce(`${next === "dark" ? "Dark" : "Light"} theme enabled`);
  window.setTimeout(() => root.classList.remove("theme-transition"), 320);
});

const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
systemTheme.addEventListener("change", (event) => {
  let stored: string | null = null;
  try {
    stored = localStorage.getItem("uth-theme");
  } catch {
    /* ignore */
  }
  if (!stored) {
    root.dataset.theme = event.matches ? "dark" : "light";
    syncThemeControl();
  }
});

/* --- Mobile navigation ---------------------------------------------------- */

const navToggle = document.querySelector<HTMLButtonElement>(
  "[data-nav-toggle]",
);
const mobileNav = document.querySelector<HTMLElement>("[data-mobile-nav]");
const navLabel = document.querySelector<HTMLElement>("[data-nav-label]");

function setNav(open: boolean, restoreFocus = false) {
  if (!navToggle || !mobileNav) return;
  navToggle.setAttribute("aria-expanded", String(open));
  mobileNav.classList.toggle("is-open", open);
  if (navLabel) navLabel.textContent = open ? "Close" : "Menu";
  if (!open && restoreFocus) navToggle.focus();
}

navToggle?.addEventListener("click", () => {
  const open = navToggle.getAttribute("aria-expanded") !== "true";
  setNav(open);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (navToggle?.getAttribute("aria-expanded") === "true") {
      setNav(false, true);
    }
  }
});

mobileNav?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setNav(false));
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 900) setNav(false);
});

/* --- Decorate markdown code fences ---------------------------------------- */

const LANGUAGE_LABELS: Record<string, string> = {
  ts: "TypeScript",
  tsx: "TSX",
  js: "JavaScript",
  jsx: "JSX",
  py: "Python",
  python: "Python",
  c: "C",
  cpp: "C++",
  rust: "Rust",
  go: "Go",
  sh: "Shell",
  bash: "Shell",
  console: "Terminal",
  text: "Text",
  json: "JSON",
  html: "HTML",
  css: "CSS",
  sql: "SQL",
  wasm: "WebAssembly",
};

function languageLabel(language?: string): string {
  if (!language) return "Code";
  return LANGUAGE_LABELS[language] ?? language.toUpperCase();
}

function copyButton(): HTMLButtonElement {
  const button = document.createElement("button");
  button.className = "codeblock__copy";
  button.type = "button";
  button.dataset.copy = "code";
  button.textContent = "Copy";
  return button;
}

document
  .querySelectorAll<HTMLPreElement>(".prose pre.astro-code")
  .forEach((pre) => {
    if (pre.closest("[data-codeblock]")) return;

    const wrapper = document.createElement("div");
    wrapper.className = "codeblock";
    wrapper.dataset.codeblock = "";

    if (pre.dataset.lines === "true") {
      wrapper.classList.add("codeblock--lines");
    }

    const head = document.createElement("div");
    head.className = "codeblock__head";

    const lang = document.createElement("span");
    lang.className = "codeblock__lang";
    lang.textContent = languageLabel(pre.dataset.language);

    head.append(lang);

    if (pre.dataset.title) {
      const title = document.createElement("span");
      title.className = "codeblock__title";
      title.textContent = pre.dataset.title;
      head.append(title);
    }

    head.append(copyButton());

    pre.replaceWith(wrapper);
    wrapper.append(head, pre);
  });

/* --- Copy actions --------------------------------------------------------- */

async function writeClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.append(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  }
}

document.querySelectorAll<HTMLButtonElement>("[data-copy]").forEach((button) => {
  button.addEventListener("click", async () => {
    const kind = button.dataset.copy;
    let text = "";

    if (kind === "citation") {
      text = button.dataset.citation ?? "";
    } else {
      const block = button.closest("[data-codeblock]");
      text = block?.querySelector("pre")?.textContent ?? "";
    }

    if (!text) return;

    const ok = await writeClipboard(text.trim());
    if (!ok) {
      announce("Copy failed");
      return;
    }

    const original = button.textContent ?? "Copy";
    button.textContent = "Copied";
    button.classList.add("is-copied");
    announce(kind === "citation" ? "Citation copied" : "Code copied");

    window.setTimeout(() => {
      button.textContent = original;
      button.classList.remove("is-copied");
    }, 1600);
  });
});

/* --- Reading progress & active contents ---------------------------------- */

const progressBar = document.querySelector<HTMLElement>(
  "[data-reading-progress]",
);
const tocProgress = document.querySelector<HTMLElement>("[data-toc-progress]");
const progressLabels = document.querySelectorAll<HTMLElement>(
  "[data-reading-percent]",
);

const tocLinks = Array.from(
  document.querySelectorAll<HTMLAnchorElement>("[data-toc-link]"),
);
const tocTargets = new Set(
  tocLinks
    .map((link) => link.getAttribute("href") ?? "")
    .filter((href) => href.startsWith("#"))
    .map((href) => href.slice(1)),
);
const articleHeadings = Array.from(
  document.querySelectorAll<HTMLElement>(".prose h2[id], .prose h3[id]"),
).filter((heading) => tocTargets.has(heading.id));

let ticking = false;

function updateReading(): void {
  const scrollable = Math.max(
    1,
    document.documentElement.scrollHeight - window.innerHeight,
  );
  const ratio = Math.min(1, Math.max(0, window.scrollY / scrollable));

  if (progressBar) {
    progressBar.style.transform = `scaleX(${ratio})`;
  }
  if (tocProgress) {
    tocProgress.style.transform = `scaleX(${ratio})`;
  }
  progressLabels.forEach((label) => {
    label.textContent = `${Math.round(ratio * 100)}%`;
  });

  if (articleHeadings.length && tocLinks.length) {
    let activeId = articleHeadings[0]?.id ?? "";
    for (const heading of articleHeadings) {
      if (heading.getBoundingClientRect().top <= 150) {
        activeId = heading.id;
      } else {
        break;
      }
    }
    tocLinks.forEach((link) => {
      const isActive = link.getAttribute("href") === `#${activeId}`;
      if (isActive) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  ticking = false;
}

function requestReadingUpdate(): void {
  if (!ticking) {
    ticking = true;
    window.requestAnimationFrame(updateReading);
  }
}

if (progressBar || articleHeadings.length) {
  window.addEventListener("scroll", requestReadingUpdate, { passive: true });
  window.addEventListener("resize", requestReadingUpdate);
  updateReading();
}

/* Close the mobile contents disclosure after choosing a section. */
document
  .querySelectorAll<HTMLAnchorElement>(".toc-mobile a")
  .forEach((link) => {
    link.addEventListener("click", () => {
      const details = link.closest("details");
      if (details) details.open = false;
    });
  });
