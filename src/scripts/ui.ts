/**
 * Small, dependency-free enhancements.
 * Everything here is progressive: the publication reads and navigates
 * without JavaScript. Theme, menu, code copy, contents, filters, load-more
 * and the newsletter form are layered on top.
 */

const root = document.documentElement;
const liveRegion = document.getElementById("live-region");

function announce(message: string) {
  if (!liveRegion || !message) return;
  liveRegion.textContent = "";
  window.setTimeout(() => {
    liveRegion.textContent = message;
  }, 30);
}

/* --- Theme ---------------------------------------------------------------- */

const THEME_KEY = "uth-theme";
const themeToggle = document.querySelector<HTMLButtonElement>("[data-theme-toggle]");

function syncThemeControl() {
  if (!themeToggle) return;
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  const description = next === "dark" ? "Switch to dark theme" : "Switch to light theme";
  themeToggle.setAttribute("aria-label", description);
  themeToggle.setAttribute("title", description);
}

syncThemeControl();

themeToggle?.addEventListener("click", () => {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  root.classList.add("theme-transition");
  root.dataset.theme = next;
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    /* storage can be unavailable; the session still works */
  }
  syncThemeControl();
  announce(`${next === "dark" ? "Dark" : "Light"} theme enabled`);
  window.setTimeout(() => root.classList.remove("theme-transition"), 300);
});

/* --- Mobile navigation ---------------------------------------------------- */

const navToggle = document.querySelector<HTMLButtonElement>("[data-nav-toggle]");
const mobileNav = document.querySelector<HTMLElement>("[data-mobile-nav]");

function setNav(open: boolean, restoreFocus = false) {
  if (!navToggle || !mobileNav) return;
  navToggle.setAttribute("aria-expanded", String(open));
  navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  mobileNav.classList.toggle("is-open", open);
  if (!open && restoreFocus) navToggle.focus();
}

navToggle?.addEventListener("click", () => {
  const open = navToggle.getAttribute("aria-expanded") !== "true";
  setNav(open);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && navToggle?.getAttribute("aria-expanded") === "true") {
    setNav(false, true);
  }
});

mobileNav?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setNav(false));
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 900) setNav(false);
});

/* --- Code blocks: labels and copy buttons -------------------------------- */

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
  rs: "Rust",
  go: "Go",
  sh: "Shell",
  bash: "Shell",
  console: "Terminal",
  text: "Text",
  json: "JSON",
  html: "HTML",
  css: "CSS",
  sql: "SQL",
  yaml: "YAML",
  toml: "TOML",
  md: "Markdown",
  mdX: "MDX",
};

function languageLabel(language?: string): string {
  if (!language) return "Code";
  return LANGUAGE_LABELS[language] ?? language.toUpperCase();
}

function createCopyButton(): HTMLButtonElement {
  const button = document.createElement("button");
  button.className = "codeblock__copy";
  button.type = "button";
  button.dataset.copy = "code";
  button.textContent = "Copy";
  return button;
}

document.querySelectorAll<HTMLPreElement>(".prose pre.astro-code").forEach((pre) => {
  if (pre.closest("[data-codeblock]")) return;

  const wrapper = document.createElement("div");
  wrapper.className = "codeblock";
  wrapper.dataset.codeblock = "";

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

  head.append(createCopyButton());
  pre.replaceWith(wrapper);
  wrapper.append(head, pre);
});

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

document.querySelectorAll<HTMLButtonElement>('[data-copy="code"]').forEach((button) => {
  button.addEventListener("click", async () => {
    const block = button.closest("[data-codeblock]");
    const text = block?.querySelector("pre")?.textContent?.trim() ?? "";
    if (!text) return;

    const ok = await writeClipboard(text);
    if (!ok) {
      announce("Copy failed");
      return;
    }

    const original = button.textContent ?? "Copy";
    button.textContent = "Copied";
    button.classList.add("is-copied");
    announce("Code copied");

    window.setTimeout(() => {
      button.textContent = original;
      button.classList.remove("is-copied");
    }, 1600);
  });
});

/* --- Reading progress and active contents --------------------------------- */

const progressBar = document.querySelector<HTMLElement>("[data-reading-progress]");
const tocProgress = document.querySelector<HTMLElement>("[data-toc-progress]");
const progressLabels = document.querySelectorAll<HTMLElement>("[data-reading-percent]");

const tocLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>("[data-toc-link]"));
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
  const scrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const ratio = Math.min(1, Math.max(0, window.scrollY / scrollable));

  if (progressBar) progressBar.style.transform = `scaleX(${ratio})`;
  if (tocProgress) tocProgress.style.transform = `scaleX(${ratio})`;
  progressLabels.forEach((label) => {
    label.textContent = `${Math.round(ratio * 100)}%`;
  });

  if (articleHeadings.length && tocLinks.length) {
    let activeId = articleHeadings[0]?.id ?? "";
    for (const heading of articleHeadings) {
      if (heading.getBoundingClientRect().top <= 160) activeId = heading.id;
      else break;
    }
    tocLinks.forEach((link) => {
      if (link.getAttribute("href") === `#${activeId}`) {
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

document.querySelectorAll<HTMLAnchorElement>(".toc-mobile a").forEach((link) => {
  link.addEventListener("click", () => {
    const details = link.closest("details");
    if (details) details.open = false;
  });
});

/* --- Homepage: load more articles ----------------------------------------- */

const latestList = document.querySelector<HTMLElement>("[data-latest-list]");
const loadMoreButton = document.querySelector<HTMLAnchorElement>("[data-load-more]");
const loadMoreCount = document.querySelector<HTMLElement>("[data-load-more-count]");

if (latestList && loadMoreButton && loadMoreCount) {
  const latestItems = Array.from(latestList.children).filter(
    (child): child is HTMLElement => child instanceof HTMLElement,
  );
  const initial = Number.parseInt(latestList.dataset.initial ?? "5", 10) || 5;
  const batch = Number.parseInt(latestList.dataset.batch ?? "4", 10) || 4;
  let shown = Math.min(initial, latestItems.length);

  const renderLatest = () => {
    latestItems.forEach((item, index) => {
      item.hidden = index >= shown;
    });
    if (shown >= latestItems.length) {
      loadMoreCount.textContent = `All ${latestItems.length} shown`;
      loadMoreButton.hidden = true;
    } else {
      loadMoreCount.textContent = `${shown} of ${latestItems.length} shown`;
    }
  };

  if (latestItems.length > initial) {
    renderLatest();
    loadMoreButton.addEventListener("click", (event) => {
      event.preventDefault();
      shown = Math.min(shown + batch, latestItems.length);
      renderLatest();
      announce(`${shown} of ${latestItems.length} articles shown`);
    });
  }
}

/* --- Articles index: topic filters ---------------------------------------- */

const filterGroup = document.querySelector<HTMLElement>("[data-filters]");
const filterList = document.querySelector<HTMLElement>("[data-filter-list]");
const filterStatus = document.querySelector<HTMLElement>("[data-filter-status]");

if (filterGroup && filterList && filterStatus) {
  const buttons = Array.from(filterGroup.querySelectorAll<HTMLButtonElement>("[data-filter]"));
  const items = Array.from(filterList.children).filter(
    (child): child is HTMLElement => child instanceof HTMLElement,
  );

  const applyFilter = (value: string, updateUrl = true) => {
    const known = buttons.some((button) => button.dataset.filter === value);
    const filter = known ? value : "all";
    let visible = 0;

    items.forEach((item) => {
      const show = filter === "all" || item.dataset.topic === filter;
      item.hidden = !show;
      if (show) visible += 1;
    });

    buttons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.filter === filter));
    });

    const activeLabel =
      buttons
        .find((button) => button.dataset.filter === filter)
        ?.textContent?.replace(/\d+\s*$/, "")
        .trim() ?? filter;

    filterStatus.textContent =
      filter === "all"
        ? `Showing all ${visible}`
        : `Showing ${visible} of ${items.length} in ${activeLabel}`;

    if (updateUrl) {
      const url = new URL(window.location.href);
      if (filter === "all") url.searchParams.delete("topic");
      else url.searchParams.set("topic", filter);
      window.history.replaceState({}, "", url);
    }

    announce(
      filter === "all"
        ? `Showing all ${visible} articles`
        : `Showing ${visible} articles in ${activeLabel}`,
    );
  };

  buttons.forEach((button) => {
    button.addEventListener("click", () => applyFilter(button.dataset.filter ?? "all"));
  });

  const initialTopic = new URLSearchParams(window.location.search).get("topic");
  if (initialTopic) applyFilter(initialTopic, false);
}

/* --- Newsletter form ------------------------------------------------------ */

const newsletterForm = document.querySelector<HTMLFormElement>("[data-newsletter-form]");

if (newsletterForm) {
  const status = document.querySelector<HTMLElement>("[data-newsletter-status]");
  const emailInput = newsletterForm.querySelector<HTMLInputElement>('input[type="email"]');
  const submitButton = newsletterForm.querySelector<HTMLButtonElement>('button[type="submit"]');

  const setStatus = (message: string, state: "ok" | "error" = "ok") => {
    if (!status) return;
    status.textContent = message;
    status.dataset.state = state;
  };

  newsletterForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!emailInput) return;

    if (!newsletterForm.checkValidity()) {
      newsletterForm.reportValidity();
      return;
    }

    const email = emailInput.value.trim();
    const endpoint = newsletterForm.dataset.endpoint?.trim();

    if (!endpoint) {
      const address = newsletterForm.dataset.email ?? "";
      const subject = encodeURIComponent("Subscribe to Under the Hood");
      const body = encodeURIComponent(
        `Please add ${email} to the Under the Hood newsletter.`,
      );
      setStatus("Opening your mail app to finish subscribing…");
      window.location.href = `mailto:${address}?subject=${subject}&body=${body}`;
      return;
    }

    if (submitButton) submitButton.disabled = true;
    setStatus("Subscribing…");

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        body: new FormData(newsletterForm),
        headers: { Accept: "application/json" },
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      newsletterForm.reset();
      setStatus("Thank you — please check your inbox to confirm.");
      announce("Subscription request sent");
    } catch {
      setStatus("Something went wrong. Please try again, or email us directly.", "error");
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  });
}
