import { PrismaClient } from "@prisma/client";
import { createOrUpdateNote, publishNote } from "../lib/notes";

const prisma = new PrismaClient();

async function main() {
  const n1 = await createOrUpdateNote({
    title: "Welcome to Mission Control",
    contentMd: "# Welcome\nThis is your **web vault**. Link to [[Graph Thinking]] and [[Publishing Pipeline]].",
    tags: ["launch", "architecture"]
  });

  const n2 = await createOrUpdateNote({
    title: "Graph Thinking",
    contentMd: "Knowledge compounds when notes connect back to [[Welcome to Mission Control]].",
    tags: ["knowledge"]
  });

  await createOrUpdateNote({
    title: "Publishing Pipeline",
    contentMd: "Draft -> Preview -> Publish keeps quality high and velocity fast.",
    tags: ["workflow"]
  });

  await publishNote(n1.id);
  await publishNote(n2.id);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });