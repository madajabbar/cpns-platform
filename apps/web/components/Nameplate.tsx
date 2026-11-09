export default function Nameplate({
  name,
  hp,
  maxHp,
  fill,
  compact = false,
}: {
  name: string;
  hp: number;
  maxHp: number;
  fill: "green" | "red";
  compact?: boolean;
}) {
  const pct = maxHp > 0 ? Math.max(0, Math.round((hp / maxHp) * 100)) : 0;
  const bg = fill === "green" ? "#4caf50" : "#e0524c";
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 2,
        minWidth: compact ? 76 : 96,
        maxWidth: 170,
      }}
    >
      <div
        style={{
          fontSize: compact ? 10 : 12,
          fontWeight: 700,
          color: "#3b2f1e",
          textAlign: "center",
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
      >
        {name}
      </div>
      <div
        style={{
          height: compact ? 7 : 9,
          borderRadius: 99,
          background: "#e5dcc8",
          border: "1px solid #c9b892",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${pct}%`,
            background: bg,
            transition: "width .35s ease",
          }}
        />
      </div>
      <div style={{ fontSize: 9, color: "#7a6b4f", textAlign: "center" }}>
        {hp}/{maxHp}
      </div>
    </div>
  );
}
