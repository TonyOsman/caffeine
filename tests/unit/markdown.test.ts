import { describe, expect, it } from "vitest";
import { buildExcerpt, markdownToHtml } from "@/lib/markdown";

describe("markdown helpers", () => {
  it("renders markdown to html", () => {
    const html = markdownToHtml("# Title");
    expect(html).toContain("<h1");
  });

  it("builds excerpt", () => {
    const excerpt = buildExcerpt("Hello [[World]] from markdown");
    expect(excerpt).toContain("Hello World");
  });
});