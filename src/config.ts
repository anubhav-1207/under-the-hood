export const SITE = {
  name: "Under the Hood",
  wordmark: "UNDER THE HOOD",
  tagline: "Look beyond the surface. Understand what makes things work.",
  description:
    "An independent publication exploring the ideas, systems, and mechanisms that shape the world beneath the surface.",
  longDescription:
    "UNDER THE HOOD is an independent publication of essays on technology, computer science, engineering, science, philosophy and the ideas that connect them.",
  descriptor: "Independent publication · Ideas, technology, science & beyond",
  url: "https://underthehood.dev",
  year: 2026,
  established: 2024,
  email: "editors@underthehood.dev",
  github: "https://github.com/anubhav-1207/under-the-hood",
  rss: "/rss.xml",
  /**
   * Optional newsletter endpoint. Any service that accepts a POST with an
   * `email` field (Buttondown, Mailchimp, a serverless function) works.
   * Leave empty to fall back to a pre-filled mailto subscription request.
   */
  newsletterAction: "",
} as const;

export const NAV = [
  { label: "Home", href: "/" },
  { label: "Articles", href: "/articles" },
  { label: "Topics", href: "/topics" },
  { label: "About", href: "/about" },
] as const;

export function isActive(href: string, pathname: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export const OG_IMAGE = "/og.jpg";
