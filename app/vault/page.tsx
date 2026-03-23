import { db } from "@/lib/db";
import { GraphView } from "@/components/GraphView";
import { vaultGraph } from "@/lib/notes";

export default async function VaultPage({ searchParams }: { searchParams: Promise<{ tag?: string }> }) {
  const params = await searchParams;
  const selectedTag = params.tag;

  const [notes, tags, graph] = await Promise.all([
    db.note.findMany({
      where: selectedTag
        ? { tags: { some: { tag: { label: selectedTag.toLowerCase() } } } }
        : undefined,
      include: {
        tags: {
          include: {
            tag: true
          }
        }
      },
      orderBy: { updatedAt: "desc" }
    }),
    db.tag.findMany({ orderBy: { label: "asc" } }),
    vaultGraph()
  ]);

  return (
    <main className="container" style={{ paddingTop: 24, paddingBottom: 70 }}>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div>
          <p className="kicker">Vault</p>
          <h1>Private Knowledge Graph</h1>
        </div>
        <a href="/vault/note/new" className="btn">+ New note</a>
      </div>

      <div className="row" style={{ marginBottom: 20 }}>
        <a className="btn" href="/vault">All</a>
        {tags.map((tag) => (
          <a className="btn" href={`/vault?tag=${tag.label}`} key={tag.id}>#{tag.label}</a>
        ))}
      </div>

      <GraphView nodes={graph.notes} edges={graph.links} />

      <section>
        <h3 style={{ marginTop: 20 }}>Notes</h3>
        <div className="grid">
          {notes.map((note) => (
            <article key={note.id} className="card">
              <p className="kicker">{note.status}</p>
              <h4>{note.title}</h4>
              <p className="muted">{note.excerpt}</p>
              <div className="row">
                <a href={`/vault/note/${note.id}`}>Edit</a>
                {note.status === "PUBLISHED" && <a href={`/n/${note.slug}`}>Read</a>}
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}