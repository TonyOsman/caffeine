"use client";

type Node = { id: string; title: string; status: string };
type Edge = { sourceNoteId: string; targetNoteId: string };

export function GraphView({ nodes, edges }: { nodes: Node[]; edges: Edge[] }) {
  const limitedNodes = nodes.slice(0, 22);
  const indexMap = new Map(limitedNodes.map((item, index) => [item.id, index]));

  const radius = 140;
  const centerX = 190;
  const centerY = 170;

  const points = limitedNodes.map((node, index) => {
    const angle = (2 * Math.PI * index) / Math.max(1, limitedNodes.length);
    return {
      ...node,
      x: centerX + Math.cos(angle) * radius,
      y: centerY + Math.sin(angle) * radius
    };
  });

  return (
    <div className="graph panel">
      <h3>Vault Graph</h3>
      <svg viewBox="0 0 380 340" role="img" aria-label="Knowledge graph">
        {edges.slice(0, 80).map((edge, index) => {
          const source = points[indexMap.get(edge.sourceNoteId) ?? -1];
          const target = points[indexMap.get(edge.targetNoteId) ?? -1];
          if (!source || !target) {
            return null;
          }

          return (
            <line
              key={`${edge.sourceNoteId}-${edge.targetNoteId}-${index}`}
              x1={source.x}
              y1={source.y}
              x2={target.x}
              y2={target.y}
              stroke="#2f4c74"
              strokeWidth="1"
            />
          );
        })}

        {points.map((point) => (
          <g key={point.id}>
            <circle cx={point.x} cy={point.y} r="7" fill={point.status === "PUBLISHED" ? "#16e6a1" : "#4cc4ff"} />
            <title>{point.title}</title>
          </g>
        ))}
      </svg>
    </div>
  );
}