import { describe, expect, it } from "vitest";
import { extractWikiLinks, slugify } from "@/lib/wiki";

describe("wiki helpers", () => {
  it("extracts unique wiki links", () => {
    const links = extractWikiLinks("see [[Alpha]] and [[Beta]] then [[Alpha]]");
    expect(links).toEqual(["Alpha", "Beta"]);
  });

  it("slugifies a title", () => {
    expect(slugify(" Graph Thinking 101! ")).toBe("graph-thinking-101");
  });
});