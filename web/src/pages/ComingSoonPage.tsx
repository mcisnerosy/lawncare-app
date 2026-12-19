export function ComingSoonPage({ title }: { title: string }) {
  return (
    <div>
      <h1 style={{ fontSize: 24, marginBottom: 12 }}>{title}</h1>
      <p style={{ color: "var(--muted)" }}>Not built yet.</p>
    </div>
  );
}
