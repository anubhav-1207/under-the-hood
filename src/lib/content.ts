import { getCollection, type CollectionEntry } from "astro:content";
import { TOPIC_SLUGS, getTopic, type Topic, type TopicSlug } from "./topics";

export type Article = CollectionEntry<"articles">;

export function articleHref(article: Article): string {
  return `/articles/${article.id}/`;
}

export function primaryTopic(article: Article): Topic {
  const topic = getTopic(article.data.topic);
  if (!topic) throw new Error(`Unknown topic "${article.data.topic}" on ${article.id}`);
  return topic;
}

export async function getArticles(): Promise<Article[]> {
  const articles = await getCollection("articles");
  return articles.sort((a, b) => {
    const delta = b.data.publishedAt.getTime() - a.data.publishedAt.getTime();
    return delta !== 0 ? delta : a.id.localeCompare(b.id);
  });
}

export async function getArticlesByTopic(slug: TopicSlug): Promise<Article[]> {
  const articles = await getArticles();
  return articles.filter((article) => article.data.topic === slug);
}

export async function getFeatured(): Promise<Article | undefined> {
  const articles = await getArticles();
  return articles.find((article) => article.data.featured) ?? articles[0];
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

export async function getRelated(
  article: Article,
  limit = 3,
): Promise<Article[]> {
  const articles = await getArticles();
  return articles
    .filter((candidate) => candidate.id !== article.id)
    .map((candidate) => ({
      candidate,
      score:
        (candidate.data.topic === article.data.topic ? 100 : 0) +
        candidate.data.publishedAt.getTime() / 1e13,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ candidate }) => candidate);
}

/**
 * Articles are ordered newest first. "Previous" is the older neighbour,
 * "next" is the newer one, so the pager reads like a chronology.
 */
export async function getPager(article: Article): Promise<{
  previous?: Article;
  next?: Article;
}> {
  const articles = await getArticles();
  const index = articles.findIndex((entry) => entry.id === article.id);
  return {
    previous: index < articles.length - 1 ? articles[index + 1] : undefined,
    next: index > 0 ? articles[index - 1] : undefined,
  };
}

export function topicCounts(articles: Article[]): Record<string, number> {
  return Object.fromEntries(
    TOPIC_SLUGS.map((slug) => [
      slug,
      articles.filter((article) => article.data.topic === slug).length,
    ]),
  );
}

export function clearSearchText(body: string): string {
  return body
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/import\s+.*?from\s+["'][^"']+["'];?/g, " ")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_`|{}[\]]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
