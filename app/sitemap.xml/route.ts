import { listPublishedNotes } from "@/lib/notes";

export async function GET() {
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const notes = await listPublishedNotes();

  const urls = notes
    .map(
      (note) => `
      <url>
        <loc>${site}/n/${note.slug}</loc>
        <lastmod>${note.updatedAt.toISOString()}</lastmod>
      </url>`
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
  <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
    <url>
      <loc>${site}</loc>
    </url>
    ${urls}
  </urlset>`;

  return new Response(xml, {
    headers: { "content-type": "application/xml" }
  });
}