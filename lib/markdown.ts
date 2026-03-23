import { marked } from "marked";

marked.setOptions({
  gfm: true,
  breaks: true
});

export function markdownToHtml(markdown: string): string {
  return marked.parse(markdown) as string;
}

export function buildExcerpt(markdown: string, max = 180): string {
  const plain = markdown
    .replace(/\[\[([^\]]+)\]\]/g, "$1")
    .replace(/[#>*_`\-]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  if (plain.length <= max) {
    return plain;
  }

  return `${plain.slice(0, max).trimEnd()}...`;
}