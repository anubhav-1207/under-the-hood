import { getCollection, type CollectionEntry } from "astro:content";

export type Article = CollectionEntry<"articles">;

export function articleHref(article: Article): string {
  return `/articles/${article.id}/`;
}

export async function getArticles(): Promise<Article[]> {
  const articles = await getCollection("articles");
  return articles.sort((a, b) => {
    const delta = b.data.publishedAt.getTime() - a.data.publishedAt.getTime();
    return delta !== 0 ? delta : a.id.localeCompare(b.id);
  });
}

export function readingTime(body?: string): number {
  if (!body) return 3;
  const prose = body
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_`|[\]{}]/g, " ");
  const words = prose.split(/\s+/).filter((word) => /[A-Za-z0-9]/.test(word));
  return Math.max(3, Math.ceil(words.length / 220));
}

export function readingLabel(body?: string): string {
  return `${readingTime(body)} min read`;
}

const longDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const shortDate = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function formatDate(date: Date): string {
  return longDate.format(date);
}

export function formatDateShort(date: Date): string {
  return shortDate.format(date);
}

export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}
