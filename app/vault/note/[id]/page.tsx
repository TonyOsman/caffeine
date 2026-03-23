import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { NoteEditor } from "@/components/NoteEditor";

export default async function VaultNotePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  if (id === "new") {
    return (
      <main>
        <section className="container" style={{ paddingTop: 20 }}>
          <p className="kicker">Editor</p>
          <h1>New Note</h1>
        </section>
        <NoteEditor />
      </main>
    );
  }

  const note = await db.note.findUnique({
    where: { id },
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

  return (
    <main>
      <section className="container" style={{ paddingTop: 20 }}>
        <p className="kicker">Editor</p>
        <h1>{note.title}</h1>
      </section>
      <NoteEditor
        initialNote={{
          id: note.id,
          title: note.title,
          contentMd: note.contentMd,
          tags: note.tags.map((item) => item.tag.label),
          status: note.status
        }}
      />
    </main>
  );
}