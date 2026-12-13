import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

export const GET: APIRoute = async () => {
  const posts = (await getCollection('posts'))
    .filter((p) => !p.data.draft)
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());

  const data = posts.map((p) => ({
    title: p.data.title,
    url: `/post/${p.id}/`,
    summary: p.data.summary ?? '',
    category: p.data.category ?? '',
    tags: p.data.tags ?? [],
    date: p.data.date.toISOString().slice(0, 10),
  }));

  return new Response(JSON.stringify(data), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
