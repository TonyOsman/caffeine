import { NoteStatus } from "@prisma/client";
import { db } from "@/lib/db";

export default async function HomePage() {
  const [featured, latest, collections] = await Promise.all([
    db.note.findFirst({ where: { status: NoteStatus.PUBLISHED }, orderBy: { publishedAt: "desc" } }),
    db.note.findMany({ where: { status: NoteStatus.PUBLISHED }, take: 6, orderBy: { publishedAt: "desc" } }),
    db.tag.findMany({ include: { notes: true }, orderBy: { notes: { _count: "desc" } }, take: 6 })
  ]);

  return (
    <main className="container">
      <section className="hero">
        <p className="kicker">Knowledge Mission Control</p>
        <h1>Write at thought speed. Publish at orbit speed.</h1>
        <p className="subtitle">
          A web-native vault where connected notes become polished public essays.
          Powered by wiki-links, backlinks, graph context, and one-click publishing.
        </p>
      </section>

      {featured && (
        <section className="card" style={{ marginBottom: 24 }}>
          <p className="kicker">Featured Drop</p>
          <h2>{featured.title}</h2>
          <p className="muted">{featured.excerpt}</p>
          <a className="btn" href={`/n/${featured.slug}`}>Read mission brief</a>
        </section>
      )}

      <section style={{ marginBottom: 24 }}>
        <h3>Latest Drops</h3>
        <div className="grid">
          {latest.map((item) => (
            <article key={item.id} className="card">
              <h4>{item.title}</h4>
              <p className="muted">{item.excerpt}</p>
              <a href={`/n/${item.slug}`}>Open</a>
            </article>
          ))}
        </div>
      </section>

      <section style={{ paddingBottom: 60 }}>
        <h3>Thematic Collections</h3>
        <div className="grid">
          {collections.map((tag) => (
            <article key={tag.id} className="card">
              <p className="kicker">Collection</p>
              <h4>#{tag.label}</h4>
              <p className="muted">{tag.notes.length} notes</p>
              <a href={`/vault?tag=${tag.label}`}>Explore vault</a>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}