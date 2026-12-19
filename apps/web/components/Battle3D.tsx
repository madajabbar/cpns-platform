"use client";

/**
 * Battle 3D Three.js — Peta Nusantara Hidup (irisan 4, IOFI-20261219-05).
 * Acuan: docs/peta-nusantara-spec.md bagian Battle + 3D.
 * Arena Gerbang Candi (default) + Pelabuhan Rempah + Pegunungan Teal.
 * Semua geometri primitif, tanpa aset eksternal. Komponen ini murni
 * presentasi murni — hasil benar/salah datang dari server lewat BattleRoom.
 */
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export type ArenaId = "candi" | "pelabuhan" | "pegunungan";
export type BattleFx = {
  id: number;
  kind: "correct" | "wrong" | "win";
  damage: number;
  combo: number;
} | null;

const PALETTES: Record<
  ArenaId,
  { sky: number; groundFar: number; arena: number; ring: number; sun: number }
> = {
  candi: { sky: 0xf3dfae, groundFar: 0xe6cf9c, arena: 0xeccf92, ring: 0xc2502e, sun: 0xd9a441 },
  pelabuhan: { sky: 0xf7dcb0, groundFar: 0x17776a, arena: 0xe9d09b, ring: 0xc2502e, sun: 0xe8a33d },
  pegunungan: { sky: 0xece7c2, groundFar: 0x2c6e5f, arena: 0xe3cd96, ring: 0xd9a441, sun: 0xd9a441 },
};

function mat(color: number, opts: Partial<THREE.MeshStandardMaterialParameters> = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    flatShading: true,
    roughness: 0.75,
    metalness: 0.02,
    ...opts,
  });
}

function mesh(
  geo: THREE.BufferGeometry,
  color: number,
  x = 0,
  y = 0,
  z = 0,
  opts: Partial<THREE.MeshStandardMaterialParameters> = {},
) {
  const m = new THREE.Mesh(geo, mat(color, opts));
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function buildAdventurer() {
  const g = new THREE.Group();
  const teal = 0x14665f, mustard = 0xd9a441, terra = 0xc2502e, skin = 0xf2c49b;
  // kaki + sepatu
  for (const s of [-1, 1]) {
    g.add(mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.55, 8), 0x33241a, 0.16 * s, 0.32, 0));
    g.add(mesh(new THREE.BoxGeometry(0.2, 0.12, 0.34), terra, 0.16 * s, 0.06, 0.06));
  }
  // torso + sabuk + ransel
  g.add(mesh(new THREE.CylinderGeometry(0.34, 0.46, 0.85, 10), teal, 0, 1.02, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.47, 0.47, 0.14, 10), mustard, 0, 0.68, 0));
  g.add(mesh(new THREE.BoxGeometry(0.5, 0.62, 0.26), mustard, 0, 1.12, -0.42));
  g.add(mesh(new THREE.BoxGeometry(0.34, 0.3, 0.12), terra, 0, 0.92, -0.58));
  // syal
  const scarf = mesh(new THREE.TorusGeometry(0.27, 0.09, 8, 16), mustard, 0, 1.52, 0);
  scarf.rotation.x = Math.PI / 2;
  g.add(scarf);
  g.add(mesh(new THREE.BoxGeometry(0.16, 0.5, 0.06), mustard, -0.3, 1.25, -0.18));
  // kepala + rambut + sanggul + pin + mata
  g.add(mesh(new THREE.SphereGeometry(0.34, 14, 11), skin, 0, 1.86, 0));
  const hair = mesh(new THREE.SphereGeometry(0.36, 14, 11), 0x3a2a20, 0, 1.97, -0.07);
  hair.scale.set(1, 0.82, 1);
  g.add(hair);
  g.add(mesh(new THREE.SphereGeometry(0.16, 10, 8), 0x3a2a20, 0, 2.24, -0.18));
  g.add(mesh(new THREE.OctahedronGeometry(0.09), terra, 0.2, 2.18, -0.05));
  for (const s of [-1, 1])
    g.add(mesh(new THREE.SphereGeometry(0.035, 8, 6), 0x241812, 0.12 * s, 1.88, 0.32));
  // lengan kiri (pivot bahu)
  const armL = new THREE.Group();
  armL.position.set(-0.42, 1.38, 0);
  armL.add(mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.62, 8), teal, 0, -0.3, 0));
  armL.add(mesh(new THREE.SphereGeometry(0.11, 8, 6), skin, 0, -0.64, 0));
  armL.rotation.z = 0.35;
  g.add(armL);
  // lengan kanan + pedang cahaya ilmu
  const armR = new THREE.Group();
  armR.position.set(0.42, 1.38, 0);
  armR.add(mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.62, 8), teal, 0, -0.3, 0));
  armR.add(mesh(new THREE.SphereGeometry(0.11, 8, 6), skin, 0, -0.64, 0));
  const sword = new THREE.Group();
  sword.position.set(0, -0.66, 0.05);
  sword.add(mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.3, 8), 0x5a3d24, 0, 0.05, 0));
  sword.add(mesh(new THREE.BoxGeometry(0.34, 0.07, 0.1), mustard, 0, 0.24, 0));
  sword.add(
    mesh(new THREE.BoxGeometry(0.11, 1.05, 0.035), 0xf6ead2, 0, 0.8, 0, {
      metalness: 0.55,
      roughness: 0.3,
      emissive: 0x77663a,
      emissiveIntensity: 0.35,
    }),
  );
  sword.add(mesh(new THREE.ConeGeometry(0.08, 0.24, 4), 0xf6ead2, 0, 1.44, 0));
  sword.add(
    mesh(new THREE.OctahedronGeometry(0.09), mustard, 0, -0.16, 0, {
      emissive: 0xd9a441,
      emissiveIntensity: 0.6,
    }),
  );
  armR.add(sword);
  armR.rotation.z = -0.5;
  g.add(armR);
  g.scale.setScalar(1.14);
  return { group: g, armL, armR };
}

function buildBoss() {
  const g = new THREE.Group();
  const stone = 0x857463, dark = 0x6b5d4f, terra = 0xc2502e, mustard = 0xd9a441;
  for (const s of [-1, 1]) {
    g.add(mesh(new THREE.CylinderGeometry(0.34, 0.42, 0.8, 8), dark, 0.45 * s, 0.45, 0));
    g.add(mesh(new THREE.BoxGeometry(0.62, 0.28, 0.9), dark, 0.45 * s, 0.14, 0.12));
  }
  const torso = mesh(new THREE.CylinderGeometry(0.95, 1.25, 1.5, 10), stone, 0, 1.65, 0);
  g.add(torso);
  g.add(mesh(new THREE.BoxGeometry(1.15, 0.95, 0.22), dark, 0, 1.78, 0.92));
  const core = mesh(new THREE.OctahedronGeometry(0.34), mustard, 0, 1.82, 1.12, {
    emissive: 0xd9a441,
    emissiveIntensity: 0.45,
  });
  core.scale.y = 1.5;
  g.add(core);
  const arms: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    g.add(mesh(new THREE.DodecahedronGeometry(0.52), stone, 1.18 * s, 2.28, 0));
    const spike = mesh(new THREE.ConeGeometry(0.16, 0.55, 6), terra, 1.3 * s, 2.78, 0);
    spike.rotation.z = -0.4 * s;
    g.add(spike);
    const arm = new THREE.Group();
    arm.position.set(1.22 * s, 2.1, 0);
    arm.add(mesh(new THREE.CylinderGeometry(0.3, 0.36, 1.05, 8), stone, 0.12 * s, -0.52, 0));
    arm.add(mesh(new THREE.DodecahedronGeometry(0.42), dark, 0.2 * s, -1.2, 0.05));
    arm.rotation.z = 0.22 * s;
    g.add(arm);
    arms.push(arm);
  }
  // kepala + mahkota + tanduk + mata + mulut bergigi
  g.add(mesh(new THREE.BoxGeometry(0.95, 0.8, 0.85), stone, 0, 2.95, 0));
  for (let i = -1; i <= 1; i++)
    g.add(mesh(new THREE.BoxGeometry(0.24, 0.34, 0.5), dark, 0.34 * i, 3.48, 0));
  for (const s of [-1, 1]) {
    const horn = mesh(new THREE.ConeGeometry(0.15, 0.62, 6), terra, 0.58 * s, 3.3, 0);
    horn.rotation.z = -0.7 * s;
    g.add(horn);
    g.add(
      mesh(new THREE.SphereGeometry(0.1, 8, 6), mustard, 0.24 * s, 3.05, 0.44, {
        emissive: 0xd9a441,
        emissiveIntensity: 0.9,
      }),
    );
  }
  g.add(mesh(new THREE.BoxGeometry(0.55, 0.16, 0.06), 0x2c2118, 0, 2.72, 0.44));
  for (let i = -1; i <= 1; i++) {
    const tooth = mesh(new THREE.ConeGeometry(0.06, 0.18, 4), 0xf6ead2, 0.18 * i, 2.62, 0.46);
    tooth.rotation.x = Math.PI;
    g.add(tooth);
  }
  return { group: g, core, arms, torso };
}

function buildProps(arena: ArenaId, pal: (typeof PALETTES)[ArenaId]) {
  const g = new THREE.Group();
  const mustard = 0xd9a441, terra = 0xc2502e, teal = 0x14665f, cream = 0xfff3d6;
  // matahari bersinar
  const sun = new THREE.Group();
  sun.position.set(4.6, 4.4, -6.5);
  sun.add(mesh(new THREE.SphereGeometry(0.55, 14, 11), pal.sun, 0, 0, 0, { emissive: pal.sun, emissiveIntensity: 0.55 }));
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const ray = mesh(new THREE.ConeGeometry(0.09, 0.55, 4), pal.sun, Math.cos(a) * 0.85, Math.sin(a) * 0.85, 0);
    ray.rotation.z = a - Math.PI / 2;
    sun.add(ray);
  }
  g.add(sun);
  const mountain = (x: number, z: number, h: number, c: number) => {
    const m = new THREE.Group();
    m.position.set(x, 0, z);
    m.add(mesh(new THREE.ConeGeometry(h * 0.62, h, 7), c, 0, h / 2 - 0.15, 0));
    m.add(mesh(new THREE.ConeGeometry(h * 0.24, h * 0.36, 7), cream, 0, h * 0.84, 0));
    return m;
  };
  const flag = (x: number, z: number, c: number) => {
    const f = new THREE.Group();
    f.position.set(x, 0, z);
    f.add(mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.9, 6), 0x7a4a28, 0, 0.95, 0));
    const cloth = mesh(new THREE.BoxGeometry(0.62, 0.34, 0.04), c, 0.34, 1.68, 0);
    f.add(cloth);
    f.userData.cloth = cloth;
    return f;
  };
  const flags: THREE.Group[] = [];
  if (arena === "candi") {
    g.add(mountain(-7.2, -6, 3.4, teal), mountain(-5.4, -7.4, 4.4, 0x17776a),
      mountain(7.4, -6.4, 3.8, teal), mountain(5.2, -7.6, 2.8, 0x1d8577));
    // gerbang candi dua menara bertingkat
    for (const s of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const w = 1.15 - i * 0.2;
        g.add(mesh(new THREE.BoxGeometry(w, 0.62, 0.9), i % 2 ? terra : mustard, 3.4 * s, 0.31 + i * 0.62, -3.6));
      }
    }
    g.add(mesh(new THREE.BoxGeometry(7.6, 0.42, 0.7), terra, 0, 2.95, -3.6));
    g.add(mesh(new THREE.OctahedronGeometry(0.34), mustard, 0, 3.55, -3.6, { emissive: mustard, emissiveIntensity: 0.5 }));
    for (let i = 0; i < 4; i++)
      g.add(mesh(new THREE.OctahedronGeometry(0.16), i % 2 ? mustard : terra, -2.4 + i * 1.6, 2.1 + (i % 2) * 0.5, -2.6));
    flags.push(flag(-4.3, -1.4, teal), flag(4.3, -1.4, terra));
    for (const x of [-5, -3.6, 3.8, 5.2])
      g.add(mesh(new THREE.SphereGeometry(0.42, 10, 8), teal, x, 0.25, -1.9));
  } else if (arena === "pelabuhan") {
    // cincin buih ombak
    const foam = mesh(new THREE.TorusGeometry(4.9, 0.14, 8, 40), cream, 0, -0.05, 0);
    foam.rotation.x = Math.PI / 2;
    g.add(foam);
    // dermaga
    for (let i = 0; i < 5; i++)
      g.add(mesh(new THREE.BoxGeometry(0.5, 0.14, 2.6), 0x7a4a28, -4.6 + i * 0.55, 0.12, -3.4));
    const boat = (x: number, z: number, s: number) => {
      const b = new THREE.Group();
      b.position.set(x, 0, z);
      b.add(mesh(new THREE.BoxGeometry(1.7, 0.42, 0.62), 0x7a4a28, 0, 0.25, 0));
      b.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.7, 6), 0x5a3d24, 0, 1.1, 0));
      const sail = mesh(new THREE.ConeGeometry(0.62, 1.35, 4), cream, 0.1, 1.25, 0);
      sail.scale.z = 0.16;
      b.add(sail);
      b.add(mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), mustard, -0.5, 0.62, 0));
      b.scale.setScalar(s);
      b.userData.boat = true;
      return b;
    };
    g.add(boat(-4.8, -4.6, 1), boat(5.1, -5.2, 0.8));
    // mercusuar belang
    for (let i = 0; i < 4; i++)
      g.add(mesh(new THREE.CylinderGeometry(0.42 - i * 0.05, 0.46 - i * 0.05, 0.72, 10), i % 2 ? terra : cream, 4.2, 0.36 + i * 0.72, -3.2));
    g.add(mesh(new THREE.ConeGeometry(0.5, 0.55, 10), terra, 4.2, 3.15, -3.2));
    for (const [x, z] of [[-3.9, -2.2], [-3.3, -2.5], [3.4, -2.1]] as const) {
      g.add(mesh(new THREE.BoxGeometry(0.55, 0.55, 0.55), 0xa9761c, x, 0.28, z));
      g.add(mesh(new THREE.SphereGeometry(0.3, 10, 8), 0xe8dcc0, x + 0.55, 0.24, z + 0.2));
    }
    // kelapa
    const palm = new THREE.Group();
    palm.position.set(-5.4, 0, -2.4);
    const trunk = mesh(new THREE.CylinderGeometry(0.09, 0.14, 2.2, 7), 0x7a4a28, 0.25, 1.1, 0);
    trunk.rotation.z = -0.22;
    palm.add(trunk);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const leaf = mesh(new THREE.ConeGeometry(0.16, 1.25, 4), 0x1d8577, 0.5 + Math.cos(a) * 0.55, 2.35, Math.sin(a) * 0.55);
      leaf.rotation.set(Math.sin(a) * 1.1, 0, -Math.cos(a) * 1.1);
      palm.add(leaf);
    }
    g.add(palm);
    flags.push(flag(-4.3, -1.2, terra), flag(4.6, -1.2, teal));
  } else {
    g.add(mountain(-6.2, -6.2, 4.6, 0x0f4f4a), mountain(-3.6, -7.2, 5.6, 0x14665f),
      mountain(4.2, -7.2, 5, 0x1d8577), mountain(6.8, -6, 3.8, 0x2a8577));
    // air terjun + buih
    g.add(mesh(new THREE.BoxGeometry(0.85, 2.6, 0.12), 0xbfe3dd, -3.6, 1.45, -5.4, { emissive: 0x9fd4cc, emissiveIntensity: 0.25 }));
    g.add(mesh(new THREE.SphereGeometry(0.55, 10, 8), 0xffffff, -3.6, 0.12, -5.1));
    // sawah terasering
    for (let i = 0; i < 3; i++)
      g.add(mesh(new THREE.BoxGeometry(2.6 - i * 0.5, 0.3, 1), i % 2 ? teal : mustard, 4.6, 0.15 + i * 0.3, -3.4 - i * 0.35));
    // hutan pinus
    for (const [x, z, s] of [[-5.2, -3, 1], [-4.4, -3.8, 0.8], [5.6, -2.6, 0.9], [-5.8, -1.8, 0.7]] as const) {
      const pine = new THREE.Group();
      pine.position.set(x, 0, z);
      pine.add(mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.6, 6), 0x5a3d24, 0, 0.3, 0));
      pine.add(mesh(new THREE.ConeGeometry(0.55, 1.5, 8), 0x0f4f4a, 0, 1.25, 0));
      pine.scale.setScalar(s);
      g.add(pine);
    }
    // kabut melayang
    for (const [x, y, z] of [[-2.5, 2.6, -4.6], [2.8, 3, -5], [0.4, 3.6, -5.6]] as const)
      g.add(mesh(new THREE.SphereGeometry(0.75, 10, 8), 0xffffff, x, y, z, { transparent: true, opacity: 0.55 }));
    g.add(mesh(new THREE.DodecahedronGeometry(0.5), 0x857463, -4.2, 0.3, -1.6));
    flags.push(flag(-4.3, -1.4, mustard), flag(4.3, -1.4, teal));
  }
  flags.forEach((f) => g.add(f));
  g.userData.flags = flags;
  return g;
}

export default function Battle3D({
  arena,
  fx,
  combo,
  playerHp,
  playerMax,
  enemyHp,
  enemyMax,
  playerLevel,
  bossName,
}: {
  arena: ArenaId;
  fx: BattleFx;
  combo: number;
  playerHp: number;
  playerMax: number;
  enemyHp: number;
  enemyMax: number;
  playerLevel: number;
  bossName: string;
}) {
  const mountRef = useRef<HTMLDivElement>(null);
  const fxRef = useRef<BattleFx>(null);
  const [failed, setFailed] = useState(false);
  const [stamp, setStamp] = useState(false);

  useEffect(() => {
    if (fx && fx.id !== fxRef.current?.id) {
      fxRef.current = fx;
      if (fx.kind === "win") {
        const t = window.setTimeout(() => setStamp(true), 1950);
        return () => window.clearTimeout(t);
      }
      setStamp(false);
    }
  }, [fx]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "low-power" });
      if (!renderer.getContext()) throw new Error("no webgl");
    } catch {
      setFailed(true);
      return;
    }
    setFailed(false);
    const pal = PALETTES[arena];
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.domElement.setAttribute("role", "img");
    renderer.domElement.setAttribute(
      "aria-label",
      "Arena battle 3D: petualang melawan Penjaga Gerbang SKD. Seret untuk mengintip sudut arena.",
    );
    renderer.domElement.style.cssText =
      "position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y;cursor:grab";
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(pal.sky);
    scene.fog = new THREE.Fog(pal.sky, 13, 30);
    const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 80);

    scene.add(new THREE.HemisphereLight(0xfff2d0, 0xb98a52, 1.0));
    const sunLight = new THREE.DirectionalLight(0xffe6b8, 2.1);
    sunLight.position.set(5, 9, 6);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.left = -8;
    sunLight.shadow.camera.right = 8;
    sunLight.shadow.camera.top = 8;
    sunLight.shadow.camera.bottom = -8;
    scene.add(sunLight);
    const fill = new THREE.DirectionalLight(0xffffff, 0.35);
    fill.position.set(-6, 4, 7);
    scene.add(fill);

    // tanah + cakram arena + cincin + ornamen berlian
    const ground = mesh(new THREE.CircleGeometry(16, 36), pal.groundFar, 0, -0.16, 0);
    ground.rotation.x = -Math.PI / 2;
    ground.castShadow = false;
    scene.add(ground);
    scene.add(mesh(new THREE.CylinderGeometry(4.15, 4.45, 0.34, 36), pal.arena, 0, 0, 0));
    for (const r of [3.72, 2.5]) {
      const ring = mesh(new THREE.TorusGeometry(r, 0.055, 8, 48), pal.ring, 0, 0.19, 0);
      ring.rotation.x = Math.PI / 2;
      scene.add(ring);
    }
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const d = mesh(new THREE.OctahedronGeometry(0.13), i % 2 ? pal.ring : 0xd9a441,
        Math.cos(a) * 3.1, 0.22, Math.sin(a) * 3.1);
      d.scale.y = 0.45;
      scene.add(d);
    }

    const props = buildProps(arena, pal);
    scene.add(props);
    const hero = buildAdventurer();
    hero.group.position.set(-2.15, 0.15, 0.35);
    hero.group.rotation.y = 0.62;
    scene.add(hero.group);
    const boss = buildBoss();
    boss.group.position.set(2.15, 0.15, -0.15);
    boss.group.rotation.y = -0.55;
    scene.add(boss.group);

    // partikel burst (Points sekali pakai)
    type Burst = { points: THREE.Points; vel: Float32Array; age: number; life: number };
    const bursts: Burst[] = [];
    const spriteTex = (() => {
      const c = document.createElement("canvas");
      c.width = c.height = 64;
      const ctx = c.getContext("2d")!;
      const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
      grad.addColorStop(0, "rgba(255,255,255,1)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 64, 64);
      return new THREE.CanvasTexture(c);
    })();
    function burst(pos: THREE.Vector3, count: number, colors: number[]) {
      const geo = new THREE.BufferGeometry();
      const p = new Float32Array(count * 3);
      const col = new Float32Array(count * 3);
      const vel = new Float32Array(count * 3);
      const tmp = new THREE.Color();
      for (let i = 0; i < count; i++) {
        p.set([pos.x, pos.y, pos.z], i * 3);
        tmp.setHex(colors[i % colors.length]);
        col.set([tmp.r, tmp.g, tmp.b], i * 3);
        const th = Math.random() * Math.PI * 2;
        const sp = 1.6 + Math.random() * 2;
        vel.set([Math.cos(th) * sp, 2 + Math.random() * 2.2, Math.sin(th) * sp], i * 3);
      }
      geo.setAttribute("position", new THREE.BufferAttribute(p, 3));
      geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
      const points = new THREE.Points(
        geo,
        new THREE.PointsMaterial({
          size: 0.18, map: spriteTex, vertexColors: true, transparent: true,
          depthWrite: false,
        }),
      );
      scene.add(points);
      bursts.push({ points, vel, age: 0, life: 0.95 });
    }

    const slash = mesh(new THREE.TorusGeometry(0.85, 0.07, 8, 24, Math.PI * 1.2), 0xd9a441,
      1.55, 1.9, 0.45, { emissive: 0xd9a441, emissiveIntensity: 0.8, transparent: true, opacity: 0 });
    slash.castShadow = false;
    scene.add(slash);
    const rock = mesh(new THREE.DodecahedronGeometry(0.3), 0x6b5d4f, 0, -5, 0);
    rock.visible = false;
    scene.add(rock);

    // orbit seret
    let yaw = 0, pitch = 0, dragging = false, lastX = 0, lastY = 0;
    const el = renderer.domElement;
    const onDown = (e: PointerEvent) => { dragging = true; lastX = e.clientX; lastY = e.clientY; };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      yaw = THREE.MathUtils.clamp(yaw + (e.clientX - lastX) * 0.005, -0.55, 0.55);
      pitch = THREE.MathUtils.clamp(pitch + (e.clientY - lastY) * 0.003, -0.16, 0.3);
      lastX = e.clientX; lastY = e.clientY;
    };
    const onUp = () => { dragging = false; };
    const onDbl = () => { yaw = 0; pitch = 0; };
    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    el.addEventListener("dblclick", onDbl);

    const resize = () => {
      const w = mount.clientWidth || 1;
      const h = mount.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = camera.aspect < 0.95 ? 52 : camera.aspect < 1.5 ? 48 : 46;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(mount);

    let raf = 0;
    let last = performance.now();
    let seenFxId = fxRef.current?.id ?? 0;
    let anim: { kind: string; t: number; hit: boolean } | null = null;
    const clockStart = last;
    const heroBase = hero.group.position.clone();
    const bossBase = boss.group.position.clone();

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (document.hidden) return;
      const t = (now - clockStart) / 1000;

      if (fxRef.current && fxRef.current.id !== seenFxId) {
        seenFxId = fxRef.current.id;
        anim = { kind: fxRef.current.kind, t: 0, hit: false };
      }

      // idle
      hero.group.position.y = heroBase.y + (reduced ? 0 : Math.sin(t * 2.1 * Math.PI) * 0.045);
      hero.armL.rotation.x = reduced ? 0 : Math.sin(t * 2.1 * Math.PI) * 0.18;
      const breathe = reduced ? 1 : 1 + Math.sin(t * 1.5 * Math.PI) * 0.02;
      boss.group.scale.set(1, breathe, 1);
      boss.core.rotation.y += dt * 1.6;
      boss.core.position.y = 1.82 + (reduced ? 0 : Math.sin(t * 2.4) * 0.06);
      for (const f of (props.userData.flags as THREE.Group[]) ?? []) {
        const cloth = f.userData.cloth as THREE.Mesh | undefined;
        if (cloth && !reduced) cloth.rotation.y = Math.sin(t * 3 + f.position.x) * 0.35;
      }
      props.traverse((o) => {
        if (o.userData.boat && !reduced) o.rotation.z = Math.sin(t * 1.4 + o.position.x) * 0.05;
      });

      // reset pose serangan
      hero.group.position.x = heroBase.x;
      hero.group.position.z = heroBase.z;
      hero.armR.rotation.z = -0.5;
      hero.armR.rotation.x = 0;
      boss.group.position.x = bossBase.x;
      boss.group.rotation.z = 0;
      boss.group.position.y = bossBase.y;
      let camShift = new THREE.Vector3();
      let shake = 0;

      if (anim) {
        anim.t += dt;
        const a = anim;
        if (a.kind === "correct" || a.kind === "win") {
          const k = Math.min(a.t / 1.05, 1);
          const dash = Math.sin(k * Math.PI);
          hero.group.position.x = heroBase.x + dash * 1.85;
          hero.group.position.y += dash * 0.42;
          hero.armR.rotation.z = a.t < 0.34 ? -0.5 - (a.t / 0.34) * 1.9
            : a.t < 0.56 ? -2.4 + ((a.t - 0.34) / 0.22) * 2.6 : 0.2;
          camShift.set(0.75 * dash, 0.15 * dash, -0.85 * dash);
          if (!a.hit && a.t >= 0.5) {
            a.hit = true;
            burst(new THREE.Vector3(1.7, 1.9, 0.3), 48, [0xd9a441, 0xfff3d6, 0xffffff, 0xc2502e]);
            (slash.material as THREE.MeshStandardMaterial).opacity = 0.95;
            slash.rotation.z = 0.6;
          }
          if (a.hit && a.t < 1.1) {
            const s = Math.sin(Math.min((a.t - 0.5) / 0.4, 1) * Math.PI);
            boss.group.position.x = bossBase.x + s * 0.22;
            boss.group.scale.y *= 1 - s * 0.08;
            shake = reduced ? 0 : 0.16 * s;
            const m = slash.material as THREE.MeshStandardMaterial;
            m.opacity = Math.max(0, 0.95 - (a.t - 0.5) * 1.8);
            slash.rotation.z += dt * 6;
          }
          if (a.kind === "win" && a.t > 1.25) {
            const wk = Math.min((a.t - 1.25) / 0.9, 1);
            boss.group.rotation.z = wk * 1.25;
            boss.group.position.y = bossBase.y - wk * 0.55;
            hero.group.position.y += Math.abs(Math.sin((a.t - 1.25) * 6)) * 0.35;
            hero.armR.rotation.z = -2.6;
            if (!a.hit || a.t > 1.3 && !(a as { celebrated?: boolean }).celebrated) {
              (a as { celebrated?: boolean }).celebrated = true;
              burst(new THREE.Vector3(2.15, 2.4, 0), 90, [0xd9a441, 0xc2502e, 0x14665f, 0xfff3d6, 0xe8a33d]);
            }
          }
          if (a.t > (a.kind === "win" ? 3.4 : 1.25)) anim = null;
        } else {
          // salah: bos menerjang + lempar batu
          const k = Math.min(a.t / 1.15, 1);
          const lunge = Math.sin(k * Math.PI);
          boss.group.position.x = bossBase.x - lunge * 0.95;
          boss.arms[0].rotation.z = 0.22 + lunge * 1.6;
          camShift.set(-0.55 * lunge, 0.1 * lunge, -0.6 * lunge);
          if (a.t > 0.45 && a.t < 0.95) {
            const rk = (a.t - 0.45) / 0.42;
            rock.visible = true;
            rock.position.set(
              THREE.MathUtils.lerp(1.2, -1.9, rk),
              2.2 + Math.sin(rk * Math.PI) * 0.7 - rk * 0.9,
              THREE.MathUtils.lerp(0, 0.35, rk),
            );
            rock.rotation.x += dt * 9;
            rock.rotation.y += dt * 7;
          }
          if (!a.hit && a.t >= 0.87) {
            a.hit = true;
            rock.visible = false;
            burst(new THREE.Vector3(-1.9, 1.6, 0.35), 40, [0x857463, 0xd9a441, 0xfff3d6, 0xc2502e]);
          }
          if (a.hit && a.t < 1.5) {
            const s = Math.sin(Math.min((a.t - 0.87) / 0.4, 1) * Math.PI);
            hero.group.position.x = heroBase.x - s * 0.3;
            hero.group.scale.y = 1.14 * (1 - s * 0.07);
            shake = reduced ? 0 : 0.2 * s;
          } else hero.group.scale.y = 1.14;
          if (a.t > 1.5) { anim = null; rock.visible = false; boss.arms[0].rotation.z = 0.22; }
        }
      }

      // partikel
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.age += dt;
        const pos = b.points.geometry.getAttribute("position") as THREE.BufferAttribute;
        for (let j = 0; j < pos.count; j++) {
          b.vel[j * 3 + 1] -= 5.5 * dt;
          pos.setXYZ(j,
            pos.getX(j) + b.vel[j * 3] * dt,
            pos.getY(j) + b.vel[j * 3 + 1] * dt,
            pos.getZ(j) + b.vel[j * 3 + 2] * dt);
        }
        pos.needsUpdate = true;
        (b.points.material as THREE.PointsMaterial).opacity = Math.max(0, 1 - b.age / b.life);
        if (b.age > b.life) {
          scene.remove(b.points);
          b.points.geometry.dispose();
          (b.points.material as THREE.Material).dispose();
          bursts.splice(i, 1);
        }
      }

      // kamera: orbit + sway + shift serangan + shake
      const aspect = camera.aspect;
      const base = aspect < 0.95 ? new THREE.Vector3(0, 3.1, 10.6)
        : aspect < 1.5 ? new THREE.Vector3(0, 2.9, 9.2) : new THREE.Vector3(0, 2.7, 8.2);
      const sway = reduced ? 0 : Math.sin(t * 0.55 * Math.PI * 2) * 0.06;
      const dist = base.z;
      camera.position.set(
        Math.sin(yaw) * dist + camShift.x + (shake ? (Math.random() - 0.5) * shake : 0),
        base.y + pitch * 3 + sway + camShift.y + (shake ? (Math.random() - 0.5) * shake : 0),
        Math.cos(yaw) * dist + camShift.z,
      );
      camera.lookAt(0, 1.78, 0);
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      el.removeEventListener("dblclick", onDbl);
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh || o instanceof THREE.Points) {
          o.geometry.dispose();
          const m = o.material as THREE.Material | THREE.Material[];
          (Array.isArray(m) ? m : [m]).forEach((x) => x.dispose());
        }
      });
      spriteTex.dispose();
      renderer.dispose();
      el.remove();
    };
  }, [arena]);

  const hpPct = Math.max(0, Math.min(100, (playerHp / Math.max(playerMax, 1)) * 100));
  const bossPct = Math.max(0, Math.min(100, (enemyHp / Math.max(enemyMax, 1)) * 100));
  const comboText =
    fx?.kind === "win"
      ? "BOS TUMBANG! Gerbang SKD terbuka — +120 XP untukmu."
      : fx?.kind === "correct"
        ? `Kombo ×${fx.combo}! HP bos tersisa ${Math.max(enemyHp, 0)}.`
        : fx?.kind === "wrong"
          ? `Kombo terputus. HP-mu tersisa ${Math.max(playerHp, 0)} — tetap semangat!`
          : combo > 0
            ? `Kombo ×${combo} — teruskan seranganmu!`
            : "Kombo ×0 — jawab benar untuk mulai menyerang!";

  return (
    <div className="b3d-stage" data-testid="battle3d-stage">
      <div ref={mountRef} className="b3d-mount" />
      {failed && (
        <div className="b3d-fallback">
          Arena 3D tidak termuat di perangkat ini — battle tetap bisa dimainkan lewat soal di bawah.
        </div>
      )}
      <div className="b3d-hud">
        <div className="b3d-plate">
          <b>Kamu · Lv.{playerLevel}</b>
          <div className="b3d-bar"><i style={{ width: `${hpPct}%`, background: "var(--b)" }} /></div>
          <span>HP {Math.max(playerHp, 0)}/{playerMax}</span>
        </div>
        <div className="b3d-vs">VS</div>
        <div className="b3d-plate right">
          <b>{bossName}</b>
          <div className="b3d-bar"><i style={{ width: `${bossPct}%`, background: "var(--a)" }} /></div>
          <span>HP Bos {Math.max(enemyHp, 0)}/{enemyMax}</span>
        </div>
      </div>
      {fx && fx.damage > 0 && (
        <div
          key={fx.id}
          className={`b3d-dmg ${fx.kind === "wrong" ? "left" : "right"}`}
          aria-hidden="true"
        >
          -{fx.damage}
          {fx.kind !== "wrong" && fx.combo >= 2 && <small>Kombo ×{fx.combo}!</small>}
        </div>
      )}
      {fx?.kind === "win" && <div className="b3d-winword">BOS TUMBANG!</div>}
      {stamp && (
        <div className="b3d-stamp" aria-hidden="true">
          BOS TUMBANG
          <small>Gerbang SKD · +120 XP</small>
        </div>
      )}
      <div className="b3d-combo">{comboText}</div>
      <div className="b3d-drag">Seret arena untuk mengintip sudut lain</div>
      <style>{`
        .b3d-stage { position: relative; height: 440px; border-radius: var(--radius); overflow: hidden;
          border: 1.5px dashed var(--line); background: #f3dfae; box-shadow: var(--shadow-card); }
        .b3d-mount { position: absolute; inset: 0; }
        .b3d-fallback { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
          text-align: center; padding: 24px; color: var(--muted); font-weight: 700; background: var(--panel2); }
        .b3d-hud { position: absolute; top: 12px; left: 12px; right: 12px; z-index: 3;
          display: flex; align-items: flex-start; gap: 10px; pointer-events: none; }
        .b3d-plate { flex: 1; min-width: 0; background: rgba(255,248,233,.92); border: 1.5px solid var(--line);
          border-radius: var(--plate); padding: 8px 12px; color: #33241a; }
        .b3d-plate.right { text-align: right; }
        .b3d-plate b { font-family: var(--font-display); font-size: .95rem; display: block;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .b3d-plate span { font-size: .72rem; font-weight: 800; color: var(--muted); }
        .b3d-bar { height: 15px; border-radius: var(--pill); background: rgba(51,36,26,.14);
          overflow: hidden; margin: 5px 0 3px; }
        .b3d-bar i { display: block; height: 100%; border-radius: var(--pill); transition: width .5s ease; }
        .b3d-vs { flex: none; width: 54px; height: 54px; border-radius: 50%; background: var(--a);
          color: var(--on-a); font-family: var(--font-display); font-weight: 900; font-size: 1.15rem;
          display: flex; align-items: center; justify-content: center; border: 2.5px dashed rgba(255,248,233,.75);
          box-shadow: var(--shadow-card); }
        .b3d-combo { position: absolute; left: 50%; bottom: 14px; transform: translateX(-50%); z-index: 3;
          background: #33241a; color: #fff8e9; font-weight: 800; font-size: .82rem; text-align: center;
          padding: 8px 16px; border-radius: var(--pill); max-width: calc(100% - 24px); pointer-events: none; }
        .b3d-drag { position: absolute; right: 14px; bottom: 56px; z-index: 3; font-size: .7rem;
          font-weight: 700; color: rgba(51,36,26,.62); pointer-events: none; }
        .b3d-dmg { position: absolute; top: 26%; z-index: 4; font-family: var(--font-display);
          font-weight: 900; font-size: 2.1rem; color: var(--a); pointer-events: none;
          text-shadow: 0 2px 0 rgba(255,248,233,.85); animation: b3dDmg 1.4s ease forwards; }
        .b3d-dmg.right { left: 66%; } .b3d-dmg.left { left: 20%; }
        .b3d-dmg small { display: block; font-size: 1rem; color: var(--b); }
        @keyframes b3dDmg { 0% { opacity: 0; transform: translateY(14px) scale(.8); }
          18% { opacity: 1; transform: translateY(0) scale(1.08); }
          100% { opacity: 0; transform: translateY(-72px) scale(1); } }
        .b3d-winword { position: absolute; inset: 0; z-index: 4; display: flex; align-items: center;
          justify-content: center; font-family: var(--font-display); font-weight: 900;
          font-size: clamp(2rem, 7vw, 3.4rem); color: var(--a); pointer-events: none;
          text-shadow: 0 3px 0 rgba(255,248,233,.9); animation: b3dWin .6s ease; }
        @keyframes b3dWin { from { transform: scale(.6); opacity: 0; } to { transform: scale(1); opacity: 1; } }
        .b3d-stamp { position: absolute; left: 50%; top: 46%; z-index: 5; width: 192px; height: 192px;
          margin: -96px 0 0 -96px; border: 5px solid var(--a); outline: 2.5px dashed var(--a);
          outline-offset: -14px; border-radius: 50%; color: var(--a); display: flex; flex-direction: column;
          align-items: center; justify-content: center; text-align: center; font-family: var(--font-display);
          font-weight: 900; font-size: 1.35rem; line-height: 1.15; pointer-events: none;
          background: rgba(255,248,233,.28); animation: b3dSlam .6s cubic-bezier(.2,1.6,.35,1) forwards; }
        .b3d-stamp small { font-family: var(--font-body); font-size: .78rem; font-weight: 800; margin-top: 6px; }
        @keyframes b3dSlam { from { transform: scale(2.6) rotate(4deg); opacity: 0; }
          to { transform: scale(1) rotate(-9deg); opacity: 1; } }
        @media (max-width: 640px) {
          .b3d-stage { height: 380px; }
          .b3d-drag { display: none; }
          .b3d-vs { width: 44px; height: 44px; font-size: 1rem; }
          .b3d-stamp { width: 152px; height: 152px; margin: -76px 0 0 -76px; font-size: 1.1rem; }
          .b3d-plate b { font-size: .82rem; }
        }
        @media (prefers-reduced-motion: reduce) {
          .b3d-dmg, .b3d-winword, .b3d-stamp { animation-duration: .01s; }
          .b3d-bar i { transition: none; }
        }
      `}</style>
    </div>
  );
}
