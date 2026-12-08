import rss from "@astrojs/rss";
import type { APIRoute } from "astro";
import { articleHref, getArticles } from "../lib/content";
import { SITE } from "../config";

export const GET: APIRoute = async () => {
  const articles = await getArticles();

  return rss({
    title: `${SITE.wordmark} — ${SITE.subtitle}`,
    description: SITE.longDescription,
    site: SITE.url,
    items: articles.map((article) => ({
      title: article.data.title,
      description: article.data.description,
      pubDate: article.data.publishedAt,
      link: articleHref(article),
      author: `${SITE.email} (${article.data.author})`,
      categories: [...article.data.disciplines, ...article.data.tags],
    })),
    customData: `<language>en-gb</language><copyright>© ${SITE.year} ${SITE.name}</copyright>`,
  });
};
