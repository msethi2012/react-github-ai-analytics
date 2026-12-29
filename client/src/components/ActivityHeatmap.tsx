import React from "react";

export interface HeatmapCellProps {
  date: string;
  total: number;
  intensity: 0 | 1 | 2 | 3 | 4;
}

const PALETTE: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: "#ebedf0",
  1: "#9be9a8",
  2: "#40c463",
  3: "#30a14e",
  4: "#216e39"
};

export const ActivityHeatmap: React.FC<{ username: string; cells: HeatmapCellProps[]; headline?: string }> = ({
  username,
  cells,
  headline
}) => {
  return (
    <section className="github-heatmap-card">
      <h3>GitHub Activity Heatmap — {username}</h3>
      {headline && <p className="ai-headline">{headline}</p>}
      <svg width={Math.max(cells.length * 18, 120)} height={28} role="img" aria-label={`Heatmap for ${username}`}>
        {cells.map((cell, idx) => (
          <rect
            key={cell.date}
            x={idx * 18}
            y={4}
            width={14}
            height={14}
            rx={3}
            fill={PALETTE[cell.intensity]}
          >
            <title>{cell.date}: {cell.total} weighted actions</title>
          </rect>
        ))}
      </svg>
    </section>
  );
};
