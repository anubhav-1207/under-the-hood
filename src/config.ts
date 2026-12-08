export const SITE = {
  name: "Under the Hood",
  wordmark: "UNDER THE HOOD",
  subtitle: "A journal of computing & engineering",
  tagline: "Understanding systems, not just using them.",
  description:
    "An independent computer science publication about the ideas, abstractions and mechanisms beneath the software we use every day.",
  longDescription:
    "UNDER THE HOOD is an independent journal of computing and engineering. We publish careful, technically grounded essays on programming languages, computer architecture, algorithms, artificial intelligence, mathematics and systems.",
  url: "https://underthehood.dev",
  edition: "04",
  season: "Winter 2026",
  year: 2026,
  established: 2024,
  email: "editors@underthehood.dev",
  github: "https://github.com/anubhav-1207/under-the-hood",
  rss: "/rss.xml",
} as const;

export const NAV = [
  { label: "Home", href: "/" },
  { label: "Essays", href: "/essays" },
  { label: "Research", href: "/research" },
  { label: "Topics", href: "/topics" },
  { label: "About", href: "/about" },
] as const;

export function isActive(href: string, pathname: string): boolean {
  if (href === "/") return pathname === "/";
  if (href === "/essays") {
    return pathname === "/essays" || pathname.startsWith("/articles");
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export const OG_IMAGE = "/og.jpg";
