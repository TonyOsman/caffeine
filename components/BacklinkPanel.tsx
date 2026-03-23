export function BacklinkPanel({ backlinks }: { backlinks: Array<{ sourceNote: { title: string; slug: string } }> }) {
  return (
    <aside className="panel">
      <h3>Backlinks</h3>
      {backlinks.length === 0 && <p className="muted">No backlinks yet.</p>}
      <ul>
        {backlinks.map((item, index) => (
          <li key={`${item.sourceNote.slug}-${index}`}>
            <a href={`/n/${item.sourceNote.slug}`}>{item.sourceNote.title}</a>
          </li>
        ))}
      </ul>
    </aside>
  );
}