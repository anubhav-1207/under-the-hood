import type { APIRoute } from "astro";
import {
  articleHref,
  clearSearchText,
  formatDateShort,
  getArticles,
  isoDate,
  primaryTopic,
  readingTime,
} from "../lib/content";

export const GET: APIRoute = async () => {
  const articles = await getArticles();

  const index = articles.map((article) => {
    const topic = primaryTopic(article);
    return {
      id: article.id,
      title: article.data.title,
      description: article.data.description,
      author: article.data.author,
      date: formatDateShort(article.data.publishedAt),
      iso: isoDate(article.data.publishedAt),
      minutes: readingTime(article.body),
      topic: topic.name,
      topicSlug: topic.slug,
      tags: article.data.tags,
      href: articleHref(article),
      body: clearSearchText(article.body ?? ""),
    };
  });

  return new Response(JSON.stringify(index), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
};
