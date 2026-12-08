import { getCollection, type CollectionEntry } from "astro:content";
import { SITE } from "../config";
import { TOPICS, getTopic, type Topic, type TopicSlug } from "./topics";

export type Article = CollectionEntry<"articles">;

export function articleHref(article: Article): string {
  return `/articles/${article.id}/`;
}

export function articleNumber(article: Article): string {
  return String(article.data.number).padStart(3, "0");
}

export function primaryTopic(article: Article): Topic {
  return getTopic(article.data.disciplines[0]) ?? TOPICS[0];
}

export function articleTopics(article: Article): Topic[] {
  return article.data.disciplines
    .map((slug) => getTopic(slug))
    .filter((topic): topic is Topic => Boolean(topic));
}

export async function getArticles(): Promise<Article[]> {
  const articles = await getCollection("articles");
  return articles.sort((a, b) => b.data.number - a.data.number);
}

export async function getArticlesByTopic(slug: TopicSlug): Promise<Article[]> {
  const articles = await getArticles();
  return articles.filter((article) =>
    article.data.disciplines.includes(slug),
  );
}

export async function getFeatured(): Promise<Article | undefined> {
  const articles = await getArticles();
  return articles.find((article) => article.data.featured) ?? articles[0];
}

export function readingTime(body?: string): number {
  if (!body) return 5;
  const prose = body
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/[#>*_`|[\]{}]/g, " ");
  const words = prose.split(/\s+/).filter((word) => /[A-Za-z0-9]/.test(word));
  return Math.max(5, Math.ceil(words.length / 220));
}

export function readingLabel(body?: string): string {
  return `${readingTime(body)} min read`;
}

const longDate = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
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

export function citation(article: Article): string {
  const initials = article.data.author
    .split(/\s+/)
    .map((part) => `${part[0]}.`)
    .join(" ");
  return `${initials} "${article.data.title}." Under the Hood, no. ${articleNumber(article)} (${article.data.publishedAt.getUTCFullYear()}).`;
}

export async function getRelated(
  article: Article,
  limit = 3,
): Promise<Article[]> {
  const articles = await getArticles();
  return articles
    .filter((candidate) => candidate.id !== article.id)
    .map((candidate) => {
      const shared = candidate.data.disciplines.filter((discipline) =>
        article.data.disciplines.includes(discipline),
      ).length;
      return { candidate, score: shared * 10 + candidate.data.number / 10 };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ candidate }) => candidate);
}

export async function getPager(article: Article): Promise<{
  previous?: Article;
  next?: Article;
}> {
  const articles = await getArticles();
  const index = articles.findIndex((entry) => entry.id === article.id);
  return {
    next: index > 0 ? articles[index - 1] : undefined,
    previous: index < articles.length - 1 ? articles[index + 1] : undefined,
  };
}

export function topicCounts(articles: Article[]): Record<string, number> {
  return Object.fromEntries(
    TOPICS.map((topic) => [
      topic.slug,
      articles.filter((article) =>
        article.data.disciplines.includes(topic.slug),
      ).length,
    ]),
  );
}

export function issueLabel(): string {
  return `No. ${SITE.edition} — ${SITE.season}`;
}

export function clearSearchText(body: string): string {
  return body
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/import\s+.*?from\s+["'][^"']+["'];?/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_`|{}[\]]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
