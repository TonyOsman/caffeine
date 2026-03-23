import { listPublishedNotes } from "@/lib/notes";

export async function GET() {
  const notes = await listPublishedNotes();
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  const items = notes
    .map(
      (note) => `
      <item>
        <title><![CDATA[${note.title}]]></title>
        <link>${site}/n/${note.slug}</link>
        <guid>${site}/n/${note.slug}</guid>
        <pubDate>${(note.publishedAt ?? note.updatedAt).toUTCString()}</pubDate>
        <description><![CDATA[${note.excerpt}]]></description>
      </item>`
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8" ?>
  <rss version="2.0">
    <channel>
      <title>Web Obsidian Blog</title>
      <link>${site}</link>
      <description>Knowledge vault and publication stream.</description>
      ${items}
    </channel>
  </rss>`;

  return new Response(xml, {
    headers: {
      "content-type": "application/rss+xml"
    }
  });
}