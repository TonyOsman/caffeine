import { rebuildLinksForNote } from "./notes";

export async function recomputeGraphForNote(noteId: string) {
  await rebuildLinksForNote(noteId);
}

export async function updateSearchIndex(_noteId: string) {
  return;
}