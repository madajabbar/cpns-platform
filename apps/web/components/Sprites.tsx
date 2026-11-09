import type { Subtes } from "../lib/types";

// Sprite pemain: perempuan muda Indonesia, blazer navy + hijab krem, pena menyala.
export function PlayerPejuang({ size = 140 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" role="img" aria-label="Pejuang">
      <defs>
        <radialGradient id="pg_glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffedb3" />
          <stop offset="100%" stopColor="#ffd166" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="pg_blazer" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#24365f" />
          <stop offset="100%" stopColor="#141d38" />
        </linearGradient>
        <linearGradient id="pg_hijab" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f6ead0" />
          <stop offset="100%" stopColor="#e3cba0" />
        </linearGradient>
      </defs>
      <ellipse cx="100" cy="188" rx="52" ry="9" fill="#000" opacity="0.16" />
      <ellipse cx="150" cy="66" rx="44" ry="38" fill="#ffe9a8" opacity="0.4" />
      {/* badan / blazer */}
      <rect x="58" y="95" width="84" height="95" rx="16" fill="url(#pg_blazer)" />
      <rect x="68" y="120" width="64" height="70" rx="10" fill="#f3e3c0" />
      <rect x="60" y="150" width="80" height="10" rx="5" fill="#141d38" />
      <rect x="72" y="128" width="56" height="4" rx="2" fill="#c9a86a" opacity="0.8" />
      {/* hijab */}
      <path d="M55 92 Q55 30 100 30 Q145 30 145 92 L145 108 Q100 92 55 108 Z" fill="url(#pg_hijab)" />
      <path d="M55 92 Q55 30 100 30 Q145 30 145 92 L130 92 Q130 46 100 46 Q70 46 70 92 Z" fill="#e8d3a8" />
      {/* wajah */}
      <ellipse cx="100" cy="74" rx="22" ry="26" fill="#e8b98d" />
      <circle cx="92" cy="70" r="2.6" fill="#3b2a1e" />
      <circle cx="108" cy="70" r="2.6" fill="#3b2a1e" />
      <path d="M94 80 Q100 84 106 80" stroke="#c97b54" strokeWidth="2" fill="none" strokeLinecap="round" />
      {/* lengan + pena menyala */}
      <line x1="138" y1="112" x2="160" y2="72" stroke="#141d38" strokeWidth="12" strokeLinecap="round" />
      <circle cx="166" cy="94" r="26" fill="url(#pg_glow)" />
      <line x1="153" y1="86" x2="172" y2="58" stroke="#ffd166" strokeWidth="4" strokeLinecap="round" />
      <circle cx="173" cy="55" r="4.5" fill="#fff3c4" />
      <circle cx="173" cy="55" r="2" fill="#fff" />
    </svg>
  );
}

// TWK: Penjaga Arsip — kesatria batu dengan dokumen arsip + ornamen Garuda.
export function PenjagaArsip({ size = 150 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" role="img" aria-label="Penjaga Arsip">
      <defs>
        <linearGradient id="pa_stone" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#b7bcc2" />
          <stop offset="100%" stopColor="#767d85" />
        </linearGradient>
        <linearGradient id="pa_stone_dark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8a9199" />
          <stop offset="100%" stopColor="#51565c" />
        </linearGradient>
      </defs>
      <ellipse cx="100" cy="190" rx="62" ry="9" fill="#000" opacity="0.16" />
      <ellipse cx="100" cy="132" rx="66" ry="64" fill="#e9e2d2" opacity="0.5" />
      {/* kaki */}
      <rect x="56" y="176" width="30" height="16" rx="5" fill="url(#pa_stone_dark)" />
      <rect x="114" y="176" width="30" height="16" rx="5" fill="url(#pa_stone_dark)" />
      {/* tubuh batu */}
      <path d="M38 190 L44 92 Q100 54 156 92 L162 190 Z" fill="url(#pa_stone)" />
      <path d="M58 185 L64 102 Q100 72 136 102 L142 185 Z" fill="#c9ced3" />
      <path d="M70 182 L76 110 Q100 86 124 110 L130 182 Z" fill="url(#pa_stone_dark)" opacity="0.55" />
      {/* helm */}
      <path d="M68 76 Q100 34 132 76 L126 86 L74 86 Z" fill="url(#pa_stone_dark)" />
      <rect x="82" y="62" width="36" height="11" rx="5" fill="#2e3236" opacity="0.85" />
      <path d="M86 52 q14 -18 28 0 l-6 10 q-8 -8 -16 0 z" fill="#c9a227" />
      {/* mata */}
      <circle cx="90" cy="80" r="3.4" fill="#1e2124" />
      <circle cx="110" cy="80" r="3.4" fill="#1e2124" />
      {/* dokumen arsip */}
      <g transform="rotate(-8 135 140)">
        <rect x="116" y="118" width="38" height="46" rx="4" fill="#efe6d2" />
        <rect x="116" y="118" width="38" height="12" rx="4" fill="#d9c9a4" />
        <line x1="123" y1="138" x2="147" y2="134" stroke="#b9ab8e" strokeWidth="2" />
        <line x1="123" y1="146" x2="147" y2="142" stroke="#b9ab8e" strokeWidth="2" />
      </g>
      {/* ornamen Garuda */}
      <path d="M50 124 l9 -13 9 13 z" fill="#c9a227" />
      <path d="M50 124 l-10 -5 6 7 z" fill="#c9a227" />
      <circle cx="59" cy="106" r="4.5" fill="#a8851f" />
    </svg>
  );
}

// TIU: Golem Deret — golem dari balok-balok geometris + pola angka.
export function GolemDeret({ size = 150 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" role="img" aria-label="Golem Deret">
      <defs>
        <linearGradient id="gd_block" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7fa3b5" />
          <stop offset="100%" stopColor="#4a5f6c" />
        </linearGradient>
      </defs>
      <ellipse cx="100" cy="192" rx="64" ry="8" fill="#000" opacity="0.18" />
      <ellipse cx="100" cy="140" rx="70" ry="56" fill="#dbe8ee" opacity="0.4" />
      <rect x="42" y="96" width="116" height="96" rx="10" fill="url(#gd_block)" />
      <rect x="55" y="72" width="90" height="30" rx="8" fill="#6f8f9f" />
      <rect x="68" y="52" width="64" height="24" rx="6" fill="#7fa3b5" />
      <rect x="80" y="38" width="40" height="16" rx="4" fill="#93b8ca" />
      <circle cx="84" cy="88" r="6" fill="#1c2a33" />
      <circle cx="116" cy="88" r="6" fill="#1c2a33" />
      <path d="M84 94 a6 6 0 0 0 6 6" stroke="#cfe0e8" strokeWidth="2" fill="none" />
      <path d="M116 94 a6 6 0 0 1 -6 6" stroke="#cfe0e8" strokeWidth="2" fill="none" />
      <text x="100" y="128" textAnchor="middle" fontSize="18" fontWeight="700" fill="#d7e6ec">5</text>
      <text x="78" y="170" textAnchor="middle" fontSize="18" fontWeight="700" fill="#d7e6ec">8</text>
      <text x="122" y="170" textAnchor="middle" fontSize="18" fontWeight="700" fill="#d7e6ec">13</text>
      <path d="M70 150 l8 -6 m-8 12 l8 -6" stroke="#38505e" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
    </svg>
  );
}

// TKP: Cermin Watak — makhluk cermin kosong.
export function CerminWatak({ size = 150 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" role="img" aria-label="Cermin Watak">
      <defs>
        <linearGradient id="cw_mirror" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#6a57a8" />
          <stop offset="55%" stopColor="#4b3d66" />
          <stop offset="100%" stopColor="#39304f" />
        </linearGradient>
        <linearGradient id="cw_face" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#a58fd6" />
          <stop offset="100%" stopColor="#5a4a78" />
        </linearGradient>
      </defs>
      <ellipse cx="100" cy="196" rx="56" ry="6" fill="#000" opacity="0.2" />
      <ellipse cx="100" cy="120" rx="60" ry="76" fill="url(#cw_mirror)" />
      <ellipse cx="100" cy="120" rx="48" ry="62" fill="#4b3d66" />
      <ellipse cx="100" cy="116" rx="38" ry="50" fill="#2c233f" opacity="0.55" />
      <ellipse cx="100" cy="104" rx="22" ry="26" fill="url(#cw_face)" />
      <circle cx="91" cy="98" r="4" fill="#e6d9f0" />
      <circle cx="109" cy="98" r="4" fill="#e6d9f0" />
      <path d="M90 120 Q100 130 110 120" stroke="#e6d9f0" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M88 96 q12 -14 24 0" stroke="#e6d9f0" strokeWidth="2" fill="none" opacity="0.5" />
      <path d="M66 150 l10 -7 m-10 16 l10 -7" stroke="#c9bbef" strokeWidth="2" strokeLinecap="round" opacity="0.4" />
    </svg>
  );
}

// Boss Try Out #1 — fase TWK/TIU/TKP berubah warna sesuai subtes.
export function BossTryOut({ phase = "TWK", size = 190 }: { phase?: Subtes; size?: number }) {
  const pal =
    phase === "TIU"
      ? { body: "#3f7d68", dark: "#2e5c4d", accent: "#b9e4cf" }
      : phase === "TKP"
        ? { body: "#6f4f9f", dark: "#513a76", accent: "#dec9ff" }
        : { body: "#8a8578", dark: "#69655a", accent: "#ffe9a8" };
  return (
    <svg width={size} height={size} viewBox="0 0 240 240" role="img" aria-label={`Bos Try Out #1 - Fase ${phase}`}>
      <defs>
        <linearGradient id="boss_body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={pal.body} />
          <stop offset="100%" stopColor={pal.dark} />
        </linearGradient>
      </defs>
      <ellipse cx="120" cy="230" rx="80" ry="9" fill="#000" opacity="0.2" />
      {/* tanduk/mahkota */}
      <path d="M85 62 L95 30 L110 56 L120 26 L135 56 L145 30 L155 62 Z" fill={pal.dark} />
      <path d="M120 26 L120 56" stroke={pal.accent} strokeWidth="3" />
      {/* tubuh */}
      <path d="M58 212 L68 100 Q120 48 172 100 L182 212 Z" fill="url(#boss_body)" />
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
