import { NoteStatus, Prisma } from "@prisma/client";
import { db } from "./db";
import { buildExcerpt } from "./markdown";
import { extractWikiLinks, slugify } from "./wiki";

type UpsertInput = {
  id?: string;
  title: string;
  contentMd: string;
  tags?: string[];
};

export async function createOrUpdateNote(input: UpsertInput) {
  const title = input.title.trim();
  const slug = slugify(title);
  const excerpt = buildExcerpt(input.contentMd);

  const note = await db.$transaction(async (tx) => {
    const payload: Prisma.NoteUncheckedCreateInput = {
      title,
      slug,
      contentMd: input.contentMd,
      excerpt
    };

    const updated = input.id
      ? await tx.note.update({
          where: { id: input.id },
          data: {
            ...payload,
            revisions: {
              create: {
                title,
                excerpt,
                contentMd: input.contentMd
              }
            }
          }
        })
      : await tx.note.create({
          data: {
            ...payload,
            revisions: {
              create: {
                title,
                excerpt,
                contentMd: input.contentMd
              }
            }
          }
        });

    if (input.tags?.length) {
      await tx.noteTag.deleteMany({ where: { noteId: updated.id } });
      const normalized = [...new Set(input.tags.map((label) => label.toLowerCase().trim()).filter(Boolean))];

      for (const label of normalized) {
        const tag = await tx.tag.upsert({
          where: { label },
          update: {},
          create: { label }
        });

        await tx.noteTag.create({
          data: {
            noteId: updated.id,
            tagId: tag.id
          }
        });
      }
    }

    return updated;
  });

  await rebuildLinksForNote(note.id);

  return note;
}

export async function rebuildLinksForNote(noteId: string) {
  const note = await db.note.findUnique({ where: { id: noteId } });
  if (!note) {
    throw new Error("Note not found");
  }

  const wikiLinks = extractWikiLinks(note.contentMd);
  await db.link.deleteMany({ where: { sourceNoteId: note.id, linkType: "wiki" } });

  for (const entry of wikiLinks) {
    const target = await db.note.findFirst({ where: { OR: [{ title: entry }, { slug: slugify(entry) }] } });
    if (!target || target.id === note.id) {
      continue;
    }

    await db.link.upsert({
      where: {
        sourceNoteId_targetNoteId_linkType: {
          sourceNoteId: note.id,
          targetNoteId: target.id,
          linkType: "wiki"
        }
      },
      update: { anchorText: entry },
      create: {
        sourceNoteId: note.id,
        targetNoteId: target.id,
        linkType: "wiki",
        anchorText: entry
      }
    });
  }
}

export async function publishNote(id: string) {
  return db.note.update({
    where: { id },
    data: {
      status: NoteStatus.PUBLISHED,
      publishedAt: new Date()
    }
  });
}

export async function unpublishNote(id: string) {
  return db.note.update({
    where: { id },
    data: {
      status: NoteStatus.DRAFT,
      publishedAt: null
    }
  });
}

export async function resolveWikiLinks(query: string) {
  return db.note.findMany({
    where: {
      OR: [
        { title: { contains: query, mode: "insensitive" } },
        { slug: { contains: query, mode: "insensitive" } }
      ]
    },
    select: {
      id: true,
      title: true,
      slug: true,
      status: true
    },
    take: 12,
    orderBy: { updatedAt: "desc" }
  });
}

export async function getBacklinks(noteId: string) {
  return db.link.findMany({
    where: { targetNoteId: noteId },
    include: {
      sourceNote: {
        select: {
          id: true,
          title: true,
          slug: true,
          status: true,
          updatedAt: true
        }
      }
    },
    orderBy: { createdAt: "desc" }
  });
}

export async function listPublishedNotes() {
  return db.note.findMany({
    where: { status: NoteStatus.PUBLISHED },
    include: {
      tags: {
        include: {
          tag: true
        }
      }
    },
    orderBy: { publishedAt: "desc" }
  });
}

export async function findRelatedNotes(slug: string) {
  const base = await db.note.findUnique({
    where: { slug },
    include: {
      tags: { include: { tag: true } },
      sourceLinks: { include: { targetNote: true } },
      targetLinks: { include: { sourceNote: true } }
    }
  });

  if (!base) {
    return [];
  }

  const linked = [
    ...base.sourceLinks.map((item) => item.targetNote),
    ...base.targetLinks.map((item) => item.sourceNote)
  ];

  const tagLabels = base.tags.map((item) => item.tag.label);

  const tagMatches = await db.note.findMany({
    where: {
      id: { not: base.id },
      status: NoteStatus.PUBLISHED,
      tags: {
        some: {
          tag: { label: { in: tagLabels } }
        }
      }
    },
    take: 8,
    orderBy: { publishedAt: "desc" }
  });

  const byId = new Map<string, (typeof tagMatches)[number]>();
  for (const note of [...linked, ...tagMatches]) {
    if (note.status !== NoteStatus.PUBLISHED || note.id === base.id) {
      continue;
    }
    byId.set(note.id, note);
  }

  return [...byId.values()].slice(0, 6);
}

export async function vaultGraph() {
  const notes = await db.note.findMany({
    select: {
      id: true,
      title: true,
      slug: true,
      status: true
    },
    orderBy: { updatedAt: "desc" },
    take: 120
  });

  const links = await db.link.findMany({
    select: {
      sourceNoteId: true,
      targetNoteId: true,
      linkType: true
    },
    take: 500
  });

  return { notes, links };
}