import type { Subtes } from "../lib/types";

// Sprite pemain: perempuan muda Indonesia, blazer navy + hijab krem, pena menyala.
export function PlayerPejuang({ size = 120 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" role="img" aria-label="Pejuang">
      <ellipse cx="150" cy="66" rx="44" ry="38" fill="#ffe9a8" opacity="0.55" />
      {/* badan / blazer */}
      <rect x="58" y="95" width="84" height="95" rx="16" fill="#1c2a4a" />
      <rect x="68" y="120" width="64" height="70" rx="10" fill="#f3e3c0" />
      <rect x="60" y="150" width="80" height="10" rx="5" fill="#1c2a4a" />
      {/* hijab */}
      <path d="M55 92 Q55 30 100 30 Q145 30 145 92 L145 108 Q100 92 55 108 Z" fill="#f0dec0" />
      <path d="M55 92 Q55 30 100 30 Q145 30 145 92 L130 92 Q130 46 100 46 Q70 46 70 92 Z" fill="#e8d3a8" />
      {/* wajah */}
      <ellipse cx="100" cy="74" rx="22" ry="26" fill="#e8b98d" />
      <circle cx="92" cy="70" r="2.6" fill="#3b2a1e" />
      <circle cx="108" cy="70" r="2.6" fill="#3b2a1e" />
      <path d="M94 80 Q100 84 106 80" stroke="#c97b54" strokeWidth="2" fill="none" strokeLinecap="round" />
      {/* lengan + pena menyala */}
      <line x1="138" y1="112" x2="160" y2="72" stroke="#1c2a4a" strokeWidth="12" strokeLinecap="round" />
      <line x1="153" y1="86" x2="172" y2="58" stroke="#ffd166" strokeWidth="4" strokeLinecap="round" />
      <circle cx="173" cy="55" r="4.5" fill="#ffd166" />
    </svg>
  );
}

// TWK: Penjaga Arsip — kesatria batu dengan dokumen arsip + ornamen Garuda.
export function PenjagaArsip({ size = 120 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" role="img" aria-label="Penjaga Arsip">
      {/* tubuh batu */}
      <path d="M38 190 L44 92 Q100 54 156 92 L162 190 Z" fill="#9aa0a6" />
      <path d="M58 185 L64 102 Q100 72 136 102 L142 185 Z" fill="#b7bcc2" />
      {/* helm */}
      <path d="M68 76 Q100 34 132 76 L126 86 L74 86 Z" fill="#7d848b" />
      <rect x="82" y="62" width="36" height="11" rx="5" fill="#3a3f44" opacity="0.7" />
      {/* dokumen arsip */}
      <g transform="rotate(-8 135 140)">
        <rect x="116" y="118" width="38" height="46" rx="4" fill="#efe6d2" />
        <line x1="123" y1="130" x2="147" y2="126" stroke="#b9ab8e" strokeWidth="2" />
        <line x1="123" y1="139" x2="147" y2="135" stroke="#b9ab8e" strokeWidth="2" />
      </g>
      {/* ornamen Garuda */}
      <path d="M50 124 l9 -13 9 13 z" fill="#c9a227" />
      <path d="M50 124 l-10 -5 6 7 z" fill="#c9a227" />
      <circle cx="59" cy="106" r="4.5" fill="#a8851f" />
    </svg>
  );
}

// TIU: Golem Deret — golem dari balok-balok geometris + pola angka.
export function GolemDeret({ size = 120 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" role="img" aria-label="Golem Deret">
      <rect x="42" y="96" width="116" height="96" rx="10" fill="#5e7a8a" />
      <rect x="55" y="72" width="90" height="30" rx="8" fill="#6f8f9f" />
      <rect x="68" y="52" width="64" height="24" rx="6" fill="#7fa3b5" />
      <rect x="80" y="38" width="40" height="16" rx="4" fill="#8fb4c6" />
      <circle cx="84" cy="88" r="6" fill="#2b3b44" />
      <circle cx="116" cy="88" r="6" fill="#2b3b44" />
      <text x="100" y="128" textAnchor="middle" fontSize="18" fontWeight="700" fill="#d7e6ec">5</text>
      <text x="78" y="170" textAnchor="middle" fontSize="18" fontWeight="700" fill="#d7e6ec">8</text>
      <text x="122" y="170" textAnchor="middle" fontSize="18" fontWeight="700" fill="#d7e6ec">13</text>
    </svg>
  );
}

// TKP: Cermin Watak — makhluk cermin kosong.
export function CerminWatak({ size = 120 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" role="img" aria-label="Cermin Watak">
      <ellipse cx="100" cy="120" rx="60" ry="76" fill="#3a2f4f" />
      <ellipse cx="100" cy="120" rx="48" ry="62" fill="#4b3d66" />
      <ellipse cx="100" cy="116" rx="38" ry="50" fill="#2c233f" opacity="0.55" />
      <ellipse cx="100" cy="104" rx="22" ry="26" fill="#5a4a78" />
      <circle cx="91" cy="98" r="4" fill="#e6d9f0" />
      <circle cx="109" cy="98" r="4" fill="#e6d9f0" />
      <path d="M90 120 Q100 130 110 120" stroke="#e6d9f0" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M88 96 q12 -14 24 0" stroke="#e6d9f0" strokeWidth="2" fill="none" opacity="0.5" />
    </svg>
  );
}

// Boss Try Out #1 — fase TWK/TIU/TKP berubah warna sesuai subtes.
export function BossTryOut({ phase = "TWK", size = 160 }: { phase?: Subtes; size?: number }) {
  const pal =
    phase === "TIU"
      ? { body: "#3f7d68", dark: "#2e5c4d", accent: "#b9e4cf" }
      : phase === "TKP"
        ? { body: "#6f4f9f", dark: "#513a76", accent: "#dec9ff" }
        : { body: "#8a8578", dark: "#69655a", accent: "#ffe9a8" };
  return (
    <svg width={size} height={size} viewBox="0 0 240 240" role="img" aria-label={`Bos Try Out #1 - Fase ${phase}`}>
      {/* tanduk/mahkota */}
      <path d="M85 62 L95 30 L110 56 L120 26 L135 56 L145 30 L155 62 Z" fill={pal.dark} />
      <path d="M120 26 L120 56" stroke={pal.accent} strokeWidth="3" />
      {/* tubuh */}
      <path d="M58 212 L68 100 Q120 48 172 100 L182 212 Z" fill={pal.body} />
      <path d="M78 206 L86 112 Q120 76 154 112 L162 206 Z" fill={pal.dark} opacity="0.6" />
      {/* mata menyala */}
      <circle cx="100" cy="106" r="10" fill={pal.accent} />
      <circle cx="140" cy="106" r="10" fill={pal.accent} />
      <circle cx="100" cy="106" r="4" fill="#fff" />
      <circle cx="140" cy="106" r="4" fill="#fff" />
      {/* sigil dada */}
      <circle cx="120" cy="162" r="28" fill={pal.dark} />
      <path d="M120 142 l12 14 h-24 z" fill={pal.accent} />
      <circle cx="120" cy="176" r="4" fill={pal.accent} />
    </svg>
  );
}

export function EnemySprite({
  subtes,
  size,
}: {
  subtes: Subtes;
  size?: number;
}) {
  if (subtes === "TIU") return <GolemDeret size={size} />;
  if (subtes === "TKP") return <CerminWatak size={size} />;
  return <PenjagaArsip size={size} />;
}
