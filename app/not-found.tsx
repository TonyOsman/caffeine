export default function NotFound() {
  return (
    <main className="container" style={{ paddingTop: 40 }}>
      <h1>Not found</h1>
      <p className="muted">The note you requested does not exist.</p>
      <a className="btn" href="/">Back home</a>
    </main>
  );
}