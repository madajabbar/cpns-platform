export default function Nameplate({
  name,
  meta,
  hp,
  maxHp,
  fill,
  compact = false,
}: {
  name: string;
  meta?: string;
  hp: number;
  maxHp: number;
  fill: "green" | "red";
  compact?: boolean;
}) {
  const pct = maxHp > 0 ? Math.max(0, Math.round((hp / maxHp) * 100)) : 0;
  const color = fill === "green" ? "#7fdc8f" : "#ff7d74";
  return (
    <div className={`np ${compact ? "np-compact" : ""}`} role="status">
      <div className="np-head">
        <span className="np-name">{name}</span>
        {meta ? <span className="np-meta">{meta}</span> : null}
      </div>
      <div className="np-hpbar" aria-hidden="true">
        <div
          className="np-hpfill"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
      <div className="np-hpnum">
        {Math.max(0, hp)}/{maxHp}
      </div>
    </div>
  );
}
