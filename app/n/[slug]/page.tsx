import { notFound } from "next/navigation";
import { NoteStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { markdownToHtml } from "@/lib/markdown";
import { findRelatedNotes, getBacklinks } from "@/lib/notes";
import { ReadingProgress } from "@/components/ReadingProgress";
import { BacklinkPanel } from "@/components/BacklinkPanel";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const note = await db.note.findFirst({ where: { slug, status: NoteStatus.PUBLISHED } });

  if (!note) {
    return {};
  }

  return {
    title: note.title,
    description: note.excerpt,
    alternates: { canonical: `/n/${note.slug}` }
  };
}

export default async function NotePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const note = await db.note.findFirst({
    where: { slug, status: NoteStatus.PUBLISHED },
    include: {
      tags: {
        include: {
          tag: true
        }
      }
    }
  });

  if (!note) {
    notFound();
  }

  const [related, backlinks] = await Promise.all([findRelatedNotes(note.slug), getBacklinks(note.id)]);

  return (
    <main>
      <ReadingProgress />
      <section className="container" style={{ paddingTop: 30 }}>
        <p className="kicker">Published {new Date(note.publishedAt ?? note.updatedAt).toLocaleDateString()}</p>
        <h1>{note.title}</h1>
        <p className="muted">{note.excerpt}</p>
        <div className="row">
          {note.tags.map((item) => (
            <a className="btn" key={item.tag.id} href={`/vault?tag=${item.tag.label}`}>#{item.tag.label}</a>
          ))}
        </div>
      </section>

      <article className="note-content" dangerouslySetInnerHTML={{ __html: markdownToHtml(note.contentMd) }} />

      <section className="container" style={{ paddingBottom: 60 }}>
        <div className="grid" style={{ gridTemplateColumns: "2fr 1fr" }}>
          <div className="panel">
            <h3>Related Notes</h3>
            <div className="grid">
              {related.map((item) => (
                <a className="card" href={`/n/${item.slug}`} key={item.id}>
                  <h4>{item.title}</h4>
                  <p className="muted">{item.excerpt}</p>
                </a>
              ))}
            </div>
          </div>
          <BacklinkPanel backlinks={backlinks as Array<{ sourceNote: { title: string; slug: string } }>} />
        </div>
      </section>
    </main>
  );
}