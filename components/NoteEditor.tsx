"use client";

import { useMemo, useState } from "react";
import { marked } from "marked";

type Suggestion = { id: string; title: string; slug: string; status: string };

type Props = {
  initialNote?: {
    id?: string;
    title?: string;
    contentMd?: string;
    tags?: string[];
    status?: string;
  };
};

const slashCommands = [
  { label: "/h1", snippet: "# " },
  { label: "/h2", snippet: "## " },
  { label: "/quote", snippet: "> " },
  { label: "/code", snippet: "```\n\n```" }
];

export function NoteEditor({ initialNote }: Props) {
  const [adminToken, setAdminToken] = useState("");
  const [id, setId] = useState(initialNote?.id ?? "");
  const [title, setTitle] = useState(initialNote?.title ?? "");
  const [content, setContent] = useState(initialNote?.contentMd ?? "");
  const [tags, setTags] = useState((initialNote?.tags ?? []).join(", "));
  const [status, setStatus] = useState(initialNote?.status ?? "DRAFT");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [message, setMessage] = useState("");

  const htmlPreview = useMemo(() => marked.parse(content), [content]);

  async function save() {
    const response = await fetch("/api/private/notes", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-admin-token": adminToken
      },
      body: JSON.stringify({
        id: id || undefined,
        title,
        contentMd: content,
        tags: tags.split(",").map((item) => item.trim()).filter(Boolean)
      })
    });

    const data = await response.json();

    if (!response.ok) {
      setMessage(data.error ?? "Failed to save");
      return;
    }

    setId(data.id);
    setMessage("Saved as draft");
    setStatus(data.status);
  }

  async function publish() {
    if (!id) {
      setMessage("Save first before publishing");
      return;
    }

    const response = await fetch(`/api/private/notes/${id}/publish`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-admin-token": adminToken
      },
      body: JSON.stringify({ action: "publish" })
    });

    const data = await response.json();
    if (!response.ok) {
      setMessage(data.error ?? "Failed to publish");
      return;
    }

    setStatus(data.status);
    setMessage("Published successfully");
  }

  async function searchLinks(query: string) {
    if (!query || !adminToken) {
      setSuggestions([]);
      return;
    }

    const response = await fetch(`/api/private/links/resolve?q=${encodeURIComponent(query)}`, {
      headers: { "x-admin-token": adminToken }
    });

    if (!response.ok) {
      setSuggestions([]);
      return;
    }

    setSuggestions(await response.json());
  }

  function insertWikiLink(titleValue: string) {
    const token = `[[${titleValue}]]`;
    setContent((current) => `${current}${current.endsWith("\n") || current.length === 0 ? "" : " "}${token}`);
  }

  return (
    <div>
      <div className="row" style={{ margin: "12px auto", width: "min(1200px, 95vw)" }}>
        <input
          placeholder="Admin token (x-admin-token)"
          value={adminToken}
          onChange={(event) => setAdminToken(event.target.value)}
        />
      </div>

      <div className="editor-grid">
        <section className="panel">
          <div className="row">
            {slashCommands.map((command) => (
              <button key={command.label} className="btn" onClick={() => setContent((c) => `${c}\n${command.snippet}`)}>
                {command.label}
              </button>
            ))}
          </div>

          <div className="row" style={{ marginTop: 10 }}>
            <input placeholder="Title" value={title} onChange={(event) => setTitle(event.target.value)} />
            <input placeholder="Tags (comma separated)" value={tags} onChange={(event) => setTags(event.target.value)} />
          </div>

          <textarea value={content} onChange={(event) => setContent(event.target.value)} placeholder="Write markdown with wiki links like [[Graph Thinking]]" />

          <div className="row">
            <input
              placeholder="Search note for [[link]]"
              onChange={(event) => searchLinks(event.target.value)}
            />
            {suggestions.map((item) => (
              <button key={item.id} className="btn" onClick={() => insertWikiLink(item.title)}>
                {item.title}
              </button>
            ))}
          </div>

          <div className="row" style={{ marginTop: 12 }}>
            <button className="btn" onClick={save}>Save Draft</button>
            <button className="btn" onClick={publish}>Publish</button>
            <span className="muted">State: {status}</span>
          </div>
          {message && <p className="muted">{message}</p>}
        </section>

        <section className="panel">
          <h3>Live Preview</h3>
          <article dangerouslySetInnerHTML={{ __html: htmlPreview }} />
        </section>
      </div>
    </div>
  );
}