import type { APIRoute } from "astro";
import {
  articleHref,
  articleNumber,
  clearSearchText,
  formatDateShort,
  getArticles,
  primaryTopic,
  readingTime,
  isoDate,
} from "../lib/content";

export const GET: APIRoute = async () => {
  const articles = await getArticles();

  const index = articles.map((article) => ({
    id: article.id,
    number: articleNumber(article),
    title: article.data.title,
    description: article.data.description,
    author: article.data.author,
    date: formatDateShort(article.data.publishedAt),
    iso: isoDate(article.data.publishedAt),
    minutes: readingTime(article.body),
    topic: primaryTopic(article).name,
    topics: article.data.disciplines,
    tags: article.data.tags,
    href: articleHref(article),
    body: clearSearchText(article.body ?? ""),
  }));

  return new Response(JSON.stringify(index), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
};
