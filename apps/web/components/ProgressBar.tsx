"use client";

export default function ProgressBar({
  value,
  max,
  color = "#4a6cf7",
}: {
  value: number;
  max: number;
  color?: string;
}) {
  const pct = Math.max(0, Math.min(1, max > 0 ? value / max : 0)) * 100;
  return (
    <div
      style={{
        height: "10px",
        borderRadius: "999px",
        background: "#e9edf3",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          height: "100%",
          width: `${pct}%`,
          borderRadius: "999px",
          background: color,
          transition: "width .3s ease",
        }}
      />
    </div>
  );
}
