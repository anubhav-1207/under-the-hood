/**
 * Progressive enhancements for code blocks. Everything else on the site is
 * plain HTML and CSS.
 */

const liveRegion = document.getElementById("live-region");

function announce(message: string) {
  if (!liveRegion || !message) return;
  liveRegion.textContent = "";
  window.setTimeout(() => {
    liveRegion.textContent = message;
  }, 30);
}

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
  mdx: "MDX",
};

function languageLabel(language?: string): string {
  if (!language) return "Code";
  return LANGUAGE_LABELS[language] ?? language.toUpperCase();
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

  const button = document.createElement("button");
  button.className = "codeblock__copy";
  button.type = "button";
  button.dataset.copy = "code";
  button.textContent = "Copy";
  head.append(button);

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
