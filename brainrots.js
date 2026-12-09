import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const BRAINROTS = [
  // 11 Comunes
  { id: "nugget", name: "Nugget Novato", emoji: "🍗", chance: 2, tier: "Común", color: "#d97706", reward: 2, income: 1 },
  { id: "capy", name: "Capibara Dormido", emoji: "🦫", chance: 4, tier: "Común", color: "#92400e", reward: 3, income: 1 },
  { id: "taco", name: "Pancho el Taco", emoji: "🌮", chance: 6, tier: "Común", color: "#eab308", reward: 4, income: 2 },
  { id: "rat", name: "Rata de Ohio", emoji: "🐀", chance: 8, tier: "Común", color: "#94a3b8", reward: 6, income: 3 },
  { id: "pigeon", name: "Paloma Táctica", emoji: "🕊️", chance: 12, tier: "Común", color: "#cbd5e1", reward: 8, income: 4 },
  { id: "frog", name: "Rana Chill", emoji: "🐸", chance: 15, tier: "Común", color: "#22c55e", reward: 12, income: 6 },
  { id: "helmetchicken", name: "Pollo con Casco", emoji: "🐔", chance: 20, tier: "Común", color: "#fef08a", reward: 16, income: 8 },
  { id: "toast", name: "Tostada Loca", emoji: "🍞", chance: 25, tier: "Común", color: "#f59e0b", reward: 22, income: 11 },
  { id: "papaya", name: "Papa Frita Rebelde", emoji: "🍟", chance: 10, tier: "Común", color: "#fbbf24", reward: 7, income: 3 },
  { id: "cactusboy", name: "Cactus con Sombrero", emoji: "🌵", chance: 18, tier: "Común", color: "#16a34a", reward: 14, income: 7 },
  { id: "snail", name: "Caracol Turbo", emoji: "🐌", chance: 30, tier: "Común", color: "#f97316", reward: 26, income: 13 },
  { id: "oldshoe", name: "Zapato Viejo", emoji: "👟", chance: 12, tier: "Común", color: "#a16207", reward: 9, income: 4 },
  { id: "crushedcan", name: "Lata Aplastada", emoji: "🥫", chance: 22, tier: "Común", color: "#9ca3af", reward: 18, income: 9 },
  { id: "dirtySock", name: "Calcetín Perdido", emoji: "🧦", chance: 35, tier: "Común", color: "#e5e7eb", reward: 30, income: 15 },
  { id: "boringrock", name: "Piedra Aburrida", emoji: "🪨", chance: 45, tier: "Común", color: "#6b7280", reward: 42, income: 21 },

  // 15 No Comunes
  { id: "mewing", name: "Gato Mewing", emoji: "😼", chance: 50, tier: "No Común", color: "#38bdf8", reward: 32, income: 16 },
  { id: "duck", name: "Pato Sigma", emoji: "🦆", chance: 90, tier: "No Común", color: "#facc15", reward: 48, income: 24 },
  { id: "ninja_raccoon", name: "Mapache Ninja", emoji: "🦝", chance: 120, tier: "No Común", color: "#64748b", reward: 68, income: 34 },
  { id: "skibidi", name: "Tostadora Skibidi", emoji: "📺", chance: 150, tier: "No Común", color: "#2dd4bf", reward: 96, income: 48 },
  { id: "doge", name: "Doge Flotante", emoji: "🐕", chance: 250, tier: "No Común", color: "#fbbf24", reward: 130, income: 65 },
  { id: "axolotl", name: "Ajolote Hacker", emoji: "🦎", chance: 300, tier: "No Común", color: "#f472b6", reward: 176, income: 88 },
  { id: "turboturtle", name: "Tortuga Turbo", emoji: "🐢", chance: 350, tier: "No Común", color: "#10b981", reward: 230, income: 115 },
  { id: "ninja", name: "Hamster Ninja", emoji: "🐹", chance: 400, tier: "No Común", color: "#60a5fa", reward: 300, income: 150 },
  { id: "astrocapy", name: "Capibara Astronauta", emoji: "🧑‍🚀", chance: 70, tier: "No Común", color: "#e2e8f0", reward: 40, income: 20 },
  { id: "samuraicat", name: "Gato Samurai", emoji: "⚔️", chance: 180, tier: "No Común", color: "#ef4444", reward: 112, income: 56 },
  { id: "gamerfrog", name: "Rana Gamer RGB", emoji: "🎧", chance: 480, tier: "No Común", color: "#10b981", reward: 360, income: 180 },
  { id: "brokenumbrella", name: "Paraguas Roto", emoji: "☂️", chance: 95, tier: "No Común", color: "#0ea5e9", reward: 65, income: 32 },
  { id: "burnttoast", name: "Tostada Quemada", emoji: "🥇", chance: 210, tier: "No Común", color: "#78350f", reward: 140, income: 70 },
  { id: "flatball", name: "Pelota Ponchada", emoji: "⚽", chance: 360, tier: "No Común", color: "#cbd5e1", reward: 270, income: 135 },
  { id: "emptymug", name: "Taza Vacía", emoji: "☕", chance: 520, tier: "No Común", color: "#f1f5f9", reward: 410, income: 205 },

  // 15 Raros
  { id: "rizz", name: "Mago del Rizz", emoji: "🧙", chance: 650, tier: "Raro", color: "#a855f7", reward: 440, income: 220 },
  { id: "banana", name: "Banana Glitch", emoji: "🍌", chance: 1000, tier: "Raro", color: "#fde047", reward: 640, income: 320 },
  { id: "djoctopus", name: "Pulpo DJ", emoji: "🐙", chance: 1200, tier: "Raro", color: "#d946ef", reward: 900, income: 450 },
  { id: "penguin", name: "Pingüino Turbo", emoji: "🐧", chance: 1500, tier: "Raro", color: "#3b82f6", reward: 1240, income: 620 },
  { id: "slime", name: "Slime Cósmico", emoji: "👾", chance: 2000, tier: "Raro", color: "#ec4899", reward: 1700, income: 850 },
  { id: "kingrat", name: "Rey Rata Dorada", emoji: "👑", chance: 2500, tier: "Raro", color: "#facc15", reward: 2300, income: 1150 },
  { id: "galaxywolf", name: "Lobo Galáctico", emoji: "🐺", chance: 2800, tier: "Raro", color: "#6366f1", reward: 3100, income: 1550 },
  { id: "shark", name: "Tiburón con Tenis", emoji: "🦈", chance: 3000, tier: "Raro", color: "#0284c7", reward: 4200, income: 2100 },
  { id: "cybershark", name: "Tiburón Cibernético", emoji: "🦾", chance: 800, tier: "Raro", color: "#06b6d4", reward: 540, income: 270 },
  { id: "goldenchicken", name: "Pollo Dorado Supremo", emoji: "🐓", chance: 1750, tier: "Raro", color: "#facc15", reward: 1460, income: 730 },
  { id: "phantomfox", name: "Zorro Fantasma", emoji: "🦊", chance: 3400, tier: "Raro", color: "#818cf8", reward: 4900, income: 2450 },
  { id: "rustybucket", name: "Cubeta Oxidada", emoji: "🪣", chance: 950, tier: "Raro", color: "#b45309", reward: 680, income: 340 },
  { id: "meltedcone", name: "Helado Derretido", emoji: "🍦", chance: 1950, tier: "Raro", color: "#fbcfe8", reward: 1750, income: 875 },
  { id: "squarewheel", name: "Rueda Cuadrada", emoji: "⬛", chance: 3800, tier: "Raro", color: "#1f2937", reward: 5400, income: 2700 },
  { id: "brokentv", name: "Tele Sin Señal", emoji: "📼", chance: 4900, tier: "Raro", color: "#475569", reward: 7900, income: 3950 },

  // 12 Épicos
  { id: "neondragon", name: "Dragón de Neón", emoji: "🐉", chance: 4500, tier: "Épico", color: "#fb7185", reward: 6000, income: 3000 },
  { id: "lavaphoenix", name: "Fénix de Lava", emoji: "🔥", chance: 5500, tier: "Épico", color: "#f97316", reward: 8600, income: 4300 },
  { id: "celestialcapy", name: "Capibara Celestial", emoji: "✨", chance: 7000, tier: "Épico", color: "#fde047", reward: 12000, income: 6000 },
  { id: "diamondgolem", name: "Golem de Diamante", emoji: "💎", chance: 8000, tier: "Épico", color: "#22d3ee", reward: 17000, income: 8500 },
  { id: "cyberunicorn", name: "Unicornio Cyber", emoji: "🦄", chance: 10000, tier: "Épico", color: "#e879f9", reward: 24000, income: 12000 },
  { id: "capyemperor", name: "Emperador Capibara", emoji: "🫅", chance: 15000, tier: "Épico", color: "#facc15", reward: 33000, income: 16500 },
  { id: "stellardragon", name: "Dragón Estelar", emoji: "🌠", chance: 6200, tier: "Épico", color: "#c084fc", reward: 10200, income: 5100 },
  { id: "mechagolem", name: "Golem Mecha", emoji: "🤖", chance: 9000, tier: "Épico", color: "#38bdf8", reward: 20500, income: 10250 },
  { id: "shadowemperor", name: "Emperador Sombrío", emoji: "🌑", chance: 18000, tier: "Épico", color: "#a855f7", reward: 39000, income: 19500 },
  { id: "neonphoenix", name: "Fénix Neón", emoji: "🦚", chance: 7500, tier: "Épico", color: "#22d3ee", reward: 13500, income: 6750 },
  { id: "crystalhydra", name: "Hidra de Cristal", emoji: "❄️", chance: 13500, tier: "Épico", color: "#67e8f9", reward: 28000, income: 14000 },
  { id: "thunderknight", name: "Caballero Relámpago", emoji: "⚡", chance: 24000, tier: "Épico", color: "#fde047", reward: 52000, income: 26000 },

  // 9 Míticos
  { id: "abyssalkraken", name: "Kraken Abisal", emoji: "🦑", chance: 25000, tier: "Mítico", color: "#f43f5e", reward: 48000, income: 24000 },
  { id: "timetitan", name: "Titán del Tiempo", emoji: "⏳", chance: 50000, tier: "Mítico", color: "#fbbf24", reward: 72000, income: 36000 },
  { id: "cosmicphoenix", name: "Fénix Cósmico", emoji: "🌌", chance: 90000, tier: "Mítico", color: "#818cf8", reward: 108000, income: 54000 },
  { id: "voiddragon", name: "Dragón del Vacío", emoji: "🐲", chance: 150000, tier: "Mítico", color: "#7c3aed", reward: 160000, income: 80000 },
  { id: "chronoleviathan", name: "Leviatán Cronos", emoji: "🐋", chance: 70000, tier: "Mítico", color: "#14b8a6", reward: 90000, income: 45000 },
  { id: "solarseraph", name: "Serafín Solar", emoji: "☀️", chance: 185000, tier: "Mítico", color: "#fb923c", reward: 195000, income: 97500 },
  { id: "galaxytitan", name: "Titán Galáctico", emoji: "☄️", chance: 95000, tier: "Mítico", color: "#60a5fa", reward: 125000, income: 62500 },
  { id: "infernooverlord", name: "Señor del Inframundo", emoji: "😈", chance: 210000, tier: "Mítico", color: "#ef4444", reward: 240000, income: 120000 },
  { id: "celestialdragon", name: "Dragón Celestial Supremo", emoji: "🌟", chance: 390000, tier: "Mítico", color: "#fde047", reward: 360000, income: 180000 },

  // 6 Secretos
  { id: "matrixcat", name: "Gato Matrix Glitch", emoji: "🐈‍⬛", chance: 250000, tier: "Secreto", color: "#00f0ff", reward: 250000, income: 125000 },
  { id: "omnicapy", name: "Rey Capibara Omnipotente", emoji: "🔱", chance: 400000, tier: "Secreto", color: "#00f0ff", reward: 390000, income: 195000 },
  { id: "orbcreator", name: "El Creador de Orbes", emoji: "👁️", chance: 600000, tier: "Secreto", color: "#00f0ff", reward: 600000, income: 300000 },
  { id: "chaosking", name: "Rey del Caos Absoluto", emoji: "👁️‍🗨️", chance: 800000, tier: "Secreto", color: "#00f0ff", reward: 850000, income: 425000 },
  { id: "omegavortex", name: "Vórtice Omega", emoji: "🌀", chance: 620000, tier: "Secreto", color: "#00f0ff", reward: 690000, income: 345000 },
  { id: "eternalarchitect", name: "Arquitecto Eterno", emoji: "🏛️", chance: 800000, tier: "Secreto", color: "#00f0ff", reward: 920000, income: 460000 },

  // 4 Comunes nuevos
  { id: "blueberryblob", name: "Blob de Arándano", emoji: "🫐", chance: 28, tier: "Común", color: "#6366f1", reward: 24, income: 12 },
  { id: "cheesemouse", name: "Ratón Quesero", emoji: "🧀", chance: 38, tier: "Común", color: "#facc15", reward: 34, income: 17 },
  { id: "sleepycloud", name: "Nube Dormilona", emoji: "☁️", chance: 42, tier: "Común", color: "#e0f2fe", reward: 38, income: 19 },
  { id: "tinycoconut", name: "Coco Bailarín", emoji: "🥥", chance: 48, tier: "Común", color: "#a16207", reward: 46, income: 23 },

  // 4 No Comunes nuevos
  { id: "bubblejelly", name: "Medusa Burbujeante", emoji: "🪼", chance: 600, tier: "No Común", color: "#c084fc", reward: 480, income: 240 },
  { id: "robobee", name: "Abeja Robótica", emoji: "🐝", chance: 700, tier: "No Común", color: "#facc15", reward: 600, income: 300 },
  { id: "pancakepup", name: "Cachorro Panqueque", emoji: "🥞", chance: 850, tier: "No Común", color: "#fb923c", reward: 760, income: 380 },
  { id: "moonmoth", name: "Polilla Lunar", emoji: "🦋", chance: 950, tier: "No Común", color: "#818cf8", reward: 920, income: 460 },

  // 4 Raros nuevos
  { id: "coralwyrm", name: "Dragón de Coral", emoji: "🪸", chance: 5200, tier: "Raro", color: "#fb7185", reward: 8500, income: 4250 },
  { id: "clockworkowl", name: "Búho Mecánico", emoji: "🦉", chance: 5800, tier: "Raro", color: "#c084fc", reward: 9800, income: 4900 },
  { id: "stormram", name: "Carnero de Tormenta", emoji: "🐏", chance: 6400, tier: "Raro", color: "#38bdf8", reward: 11200, income: 5600 },
  { id: "crystalfox", name: "Zorro de Cristal", emoji: "🧊", chance: 6900, tier: "Raro", color: "#67e8f9", reward: 12800, income: 6400 },

  // 3 Épicos nuevos
  { id: "aurorastag", name: "Ciervo de Aurora", emoji: "🦌", chance: 30000, tier: "Épico", color: "#34d399", reward: 65000, income: 32500 },
  { id: "tidecolossus", name: "Coloso de la Marea", emoji: "🌊", chance: 36000, tier: "Épico", color: "#0ea5e9", reward: 78000, income: 39000 },
  { id: "starglassgolem", name: "Gólem de Vidrio Estelar", emoji: "🔷", chance: 42000, tier: "Épico", color: "#e879f9", reward: 92000, income: 46000 },

  // 3 Míticos nuevos
  { id: "eclipsehydra", name: "Hidra del Eclipse", emoji: "🌘", chance: 260000, tier: "Mítico", color: "#a855f7", reward: 480000, income: 240000 },
  { id: "timelessphoenix", name: "Fénix Atemporal", emoji: "♾️", chance: 320000, tier: "Mítico", color: "#e879f9", reward: 620000, income: 310000 },
  { id: "nebulaempress", name: "Emperatriz de la Nebulosa", emoji: "💫", chance: 380000, tier: "Mítico", color: "#c084fc", reward: 760000, income: 380000 },

  // 2 Secretos nuevos
  { id: "prismsovereign", name: "Soberano Prisma", emoji: "💠", chance: 700000, tier: "Secreto", color: "#67e8f9", reward: 1000000, income: 500000 },
  { id: "infinityoracle", name: "Oráculo del Infinito", emoji: "🔮", chance: 800000, tier: "Secreto", color: "#f0abfc", reward: 1200000, income: 600000 }
];

const TIER_LUCK_EXP = { 'Común': -2.6, 'No Común': -0.7, 'Raro': 0.5, 'Épico': 0.9, 'Mítico': 1.15, 'Secreto': 1.35 };

export function rollBrainrot(luckMultiplier = 1, options = {}) {
  const secretLuckMult = Number.isFinite(options.secretLuckMult) && options.secretLuckMult > 1 ? options.secretLuckMult : 1;
  const luckFor = brainrot => brainrot.tier === 'Secreto' ? luckMultiplier * secretLuckMult : luckMultiplier;
  const sorted = [...BRAINROTS].sort((a, b) => b.chance - a.chance);
  for (const b of sorted) {
    const tierExp = TIER_LUCK_EXP[b.tier] ?? 1;
    const effectiveChance = Math.max(1, b.chance / Math.pow(luckFor(b), tierExp));
    if (Math.random() * effectiveChance < 1) return b;
  }
  let totalWeight = 0;
  const weights = sorted.map(b => {
    const weight = 1 / Math.max(1, b.chance / Math.pow(luckFor(b), TIER_LUCK_EXP[b.tier] ?? 1));
    totalWeight += weight;
    return weight;
  });
  let cursor = Math.random() * totalWeight;
  for (let index = 0; index < sorted.length; index++) {
    cursor -= weights[index];
    if (cursor <= 0) return sorted[index];
  }
  return sorted[sorted.length - 1];
}

export function getBrainrot(id) {
  return BRAINROTS.find(b => b.id === id) || BRAINROTS[0];
}

// --- FÁBRICA DETALLADA DE MODELOS 3D ---
export const MUTATION_COLORS = {
  cosmic: 0xa855f7,
  solar: 0xf97316,
  taco: 0xef4444,
  dorado: 0xffd700,
  electrico: 0xfacc15,
  diamante: 0x67e8f9,
  arcoiris: 0xf472b6,
  glitch: 0x22c55e,
  eclipse: 0x7c3aed,
  pizza: 0xfb923c
};

const UB = new THREE.BoxGeometry(1, 1, 1);
const US = new THREE.SphereGeometry(1, 10, 8);
const UC = new THREE.ConeGeometry(1, 1, 6);
const UT = new THREE.TorusGeometry(1, 0.1, 8, 24);
const UTC = new THREE.CylinderGeometry(1, 1, 1, 12);
[UB, US, UC, UT, UTC].forEach(geo => { geo.userData.shared = true; });

function mergeStaticPieces(group) {
  const meshes = group.children.filter(child => child.isMesh);
  if (meshes.length < 3) return;
  const signatureOf = material => [
    material.type,
    material.color?.getHexString() ?? '-',
    material.emissive?.getHexString() ?? '-',
    material.emissiveIntensity ?? '-',
    material.metalness ?? '-',
    material.roughness ?? '-',
    material.transparent ? material.opacity.toFixed(2) : '1',
    material.blending ?? '-',
    material.side ?? '-',
    material.depthWrite ?? '-'
  ].join('|');
  const groups = new Map();
  for (const mesh of meshes) {
    const material = mesh.material;
    if (!material || Array.isArray(material)) return;
    const signature = signatureOf(material);
    if (!groups.has(signature)) groups.set(signature, { material, entries: [] });
    groups.get(signature).entries.push(mesh);
  }
  let mergedAny = false;
  const kept = [];
  for (const { material, entries } of groups.values()) {
    if (entries.length < 2) { kept.push(...entries); continue; }
    let geometries = [];
    try {
      geometries = entries.map(entry => {
        entry.updateMatrix();
        let geo = entry.geometry.clone().applyMatrix4(entry.matrix);
        if (geo.index) {
          const flat = geo.toNonIndexed();
          geo.dispose();
          geo = flat;
        }
        return geo;
      });
      const merged = mergeGeometries(geometries, false);
      if (!merged) throw new Error('fusion nula');
      geometries.forEach(geo => geo.dispose());
      const mergedMesh = new THREE.Mesh(merged, material);
      mergedMesh.castShadow = true;
      mergedAny = true;
      kept.push(mergedMesh);
    } catch {
      geometries.forEach(geo => geo.dispose());
      kept.push(...entries);
    }
  }
  if (!mergedAny) return;
  const keptSet = new Set(kept);
  for (const mesh of meshes) {
    group.remove(mesh);
    if (!keptSet.has(mesh) && !mesh.geometry.userData?.shared) mesh.geometry.dispose();
  }
  for (const mesh of kept) if (!mesh.parent) group.add(mesh);
}

export function buildBrainrotModel(brainrot, golden = false, mutation = null, mutations = null) {
  const g = new THREE.Group();
  const tierCfg = {
    'Común': { ei: 0.25, m: 0.25, r: 0.45 }, 'No Común': { ei: 0.35, m: 0.35, r: 0.35 },
    'Raro': { ei: 0.55, m: 0.55, r: 0.25 }, 'Épico': { ei: 0.8, m: 0.75, r: 0.16 },
    'Mítico': { ei: 1.0, m: 0.85, r: 0.12 }, 'Secreto': { ei: 1.25, m: 0.92, r: 0.08 }
  }[brainrot.tier] || { ei: 0.25, m: 0.25, r: 0.45 };

  const mat = (col = brainrot.color, opts = {}) => new THREE.MeshStandardMaterial({
    color: golden ? 0xffd700 : col,
    emissive: golden ? 0xffaa00 : (opts.emissive ?? col),
    emissiveIntensity: golden ? 0.85 : (opts.ei ?? tierCfg.ei),
    metalness: golden ? 0.88 : (opts.m ?? tierCfg.m),
    roughness: golden ? 0.14 : (opts.r ?? tierCfg.r)
  });

  const add = (geo, material, pos = [0, 0, 0], rot = [0, 0, 0], scl = [1, 1, 1]) => {
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.set(...pos); mesh.rotation.set(...rot); mesh.scale.set(...scl);
    mesh.castShadow = Math.max(scl[0], scl[1], scl[2]) >= 0.09;
    g.add(mesh); return mesh;
  };

  let faceAnchor = null;
  let hasMouthPiece = false;
  let hasEarPiece = false;
  let hasTailPiece = false;
  const eyes = (y = 0.22, z = 0.58, sep = 0.22, s = 1, col = 0x0f172a) => {
    const w = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const iris = new THREE.MeshBasicMaterial({ color: 0x2563eb });
    const p = new THREE.MeshBasicMaterial({ color: col });
    const g2 = new THREE.MeshBasicMaterial({ color: 0xffffff });
    [-sep, sep].forEach(x => {
      add(new THREE.SphereGeometry(0.13 * s, 10, 10), w, [x, y, z]);
      add(new THREE.SphereGeometry(0.095 * s, 9, 9), iris, [x, y, z + 0.045 * s]);
      add(new THREE.SphereGeometry(0.07 * s, 8, 8), p, [x, y, z + 0.09 * s]);
      add(new THREE.SphereGeometry(0.028 * s, 6, 6), g2, [x + 0.035 * s, y + 0.05 * s, z + 0.14 * s]);
    });
    faceAnchor = { y, z, s };
  };

  const shades = (y = 0.22, z = 0.62, col = 0x090d16) => {
    const sm = new THREE.MeshStandardMaterial({ color: col, metalness: 0.85, roughness: 0.1 });
    add(new THREE.BoxGeometry(0.76, 0.07, 0.08), sm, [0, y + 0.03, z]);
    [-0.21, 0.21].forEach(x => add(new THREE.BoxGeometry(0.28, 0.2, 0.1), sm, [x, y, z + 0.02]));
    [-1, 1].forEach(side => add(UB, sm, [side * 0.42, y + 0.03, z - 0.1], [0, 0, 0], [0.3, 0.03, 0.03]));
    add(UB, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 }), [-0.27, y + 0.07, z + 0.08], [0, 0, 0.35], [0.1, 0.028, 0.02]);
    faceAnchor = { y, z: z + 0.02, s: 1 };
  };

  const visor = (y = 0.22, z = 0.62, col = 0x00f0ff) => {
    const rim = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.6, roughness: 0.3 });
    add(new THREE.BoxGeometry(0.82, 0.22, 0.14), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 1 }), [0, y, z]);
    add(new THREE.BoxGeometry(0.9, 0.28, 0.1), rim, [0, y, z - 0.05]);
    [-1, 1].forEach(side => add(UB, rim, [side * 0.47, y, z], [0, 0, 0], [0.06, 0.26, 0.16]));
    faceAnchor = { y, z, s: 1 };
  };
  const ears = (y = 0.72, cone = true, col = brainrot.color) => { hasEarPiece = true; return [-0.34, 0.34].forEach((x, i) => add(cone ? new THREE.ConeGeometry(0.17, 0.38, 6) : new THREE.SphereGeometry(0.18, 10, 10), mat(col), [x, y, 0.05], [0, 0, cone ? (i ? -0.28 : 0.28) : 0])); };
  const wings = (y = 0.15, col = 0xffffff, span = 0.65) => [-0.82, 0.82].forEach((x, i) => add(new THREE.BoxGeometry(span, 0.1, 0.42), mat(col, { ei: 0.45 }), [x, y, -0.1], [0, 0, i ? -0.35 : 0.35]));
  const horns = (y = 0.82, col = 0xfef08a) => { hasEarPiece = true; return [-0.3, 0.3].forEach((x, i) => add(new THREE.ConeGeometry(0.12, 0.52, 8), mat(col, { ei: 0.65 }), [x, y, 0.08], [0, 0, i ? -0.35 : 0.35])); };
  const crown = (y = 0.85) => {
    const gold = mat(0xfacc15, { ei: 0.55, m: 0.75, r: 0.2 });
    add(new THREE.CylinderGeometry(0.34, 0.28, 0.24, 8), gold, [0, y, 0]);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      add(UC, gold, [Math.cos(a) * 0.29, y + 0.21, Math.sin(a) * 0.29], [0, 0, 0], [0.07, 0.22, 0.07]);
    }
    [0xef4444, 0x3b82f6, 0x22c55e].forEach((c, i) => {
      const a = (i / 3) * Math.PI * 2 + 0.6;
      add(US, mat(c, { ei: 0.8, m: 0.3, r: 0.25 }), [Math.cos(a) * 0.31, y, Math.sin(a) * 0.31], [0, 0, 0], [0.06, 0.06, 0.06]);
    });
    add(US, mat(0xef4444, { ei: 0.8, m: 0.3, r: 0.25 }), [0, y + 0.14, 0.28], [0, 0, 0], [0.08, 0.08, 0.08]);
  };
  const halo = (y = 1.05, col = 0xfef08a) => add(new THREE.TorusGeometry(0.42, 0.045, 10, 24), new THREE.MeshBasicMaterial({ color: col }), [0, y, 0], [Math.PI / 2, 0, 0]);
  const feet = (col = 0x1e293b, y = -0.68) => {
    const shoe = mat(col, { ei: 0.12, m: 0.2, r: 0.55 });
    const sole = mat(0xf1f5f9, { ei: 0.05, m: 0.1, r: 0.7 });
    const trim = mat(0xffffff, { ei: 0.1, m: 0.1, r: 0.5 });
    [-0.26, 0.26].forEach(x => {
      add(UB, shoe, [x, y, 0.1], [0, 0, 0], [0.26, 0.15, 0.4]);
      add(UB, sole, [x, y - 0.1, 0.1], [0, 0, 0], [0.28, 0.06, 0.44]);
      add(UB, trim, [x, y + 0.03, 0.31], [0, 0, 0], [0.22, 0.08, 0.1]);
      add(UB, trim, [x, y + 0.03, 0.02], [0.3, 0, 0], [0.26, 0.045, 0.05]);
      add(UB, trim, [x, y + 0.075, 0.12], [-0.3, 0, 0], [0.26, 0.045, 0.05]);
      add(UB, trim, [x + (x > 0 ? 0.135 : -0.135), y + 0.01, 0.12], [0, 0, 0], [0.02, 0.09, 0.3]);
    });
  };
  const glasses = (y = 0.2, z = 0.55, col = 0x1c1917, lens = 0x38bdf8) => {
    const frame = new THREE.MeshStandardMaterial({ color: col, metalness: 0.6, roughness: 0.3 });
    [-0.2, 0.2].forEach(x => {
      add(new THREE.TorusGeometry(0.13, 0.028, 8, 18), frame, [x, y, z + 0.05]);
      add(new THREE.CircleGeometry(0.11, 16), new THREE.MeshBasicMaterial({ color: lens, transparent: true, opacity: 0.45 }), [x, y, z + 0.07]);
    });
    add(new THREE.BoxGeometry(0.15, 0.028, 0.028), frame, [0, y, z + 0.05]);
    [-1, 1].forEach(side => add(UB, frame, [side * 0.4, y + 0.02, z - 0.12], [0, 0, 0], [0.34, 0.03, 0.03]));
    faceAnchor = { y, z, s: 1 };
  };
  const snout = (y = -0.12, z = 0.5, col = 0xffffff, w = 0.34) => {
    const nose = mat(0x1e293b, { m: 0.1, r: 0.6 });
    add(new THREE.SphereGeometry(w / 2, 10, 8), mat(col, { m: 0.15, r: 0.55 }), [0, y, z], [0, 0, 0], [1.25, 0.8, 0.9]);
    add(new THREE.SphereGeometry(0.05, 8, 8), nose, [0, y + 0.05, z + w * 0.6]);
    [-0.08, 0.08].forEach(x => add(US, nose, [x, y - 0.02, z + w * 0.55], [0, 0, 0], [0.035, 0.035, 0.035]));
    add(new THREE.TorusGeometry(0.075, 0.02, 6, 12, Math.PI), nose, [0, y - 0.15, z + w * 0.45], [0, 0, Math.PI]);
    hasMouthPiece = true;
  };
  const beak = (y = 0.02, z = 0.5, col = 0xf97316) => {
    const dark = ((col >> 1) & 0x7f7f7f) || 0xb45309;
    add(new THREE.ConeGeometry(0.13, 0.34, 8), mat(col, { m: 0.3, r: 0.5 }), [0, y, z + 0.14], [Math.PI / 2, 0, 0]);
    add(new THREE.ConeGeometry(0.1, 0.2, 8), mat(dark, { m: 0.3, r: 0.5 }), [0, y - 0.08, z + 0.08], [Math.PI / 2, 0, 0]);
    [-0.05, 0.05].forEach(x => add(US, mat(0x1e293b, { ei: 0.05, m: 0.1, r: 0.6 }), [x, y + 0.08, z + 0.16], [0, 0, 0], [0.025, 0.025, 0.025]));
    hasMouthPiece = true;
  };
  const tail = (col = 0xd97706, len = 0.7) => { hasTailPiece = true; return add(new THREE.CylinderGeometry(0.045, 0.08, len, 8), mat(col), [0, -0.28, -0.6], [1.2, 0, 0]); };
  const headband = (y = 0.45, col = 0x111827) => {
    hasEarPiece = true;
    add(new THREE.TorusGeometry(0.42, 0.055, 8, 22), mat(col), [0, y, 0], [Math.PI / 2.4, 0, 0]);
    add(new THREE.BoxGeometry(0.1, 0.5, 0.03), mat(col), [0.32, y - 0.32, -0.12], [0, 0, 0.4]);
    add(new THREE.BoxGeometry(0.1, 0.4, 0.03), mat(col), [-0.34, y - 0.28, -0.12], [0, 0, -0.35]);
  };

  // ========== COMUNES ==========
  const builders = {
nugget: () => {
      add(new THREE.DodecahedronGeometry(0.68, 1), mat(), [0, 0, 0], [0, 0, 0], [0.95, 1.2, 0.75]);
      add(new THREE.SphereGeometry(0.08, 6, 6), mat(0x92400e), [0.22, 0.15, 0.35]);
      add(new THREE.SphereGeometry(0.06, 6, 6), mat(0xb45309), [-0.18, -0.1, 0.4]);
      add(new THREE.SphereGeometry(0.05, 6, 6), mat(0x92400e), [-0.25, 0.2, 0.25]);
      add(new THREE.CylinderGeometry(0.25, 0.25, 0.06, 12), mat(0xf8fafc), [0, 0.62, 0]);
      add(new THREE.ConeGeometry(0.24, 0.3, 12), mat(0xffffff, { ei: 0.1 }), [0, 0.78, 0]);
      eyes(0.2, 0.52, 0.28, 1.3);
      feet(0xb45309);
    },
    capy: () => {
      add(new THREE.CapsuleGeometry(0.5, 0.52, 8, 16), mat(0xa16207), [0, -0.08, 0], [Math.PI / 2.2, 0, 0]);
      add(new THREE.SphereGeometry(0.42, 14, 12), mat(0x92400e), [0, 0.34, 0.16], [0, 0, 0], [1, 0.92, 1.08]);
      ears(0.66, false, 0x78350f);
      snout(-0.26, 0.58, 0x78350f, 0.42);
      glasses(0.32, 0.54, 0x1c1917, 0x93c5fd);
      eyes(0.32, 0.48, 0.16, 0.72, 0x1e1b4b);
      add(new THREE.BoxGeometry(0.16, 0.05, 0.09), mat(0xf97316), [0.02, 0.74, 0.04]);
      add(new THREE.BoxGeometry(0.09, 0.04, 0.05), mat(0x22c55e), [0.09, 0.82, 0.05], [0, 0, -0.3]);
      feet(0x78350f, -0.6);
    },
taco: () => {
      add(new THREE.TorusGeometry(0.56, 0.26, 12, 24, Math.PI), mat(), [0, -0.15, 0], [0, 0, 0]);
      add(new THREE.TorusGeometry(0.56, 0.26, 12, 24, Math.PI), mat(0xfacc15), [0, -0.15, -0.06], [0, 0, 0]);
      add(new THREE.BoxGeometry(0.85, 0.18, 0.32), mat(0x22c55e), [0, 0.1, 0]);
      add(new THREE.BoxGeometry(0.78, 0.1, 0.28), mat(0x78350f), [0, 0.22, 0]);
      add(new THREE.BoxGeometry(0.35, 0.06, 0.25), mat(0xef4444), [0.15, 0.3, 0]);
      for (let i = 0; i < 4; i++) add(new THREE.BoxGeometry(0.05, 0.2, 0.04), mat(0xfde047), [-0.3 + i * 0.2, 0.02, 0.2], [0, 0, (i % 2 ? 0.4 : -0.4)]);
      shades(0.05, 0.32);
      feet(0x92400e, -0.45);
    },
    rat: () => {
      add(new THREE.ConeGeometry(0.6, 1.2, 14), mat(0x94a3b8), [0, 0.02, 0]);
      add(new THREE.SphereGeometry(0.24, 12, 10), mat(0xc7b8a8), [0, -0.28, 0.42], [0, 0, 0], [1.2, 0.9, 1]);
      add(new THREE.SphereGeometry(0.05, 8, 8), mat(0xfb7185), [0, -0.22, 0.64]);
      add(new THREE.BoxGeometry(0.08, 0.12, 0.04), mat(0xffffff), [0.05, -0.36, 0.52]);
      add(new THREE.BoxGeometry(0.08, 0.12, 0.04), mat(0xffffff), [-0.05, -0.36, 0.52]);
      ears(0.5, false, 0x94a3b8);
      add(new THREE.CircleGeometry(0.14, 12), mat(0xf9a8d4), [0.34, 0.5, 0.12], [0, 0.5, 0]);
      add(new THREE.CircleGeometry(0.14, 12), mat(0xf9a8d4), [-0.34, 0.5, 0.12], [0, -0.5, 0]);
      tail(0xfb7185, 0.75);
      eyes(0.16, 0.46);
      feet(0x475569);
    },
pigeon: () => {
      add(new THREE.CapsuleGeometry(0.4, 0.55, 8, 14), mat(0x94a3b8), [0, -0.1, 0], [Math.PI / 2.2, 0, 0]);
      add(new THREE.SphereGeometry(0.32, 14, 12), mat(0xa8b6c8), [0, 0.42, 0.1]);
      add(new THREE.SphereGeometry(0.4, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(0x3f6212), [0, 0.52, 0.02]);
      add(new THREE.TorusGeometry(0.4, 0.04, 8, 20), mat(0x365314), [0, 0.52, 0.02], [Math.PI / 2, 0, 0]);
      add(new THREE.BoxGeometry(0.44, 0.1, 0.3), mat(0x0f172a), [0, 0.44, 0.3]);
      beak(0.34, 0.4, 0xf97316);
      add(new THREE.BoxGeometry(0.62, 0.5, 0.18), mat(0x334155), [0, -0.25, 0.42]);
      add(new THREE.BoxGeometry(0.08, 0.34, 0.06), mat(0x1e293b), [-0.18, -0.2, 0.52]);
      add(new THREE.BoxGeometry(0.08, 0.34, 0.06), mat(0x1e293b), [0.18, -0.2, 0.52]);
      wings(0.05, 0x64748b, 0.62);
      eyes(0.44, 0.3, 0.15, 0.7);
      feet(0xf97316, -0.62);
    },
    frog: () => {
      add(new THREE.SphereGeometry(0.6, 14, 12), mat(0x22c55e), [0, -0.05, 0], [0, 0, 0], [1.15, 0.85, 1.1]);
      add(new THREE.SphereGeometry(0.14, 10, 8), mat(0x16a34a), [0.3, 0.44, 0.28]);
      add(new THREE.SphereGeometry(0.14, 10, 8), mat(0x16a34a), [-0.3, 0.44, 0.28]);
      eyes(0.46, 0.32, 0.3, 0.9);
      add(new THREE.TorusGeometry(0.2, 0.035, 8, 16, Math.PI), mat(0x15803d), [0, 0.12, 0.56], [0, 0, Math.PI]);
      for (const side of [-1, 1]) add(new THREE.SphereGeometry(0.18, 10, 8), mat(0x16a34a), [side * 0.5, -0.42, 0.15], [0, 0, 0], [1.3, 0.7, 1.4]);
      feet(0x16a34a, -0.6);
    },
    helmetchicken: () => {
      add(new THREE.SphereGeometry(0.54, 14, 12), mat(0xfef3c7), [0, -0.05, 0], [0, 0, 0], [1, 1.05, 1.1]);
      add(new THREE.SphereGeometry(0.38, 14, 12), mat(0xfffbeb), [0, 0.5, 0.12]);
      for (let i = 0; i < 3; i++) add(new THREE.SphereGeometry(0.09, 8, 8), mat(0xdc2626), [(i - 1) * 0.12, 0.92, -0.02 - i * 0.04]);
      beak(0.44, 0.42, 0xf59e0b);
      add(new THREE.SphereGeometry(0.07, 8, 8), mat(0xef4444), [0, 0.24, 0.56]);
      add(new THREE.SphereGeometry(0.44, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(0x4d7c0f), [0, 0.56, 0.1]);
      add(new THREE.TorusGeometry(0.43, 0.035, 8, 22), mat(0x3f6212), [0, 0.56, 0.1], [Math.PI / 2, 0, 0]);
      add(new THREE.BoxGeometry(0.5, 0.05, 0.05), mat(0x3f6212), [0, 0.44, 0.42]);
      eyes(0.52, 0.4, 0.15, 0.75);
      wings(-0.05, 0xfffbeb, 0.62);
      feet(0xf59e0b, -0.62);
    },
    toast: () => {
      add(new THREE.BoxGeometry(0.98, 1.1, 0.2), mat(0x8b5a2b), [0, 0, 0]);
      add(new THREE.BoxGeometry(0.78, 0.9, 0.22), mat(0xd9a066), [0, 0, 0.02]);
      add(new THREE.TorusGeometry(0.16, 0.045, 8, 16, Math.PI), mat(0xc2410c), [0, -0.08, 0.14], [0, 0, Math.PI]);
      eyes(0.22, 0.12, 0.2, 1.1);
      add(new THREE.BoxGeometry(0.3, 0.14, 0.1), mat(0xfde047), [0.05, 0.62, 0.05], [0, 0, 0.2]);
      feet(0x8b5a2b, -0.62);
    },
papaya: () => {
      add(new THREE.BoxGeometry(0.82, 0.78, 0.6), mat(0xdc2626), [0, -0.2, 0]);
      add(new THREE.BoxGeometry(0.86, 0.12, 0.64), mat(0xb91c1c), [0, 0.22, 0]);
      for (let i = 0; i < 4; i++) add(new THREE.BoxGeometry(0.15, 0.8, 0.13), mat(0xfbbf24), [-0.27 + i * 0.18, 0.6, 0.05], [(i % 2) * 0.16 - 0.08, 0, (i - 1.5) * 0.06]);
      add(new THREE.BoxGeometry(0.5, 0.14, 0.02), mat(0x0f172a), [0, 0.02, 0.32]);
      add(new THREE.BoxGeometry(0.62, 0.1, 0.02), mat(0xfef9c3), [0, -0.12, 0.32]);
      eyes(0.02, 0.33, 0.2, 0.85);
      feet(0x7f1d1d, -0.64);
    },
cactusboy: () => {
      add(new THREE.CylinderGeometry(0.38, 0.48, 1.2, 10), mat());
      [-0.5, 0.5].forEach(x => add(new THREE.CylinderGeometry(0.12, 0.14, 0.48, 8), mat(), [x, -0.08, 0], [0, 0, x < 0 ? 0.8 : -0.8]));
      for (let i = 0; i < 6; i++) add(new THREE.ConeGeometry(0.05, 0.18, 5), mat(0xd9f99d), [(i % 2 ? 0.34 : -0.34), -0.3 + i * 0.2, 0.2]);
      add(new THREE.CylinderGeometry(0.42, 0.42, 0.3, 14), mat(0xdc2626), [0, 0.1, 0]);
      add(new THREE.CylinderGeometry(0.43, 0.43, 0.06, 14), mat(0xfef9c3), [0, 0.22, 0]);
      add(new THREE.CylinderGeometry(0.58, 0.48, 0.12, 12), mat(0x7c2d12), [0, 0.73, 0]);
      add(new THREE.ConeGeometry(0.3, 0.38, 12), mat(0xfbbf24), [0, 0.96, 0]);
      add(new THREE.SphereGeometry(0.08, 8, 8), mat(0xf472b6), [0.28, 1.0, 0.08]);
      eyes(0.34, 0.4, 0.16, 0.75);
      feet(0x166534, -0.7);
    },
snail: () => {
      add(new THREE.CapsuleGeometry(0.34, 0.62, 6, 10), mat(), [0, -0.42, 0.05], [Math.PI / 2, 0, 0]);
      add(new THREE.SphereGeometry(0.44, 14, 12), mat(0x92400e), [0, 0.1, -0.1]);
      add(new THREE.TorusGeometry(0.28, 0.07, 8, 24), mat(0xfbbf24), [0, 0.1, 0.28]);
      add(new THREE.BoxGeometry(0.5, 0.06, 0.02), mat(0xf8fafc), [0, 0.1, 0.34]);
      add(new THREE.BoxGeometry(0.36, 0.05, 0.12), mat(0x0f172a), [0, 0.44, -0.55]);
      [-0.18, 0.18].forEach(x => add(new THREE.CylinderGeometry(0.045, 0.05, 0.5, 8), mat(), [x, 0.36, 0.32]));
      visor(0.52, 0.34, 0x22d3ee);
      eyes(0.6, 0.36, 0.18, 0.6);
      feet(0x0f172a, -0.6);
    },

    // ========== NO COMUNES ==========
    mewing: () => {
      add(new THREE.CapsuleGeometry(0.46, 0.5, 8, 16), mat(0x94a3b8), [0, -0.15, 0], [Math.PI / 2.2, 0, 0]);
      add(new THREE.SphereGeometry(0.5, 14, 12), mat(0xa8b6c8), [0, 0.42, 0.1], [0, 0, 0], [1, 0.92, 1.05]);
      ears(0.78, true, 0x94a3b8);
      add(new THREE.ConeGeometry(0.2, 0.24, 4), mat(0x7c8ba1), [0, 0.1, 0.54], [Math.PI / 2, 0, 0]);
      add(new THREE.ConeGeometry(0.06, 0.07, 4), mat(0x334155, { ei: 0.05, m: 0.1, r: 0.5 }), [0, 0.36, 0.6], [Math.PI / 2, 0, 0]);
      add(UB, mat(0x8b9bb0, { ei: 0.08, m: 0.1, r: 0.55 }), [0, 0.2, 0.52], [0, 0, 0], [0.3, 0.13, 0.16]);
      [-1, 1].forEach(side => [-0.08, 0, 0.08].forEach(dy => add(UB, mat(0xe2e8f0, { ei: 0.05, m: 0.05, r: 0.6 }), [side * 0.5, 0.32 + dy, 0.4], [0, 0, side * 0.15], [0.3, 0.015, 0.015])));
      shades(0.5, 0.56, 0x0b1220);
      add(new THREE.TorusGeometry(0.55, 0.045, 8, 20, Math.PI * 0.9), mat(0x64748b), [0, -0.1, -0.55], [1.35, 0, 0.4]);
      add(new THREE.TorusGeometry(0.42, 0.04, 8, 18, Math.PI * 0.8), mat(0x94a3b8), [0, -0.2, -0.62], [1.35, 0, 0.4]);
      feet(0x475569, -0.62);
    },
    duck: () => {
      add(new THREE.SphereGeometry(0.52, 14, 12), mat(0xfacc15), [0, -0.1, 0], [0, 0, 0], [1, 0.95, 1.15]);
      add(new THREE.SphereGeometry(0.36, 14, 12), mat(0xfde047), [0, 0.52, 0.16]);
      add(new THREE.ConeGeometry(0.09, 0.18, 6), mat(0xfacc15), [0.08, 0.84, 0.08], [0, 0, -0.5]);
      beak(0.46, 0.4, 0xf97316);
      shades(0.58, 0.38, 0x0b1220);
      wings(0.02, 0xfde047, 0.6);
      feet(0xf97316, -0.58);
    },
ninja_raccoon: () => {
      add(new THREE.OctahedronGeometry(0.72), mat());
      ears(0.65, true, 0x334155);
      add(new THREE.BoxGeometry(0.84, 0.24, 0.12), mat(0x0f172a), [0, 0.16, 0.62]);
      headband(0.4, 0xef4444);
      add(new THREE.CylinderGeometry(0.03, 0.03, 1.0, 8), mat(0xe2e8f0, { m: 0.8, r: 0.2 }), [0.55, 0.3, -0.2], [0.5, 0, 1.05]);
      eyes(0.16, 0.66, 0.2, 0.85, 0xef4444);
      for (let i = 0; i < 4; i++) add(new THREE.TorusGeometry(0.18, 0.06, 8, 16), mat(i % 2 === 0 ? 0x64748b : 0x1e293b), [0, -0.2 - i * 0.25, -0.6]);
      feet(0x1e293b);
    },
    skibidi: () => {
      add(new THREE.BoxGeometry(0.9, 0.75, 0.65), mat(0x64748b, { m: 0.7, r: 0.25 }), [0, -0.3, 0]);
      add(new THREE.BoxGeometry(0.74, 0.08, 0.1), mat(0x0f172a), [0, 0.1, 0]);
      add(new THREE.SphereGeometry(0.3, 14, 12), mat(0xfcd5ce), [0, 0.38, 0]);
      add(new THREE.SphereGeometry(0.22, 14, 12), mat(0xfcd5ce), [0, 0.72, 0], [0, 0, 0], [1, 0.7, 1]);
      eyes(0.44, 0.22, 0.12, 0.85);
      add(new THREE.TorusGeometry(0.13, 0.03, 8, 14, Math.PI), mat(0x7f1d1d), [0, 0.3, 0.26], [0, 0, Math.PI]);
      add(new THREE.CylinderGeometry(0.04, 0.04, 0.2, 8), mat(0xdc2626), [0.42, -0.2, 0.25], [0, 0, Math.PI / 2]);
      feet(0x334155, -0.72);
    },
doge: () => {
      add(new THREE.SphereGeometry(0.72, 18, 16), mat());
      ears(0.68, true, 0xd97706);
      snout(-0.14, 0.62, 0xfef3c7, 0.4);
      add(new THREE.SphereGeometry(0.16, 10, 10), mat(0xfef3c7), [0, -0.04, 0.68], [0, 0, 0], [1, 0.7, 1]);
      add(new THREE.TorusGeometry(0.3, 0.09, 8, 14, Math.PI * 0.8), mat(0xd97706), [0, 0.05, -0.6], [0, 0, -0.6]);
      add(new THREE.TorusGeometry(0.62, 0.05, 8, 22), mat(0xfef9c3), [0, 0.05, 0.1], [0.4, 0, 0]);
      halo(1.02);
      eyes(0.2, 0.64);
      feet(0xb45309);
    },
    axolotl: () => {
      add(new THREE.SphereGeometry(0.5, 14, 12), mat(0xf9a8d4), [0, -0.1, 0], [0, 0, 0], [1, 1, 1.2]);
      add(new THREE.SphereGeometry(0.42, 14, 12), mat(0xfbcfe8), [0, 0.44, 0.1]);
      for (const side of [-1, 1]) for (let i = 0; i < 3; i++) add(new THREE.ConeGeometry(0.07, 0.42, 6), mat(0xec4899), [side * 0.4, 0.5 + i * 0.16, -0.05 - i * 0.08], [0, 0, side * (0.9 + i * 0.35)]);
      add(new THREE.SphereGeometry(0.5, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2.2), mat(0x1e293b), [0, 0.54, -0.08]);
      visor(0.5, 0.32, 0x22d3ee);
      add(new THREE.ConeGeometry(0.2, 0.6, 8), mat(0xf9a8d4), [0, 0.05, -0.72], [-Math.PI / 2.6, 0, 0]);
      feet(0xec4899, -0.6);
    },
    turboturtle: () => {
      add(new THREE.SphereGeometry(0.52, 14, 12), mat(0x15803d), [0, 0.05, -0.05], [0, 0, 0], [1, 0.8, 1.1]);
      for (let i = 0; i < 3; i++) add(new THREE.TorusGeometry(0.16 + i * 0.13, 0.03, 8, 20), mat(0x166534), [0, 0.44, -0.05 - i * 0.02], [Math.PI / 2, 0, 0], [1, 1, 0.75]);
      add(new THREE.SphereGeometry(0.34, 14, 12), mat(0x86efac), [0, 0.1, 0.52]);
      visor(0.2, 0.66, 0x38bdf8);
      add(new THREE.CylinderGeometry(0.06, 0.08, 0.4, 8), mat(0x94a3b8), [0.28, -0.1, -0.6], [1.35, 0, 0]);
      add(new THREE.CylinderGeometry(0.06, 0.08, 0.4, 8), mat(0x94a3b8), [-0.28, -0.1, -0.6], [1.35, 0, 0]);
      eyes(0.28, 0.62, 0.13, 0.7);
      feet(0x166534, -0.5);
    },
    ninja: () => {
      add(new THREE.SphereGeometry(0.55, 14, 12), mat(0xcaa271), [0, -0.08, 0], [0, 0, 0], [1, 0.95, 1.05]);
      add(new THREE.SphereGeometry(0.44, 14, 12), mat(0xd9b380), [0, 0.48, 0.1]);
      ears(0.82, false, 0xcaa271);
      headband(0.64, 0x111827);
      add(new THREE.BoxGeometry(0.09, 0.14, 0.05), mat(0xffffff), [0.05, 0.28, 0.48]);
      add(new THREE.BoxGeometry(0.09, 0.14, 0.05), mat(0xffffff), [-0.06, 0.28, 0.48]);
      add(new THREE.CylinderGeometry(0.03, 0.03, 1.15, 8), mat(0xe2e8f0, { m: 0.8, r: 0.2 }), [0.5, 0.5, -0.25], [0.5, 0, 1.1]);
      add(new THREE.TorusGeometry(0.07, 0.016, 6, 12), mat(0x1e293b, { ei: 0.1, m: 0.6, r: 0.3 }), [0.33, 0.28, -0.14], [0.5, 0, 1.1]);
      add(UB, mat(0x0f172a, { ei: 0.1, m: 0.4, r: 0.4 }), [-0.42, 0.12, -0.24], [0.5, 0, -1.05], [0.06, 0.72, 0.06]);
      add(UB, mat(0xdc2626, { ei: 0.2, m: 0.1, r: 0.6 }), [-0.5, -0.14, -0.16], [0.5, 0, -1.05], [0.09, 0.08, 0.08]);
      eyes(0.52, 0.4, 0.15, 0.75);
      feet(0x92694a, -0.6);
    },
astrocapy: () => {
      add(new THREE.CapsuleGeometry(0.5, 0.5, 8, 16), mat(0xe2e8f0, { ei: 0.15 }), [0, -0.1, 0], [Math.PI / 2.2, 0, 0]);
      add(new THREE.SphereGeometry(0.42, 14, 12), mat(0x92400e), [0, 0.36, 0.14]);
      ears(0.66, false, 0x78350f);
      snout(-0.24, 0.54, 0x78350f, 0.4);
      add(new THREE.SphereGeometry(0.5, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2.1), mat(0xf8fafc, { m: 0.4, r: 0.1 }), [0, 0.44, 0.05]);
      visor(0.42, 0.5, 0x38bdf8);
      add(new THREE.BoxGeometry(0.34, 0.4, 0.22), mat(0xf8fafc), [0, -0.2, -0.62]);
      add(new THREE.CylinderGeometry(0.02, 0.02, 0.34, 6), mat(0x94a3b8), [0.12, 0.2, -0.66], [0.3, 0, 0]);
      add(new THREE.SphereGeometry(0.05, 8, 8), mat(0xef4444), [0.2, 0.36, -0.62]);
      for (let i = 0; i < 3; i++) add(new THREE.SphereGeometry(0.05, 8, 8), mat(0xfbbf24, { ei: 1 }), [-0.5 + i * 0.14, i * 0.2, 0.6]);
      feet(0xf8fafc, -0.6);
    },
samuraicat: () => {
      add(new THREE.ConeGeometry(0.66, 1.15, 16), mat(0x7f1d1d), [0, -0.2, 0]);
      add(new THREE.CylinderGeometry(0.67, 0.67, 0.14, 16), mat(0x991b1b), [0, 0.3, 0]);
      add(new THREE.SphereGeometry(0.42, 14, 12), mat(), [0, 0.6, 0.05]);
      ears(0.9, true, 0x7f1d1d);
      add(new THREE.CylinderGeometry(0.62, 0.7, 0.12, 14), mat(0xd6c7a8), [0, 0.86, 0]);
      add(new THREE.ConeGeometry(0.42, 0.2, 14), mat(0xd6c7a8), [0, 0.98, 0]);
      add(new THREE.TorusGeometry(0.3, 0.05, 8, 18), mat(0x1c1917), [0, 0.28, 0.3], [1.2, 0, 0]);
      add(new THREE.CylinderGeometry(0.03, 0.03, 1.2, 8), mat(0xe2e8f0, { m: 0.8, r: 0.2 }), [0.72, 0.0, 0.1], [0, 0, -0.9]);
      add(new THREE.BoxGeometry(0.26, 0.07, 0.1), mat(0x1c1917), [0.98, -0.5, 0.1]);
      visor(0.56, 0.42, 0xef4444);
      eyes(0.56, 0.36, 0.15, 0.7);
      add(new THREE.ConeGeometry(0.08, 0.4, 6), mat(), [0, 0.35, -0.6], [-1.2, 0, 0]);
      feet(0x450a0a, -0.72);
    },
gamerfrog: () => {
      add(new THREE.SphereGeometry(0.66, 16, 14), mat(), [0, -0.05, 0], [0, 0, 0], [1.05, 0.9, 1]);
      add(new THREE.SphereGeometry(0.15, 10, 8), mat(0x16a34a), [0.3, 0.5, 0.24]);
      add(new THREE.SphereGeometry(0.15, 10, 8), mat(0x16a34a), [-0.3, 0.5, 0.24]);
      add(new THREE.TorusGeometry(0.36, 0.07, 10, 20), mat(0x0f172a), [-0.6, 0.42, 0.1], [0, 1.2, 0]);
      add(new THREE.TorusGeometry(0.36, 0.07, 10, 20), mat(0x0f172a), [0.6, 0.42, 0.1], [0, -1.2, 0]);
      add(new THREE.BoxGeometry(0.9, 0.32, 0.12), mat(0x111827), [0, 0.38, 0.53]);
      add(new THREE.CylinderGeometry(0.1, 0.1, 0.1, 10), mat(0xef4444), [0.18, 0.38, 0.6], [Math.PI / 2, 0, 0]);
      add(new THREE.CylinderGeometry(0.1, 0.1, 0.1, 10), mat(0x38bdf8), [-0.18, 0.38, 0.6], [Math.PI / 2, 0, 0]);
      add(new THREE.BoxGeometry(0.66, 0.22, 0.1), mat(0x1e293b), [0, -0.3, 0.55], [0.4, 0, 0]);
      add(new THREE.CylinderGeometry(0.05, 0.05, 0.08, 8), mat(0x22c55e, { ei: 1 }), [0.1, -0.22, 0.64], [Math.PI / 2, 0, 0]);
      add(new THREE.CylinderGeometry(0.05, 0.05, 0.08, 8), mat(0xf472b6, { ei: 1 }), [-0.1, -0.22, 0.64], [Math.PI / 2, 0, 0]);
      eyes(0.52, 0.36, 0.3, 1.1, 0x052e16);
      feet(0x047857, -0.62);
    },

    // ========== RAROS ==========
    rizz: () => {
      // Mago del Rizz: túnica morada, sombrero de mago alto con estrella dorada, barba/ceja levantada y bastón mágico brillante
      add(new THREE.ConeGeometry(0.68, 1.3, 18), mat());
      add(new THREE.CylinderGeometry(0.66, 0.66, 0.06, 18), mat(0x581c87), [0, 0.68, 0]);
      add(new THREE.ConeGeometry(0.42, 0.85, 16), mat(0x6d28d9, { ei: 0.6 }), [0, 1.1, 0]);
      add(new THREE.SphereGeometry(0.12, 10, 10), mat(0xfacc15, { ei: 1 }), [0, 1.55, 0.1]);
      eyes(0.14, 0.54, 0.2, 1, 0xc084fc);
      // Barba
      add(new THREE.BoxGeometry(0.4, 0.12, 0.1), mat(0x4c1d95), [0, -0.15, 0.45]);
      // Bastón
      add(new THREE.CylinderGeometry(0.05, 0.05, 1.1, 8), mat(0xfacc15, { ei: 0.8 }), [0.6, -0.1, 0], [0, 0, 0.5]);
      feet(0x3b0764);
    },
    banana: () => {
      add(new THREE.TorusGeometry(0.55, 0.16, 10, 20, Math.PI * 0.85), mat(0xfde047), [0, 0, 0], [0, Math.PI / 2, Math.PI * 0.1]);
      for (const side of [-1, 1]) add(new THREE.ConeGeometry(0.12, 0.3, 6), mat(0x65a30d), [side * 0.12, 0.62, 0.02], [0, 0, side * 0.5]);
      add(new THREE.BoxGeometry(0.5, 0.5, 0.04), new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.3 }), [0.04, 0.05, 0.16]);
      add(new THREE.BoxGeometry(0.5, 0.5, 0.04), new THREE.MeshBasicMaterial({ color: 0xec4899, transparent: true, opacity: 0.3 }), [-0.04, 0, 0.18]);
      eyes(0.1, 0.18, 0.16, 0.9);
    },
    djoctopus: () => {
      add(new THREE.SphereGeometry(0.5, 14, 12), mat(0xa855f7), [0, 0.25, 0], [0, 0, 0], [1, 0.9, 1]);
      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2;
        add(new THREE.CylinderGeometry(0.09, 0.04, 0.62, 8), mat(0x9333ea), [Math.cos(angle) * 0.42, -0.35, Math.sin(angle) * 0.42], [Math.sin(angle) * 0.9, 0, -Math.cos(angle) * 0.9]);
      }
      add(new THREE.TorusGeometry(0.52, 0.055, 8, 24), mat(0x0f172a), [0, 0.32, 0.02], [Math.PI / 2.3, 0, 0]);
      add(new THREE.CylinderGeometry(0.14, 0.14, 0.1, 12), mat(0x0f172a), [0.5, 0.35, 0.1], [0, 0, Math.PI / 2]);
      add(new THREE.CylinderGeometry(0.14, 0.14, 0.1, 12), mat(0x0f172a), [-0.5, 0.35, 0.1], [0, 0, Math.PI / 2]);
      visor(0.28, 0.48, 0xd946ef);
      add(new THREE.BoxGeometry(0.7, 0.08, 0.45), mat(0x0f172a), [0, -0.72, 0.15]);
      add(new THREE.CylinderGeometry(0.16, 0.16, 0.04, 16), mat(0xe2e8f0), [0, -0.66, 0.15], [Math.PI / 2, 0, 0], [1, 1, 0.5]);
    },
    penguin: () => {
      add(new THREE.CapsuleGeometry(0.48, 0.55, 8, 16), mat(0x1e293b), [0, -0.05, 0], [Math.PI / 2.2, 0, 0]);
      add(new THREE.SphereGeometry(0.3, 12, 10), mat(0xf8fafc), [0, -0.1, 0.36], [0, 0, 0], [1, 1.35, 0.7]);
      add(new THREE.SphereGeometry(0.36, 14, 12), mat(0x1e293b), [0, 0.52, 0.06]);
      add(new THREE.SphereGeometry(0.24, 12, 10), mat(0xf8fafc), [0, 0.5, 0.26], [0, 0, 0], [1, 1.1, 0.75]);
      beak(0.44, 0.38, 0xf97316);
      visor(0.68, 0.22, 0x38bdf8);
      wings(0.05, 0x0f172a, 0.55);
      feet(0xf97316, -0.66);
    },
    slime: () => {
      add(new THREE.SphereGeometry(0.62, 16, 14), new THREE.MeshStandardMaterial({ color: 0x8b5cf6, emissive: 0x7c3aed, emissiveIntensity: 0.5, transparent: true, opacity: 0.88, roughness: 0.15, metalness: 0.1 }), [0, -0.05, 0], [0, 0, 0], [1, 0.82, 1]);
      for (let i = 0; i < 5; i++) add(new THREE.OctahedronGeometry(0.06), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 }), [Math.cos(i * 2.2) * 0.3, 0.05 + (i % 2) * 0.22, Math.sin(i * 2.2) * 0.28]);
      add(new THREE.SphereGeometry(0.13, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }), [-0.18, 0.18, 0.5]);
      add(new THREE.SphereGeometry(0.13, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }), [0.18, 0.18, 0.5]);
      add(new THREE.SphereGeometry(0.06, 8, 8), new THREE.MeshBasicMaterial({ color: 0x1e1b4b }), [-0.18, 0.18, 0.6]);
      add(new THREE.SphereGeometry(0.06, 8, 8), new THREE.MeshBasicMaterial({ color: 0x1e1b4b }), [0.18, 0.18, 0.6]);
      add(new THREE.SphereGeometry(0.16, 10, 8), mat(0x8b5cf6), [0, 0.52, 0], [0, 0, 0], [1, 0.6, 1]);
    },
    kingrat: () => {
      add(new THREE.ConeGeometry(0.58, 1.2, 14), mat(0xfacc15), [0, 0.02, 0]);
      ears(0.56, false, 0xeab308);
      add(new THREE.SphereGeometry(0.1, 8, 8), mat(0xfb7185), [0, -0.06, 0.6]);
      crown(0.88);
      add(new THREE.BoxGeometry(0.85, 0.9, 0.08), mat(0xdc2626), [0, -0.1, -0.42], [0.15, 0, 0]);
      tail(0xeab308, 0.75);
      eyes(0.14, 0.44);
      feet(0xb45309);
    },
    galaxywolf: () => {
      add(new THREE.CapsuleGeometry(0.44, 0.5, 8, 16), mat(0x4338ca), [0, -0.12, 0], [Math.PI / 2.2, 0, 0]);
      add(new THREE.SphereGeometry(0.42, 14, 12), mat(0x4f46e5), [0, 0.46, 0.12]);
      ears(0.76, true, 0x4338ca);
      add(new THREE.ConeGeometry(0.18, 0.4, 4), mat(0x4f46e5), [0, 0.28, 0.52], [Math.PI / 2.4, 0, 0], [1, 1, 0.8]);
      add(new THREE.SphereGeometry(0.2, 10, 8), mat(0xc7d2fe), [0, 0.3, 0.6], [0, 0, 0], [1, 0.7, 0.8]);
      const eyeGlow = new THREE.MeshBasicMaterial({ color: 0x67e8f9 });
      [-0.16, 0.16].forEach(x => add(new THREE.SphereGeometry(0.06, 8, 8), eyeGlow, [x, 0.54, 0.44]));
      for (let i = 0; i < 4; i++) add(new THREE.OctahedronGeometry(0.05), new THREE.MeshBasicMaterial({ color: 0xffffff }), [Math.cos(i * 1.9) * 0.5, 0.1 + (i % 3) * 0.28, Math.sin(i * 1.9) * 0.4]);
      add(new THREE.TorusGeometry(0.5, 0.04, 8, 20), mat(0x818cf8), [0, 0.46, 0.28], [0, 0, 0]);
      wings(0.18, 0x6366f1, 0.9);
      add(new THREE.ConeGeometry(0.14, 0.5, 6), mat(0x4338ca), [0, 0.05, -0.74], [-Math.PI / 2.4, 0, 0]);
      feet(0x312e81, -0.6);
    },
    shark: () => {
      add(new THREE.CapsuleGeometry(0.42, 0.75, 8, 16), mat(0x64748b), [0, 0, -0.1], [Math.PI / 2.15, 0, 0]);
      add(new THREE.CapsuleGeometry(0.3, 0.5, 8, 14), mat(0xf1f5f9), [0, -0.18, 0.02], [Math.PI / 2.15, 0, 0]);
      add(new THREE.ConeGeometry(0.24, 0.5, 4), mat(0x64748b), [0, 0.55, -0.15], [0, Math.PI / 4, 0]);
      add(new THREE.ConeGeometry(0.2, 0.55, 4), mat(0x64748b), [0, 0.05, -0.75], [-Math.PI / 1.7, 0, 0]);
      add(new THREE.ConeGeometry(0.16, 0.34, 4), mat(0x64748b), [0.42, 0.28, -0.15], [0, 0, -1.2]);
      add(new THREE.ConeGeometry(0.16, 0.34, 4), mat(0x64748b), [-0.42, 0.28, -0.15], [0, 0, 1.2]);
      shades(0.12, 0.6, 0x0b1220);
      feet(0x1d4ed8, -0.55);
      eyes(0.1, 0.56, 0.2, 0.8);
    },
cybershark: () => {
      add(new THREE.ConeGeometry(0.62, 1.45, 10), mat(0x334155, { m: 0.7, r: 0.3 }), [0, 0, 0], [Math.PI / 2, 0, 0]);
      add(new THREE.ConeGeometry(0.34, 0.58, 4), mat(0x0891b2, { ei: 0.7 }), [0, 0.46, -0.06]);
      add(new THREE.BoxGeometry(0.72, 0.12, 0.38), mat(0x164e63), [0, -0.08, -0.62]);
      add(new THREE.TorusGeometry(0.2, 0.05, 8, 16), mat(0x22d3ee, { ei: 1 }), [0, 0.0, -1.05], [0, Math.PI / 2, 0]);
      visor(0.14, 0.55, 0x00f0ff);
      add(new THREE.SphereGeometry(0.07, 8, 8), mat(0xef4444, { ei: 1.5 }), [0.3, 0.26, 0.42]);
      [-0.48, 0.48].forEach(x => add(new THREE.BoxGeometry(0.32, 0.1, 0.44), mat(0x22d3ee, { ei: 0.8 }), [x, -0.05, -0.05]));
      add(new THREE.TorusGeometry(0.18, 0.04, 8, 18), mat(0x67e8f9), [0.4, 0.38, 0.2]);
      add(new THREE.BoxGeometry(0.48, 0.08, 0.12), mat(0xe0f2fe), [0, -0.38, 0.38]);
    },
goldenchicken: () => {
      add(new THREE.SphereGeometry(0.64, 16, 14), mat(0xfacc15, { ei: 0.5, m: 0.6, r: 0.25 }), [0, -0.05, 0], [0, 0, 0], [1, 1.05, 1.1]);
      add(new THREE.SphereGeometry(0.36, 14, 12), mat(0xfde047, { m: 0.6 }), [0, 0.52, 0.1]);
      beak(0.46, 0.4, 0xf97316);
      for (let i = -1; i <= 1; i++) add(new THREE.SphereGeometry(0.11, 8, 8), mat(0xef4444), [i * 0.16, 0.82 + (i === 0 ? 0.08 : 0), 0.02]);
      crown(0.98);
      wings(0.02, 0xfef08a, 0.42);
      add(new THREE.SphereGeometry(0.16, 12, 10), mat(0xfde047, { ei: 0.4, m: 0.5 }), [0, -0.62, 0.4]);
      eyes(0.56, 0.4, 0.15, 0.7);
      feet(0xf97316, -0.62);
    },
phantomfox: () => {
      add(new THREE.OctahedronGeometry(0.66), mat(0xc7d2fe, { emissive: 0x818cf8, ei: 0.9 }));
      ears(0.72, true, 0x818cf8);
      snout(-0.04, 0.52, 0xeef2ff, 0.3);
      add(new THREE.TorusKnotGeometry(0.18, 0.1, 32, 8), mat(0xa5b4fc, { ei: 0.6 }), [0.7, -0.12, -0.3]);
      add(new THREE.ConeGeometry(0.24, 0.82, 8), mat(0x6366f1, { ei: 0.4 }), [0.68, -0.22, -0.58], [0, 0, -0.8]);
      for (let i = 0; i < 4; i++) add(new THREE.SphereGeometry(0.07, 8, 8), new THREE.MeshBasicMaterial({ color: 0xc7d2fe, transparent: true, opacity: 0.7 - i * 0.12 }), [0.3 + i * 0.18, -0.4 - i * 0.14, 0.4 - i * 0.1]);
      eyes(0.18, 0.5, 0.22, 0.9, 0x312e81);
      halo(0.98, 0xc4b5fd);
    },

    // ========== ÉPICOS ==========
neondragon: () => {
      add(new THREE.TorusKnotGeometry(0.52, 0.17, 64, 12), mat(0x0ea5e9, { emissive: 0x22d3ee, ei: 1 }));
      add(new THREE.SphereGeometry(0.4, 14, 12), mat(0x0ea5e9, { ei: 1 }), [0, 0.42, 0.3]);
      snout(0.3, 0.62, 0x22d3ee, 0.36);
      horns(0.74, 0xfef08a);
      for (let i = 0; i < 6; i++) add(new THREE.ConeGeometry(0.08, 0.25, 6), mat(0xfef08a, { ei: 0.8 }), [0, 0.2 + i * 0.2, -0.2 + i * 0.1]);
      wings(0.15, 0xf43f5e, 0.75);
      eyes(0.52, 0.6, 0.18, 0.9, 0xfef08a);
      feet(0x881337, -0.55);
    },
lavaphoenix: () => {
      add(new THREE.OctahedronGeometry(0.78), mat(0xf97316, { emissive: 0xea580c, ei: 1 }));
      add(new THREE.SphereGeometry(0.4, 14, 12), mat(0xfbbf24, { ei: 0.8 }), [0, 0.46, 0.16]);
      beak(0.42, 0.5, 0x7c2d12);
      horns(0.78, 0xfef08a);
      wings(0.18, 0xfb923c, 0.8);
      for (let i = 0; i < 5; i++) add(new THREE.ConeGeometry(0.12, 0.3, 8), mat(0xf97316, { ei: 0.8 }), [0, -0.1 - i * 0.15, -0.5 - i * 0.15], [0.4, 0, 0]);
      halo(1.08, 0xf97316);
      eyes(0.54, 0.5, 0.18, 0.9, 0xfef08a);
    },
celestialcapy: () => {
      add(new THREE.CapsuleGeometry(0.5, 0.52, 8, 16), mat(0xfacc15, { ei: 0.5, m: 0.5, r: 0.3 }), [0, -0.08, 0], [Math.PI / 2.2, 0, 0]);
      add(new THREE.SphereGeometry(0.42, 14, 12), mat(0xfde047, { ei: 0.5, m: 0.5 }), [0, 0.34, 0.16]);
      ears(0.66, false, 0xeab308);
      snout(-0.26, 0.58, 0xfde047, 0.42);
      eyes(0.34, 0.5, 0.16, 0.8, 0x7c2d12);
      add(new THREE.BoxGeometry(0.16, 0.05, 0.09), mat(0xf97316, { ei: 0.6 }), [0.02, 0.76, 0.04]);
      add(new THREE.BoxGeometry(0.09, 0.04, 0.05), mat(0x22c55e), [0.09, 0.84, 0.05], [0, 0, -0.3]);
      wings(0.18, 0xfef9c3, 0.75);
      wings(0.08, 0xfef9c3, 0.5);
      crown(0.86);
      halo(1.16, 0xfef08a);
      halo(1.35, 0xfef9c3);
      feet(0xca8a04, -0.6);
    },
diamondgolem: () => {
      add(new THREE.BoxGeometry(1.05, 1.05, 1.05), mat(0x67e8f9, { emissive: 0x22d3ee, ei: 0.7, r: 0.1 }));
      [-0.75, 0.75].forEach(x => add(new THREE.BoxGeometry(0.34, 0.85, 0.34), mat(0x22d3ee, { ei: 0.8 }), [x, -0.05, 0]));
      [-0.95, 0.95].forEach(x => add(new THREE.BoxGeometry(0.28, 0.7, 0.28), mat(0x0ea5e9, { ei: 0.9 }), [x, -0.2, 0.2]));
      add(new THREE.OctahedronGeometry(0.18), mat(0xffffff, { ei: 1.4 }), [0, 0.1, 0.54]);
      crown(0.74);
      halo(1.05, 0x22d3ee);
      eyes(0.22, 0.56, 0.24, 1.1, 0xffffff);
      feet(0x0e7490, -0.6);
    },
cyberunicorn: () => {
      add(new THREE.CapsuleGeometry(0.4, 0.6, 8, 14), mat(0xf0abfc, { ei: 0.6 }), [0, -0.25, -0.1], [Math.PI / 2.1, 0, 0]);
      add(new THREE.SphereGeometry(0.4, 14, 12), mat(0xf472b6, { ei: 0.7 }), [0, 0.4, 0.24]);
      add(new THREE.ConeGeometry(0.2, 0.34, 4), mat(0xf472b6), [0, 0.28, 0.5], [Math.PI / 2, 0, 0], [1, 1, 0.8]);
      for (let i = 0; i < 6; i++) add(new THREE.CylinderGeometry(0.05, 0.03, 0.5, 6), mat(0xe879f9, { ei: 1 }), [-0.36 + (i % 3) * 0.05, 0.52 + i * 0.12, 0.12 - (i % 2) * 0.1], [0.3, 0, (i % 2 ? 0.3 : -0.3)]);
      add(new THREE.ConeGeometry(0.11, 0.68, 10), mat(0x00f0ff, { ei: 1 }), [0, 0.82, 0.2], [0.35, 0, 0]);
      visor(0.5, 0.5, 0xf0abfc);
      wings(0.1, 0xe879f9, 0.68);
      add(new THREE.ConeGeometry(0.1, 0.55, 8), mat(0xe879f9, { ei: 0.9 }), [0, -0.1, -0.72], [-Math.PI / 2.4, 0, 0]);
      feet(0x701a75, -0.62);
    },
capyemperor: () => {
      add(new THREE.CapsuleGeometry(0.52, 0.55, 8, 16), mat(0xd97706, { ei: 0.4, m: 0.4 }), [0, -0.08, 0], [Math.PI / 2.2, 0, 0]);
      add(new THREE.SphereGeometry(0.44, 14, 12), mat(0xb45309, { ei: 0.4, m: 0.4 }), [0, 0.36, 0.16]);
      ears(0.68, false, 0x92400e);
      snout(-0.24, 0.6, 0x92400e, 0.42);
      add(new THREE.ConeGeometry(0.74, 1.15, 12), mat(0x7e22ce, { ei: 0.5 }), [0, -0.05, -0.32]);
      add(new THREE.TorusGeometry(0.5, 0.06, 8, 20), mat(0xfacc15, { ei: 0.8 }), [0, 0.62, -0.18], [1.2, 0, 0]);
      crown(0.9);
      wings(0.2, 0xfacc15, 0.82);
      add(new THREE.CylinderGeometry(0.04, 0.04, 1.0, 8), mat(0xfacc15, { ei: 0.8 }), [-0.82, -0.1, 0.05], [0, 0, -0.35]);
      add(new THREE.OctahedronGeometry(0.14), mat(0xf472b6, { ei: 1 }), [-0.97, 0.34, 0.05]);
      eyes(0.36, 0.52, 0.16, 0.8, 0x1c1917);
      feet(0x854d0e, -0.6);
    },

stellardragon: () => {
      add(new THREE.TorusKnotGeometry(0.48, 0.2, 48, 10), mat(0x7e22ce, { emissive: 0xc084fc, ei: 1 }));
      add(new THREE.SphereGeometry(0.36, 14, 12), mat(0x9333ea, { ei: 0.9 }), [0, 0.4, 0.3]);
      snout(0.3, 0.58, 0xc084fc, 0.32);
      horns(0.68, 0xf0abfc);
      wings(0.18, 0xc084fc, 0.82);
      visor(0.48, 0.56, 0xfef08a);
      for (let i = 0; i < 5; i++) add(new THREE.OctahedronGeometry(0.1), mat(0xffffff, { ei: 1.2 }), [(i - 2) * 0.34, 0.72 + (i % 2) * 0.18, -0.15]);
      halo(1.12, 0xe9d5ff);
      add(new THREE.ConeGeometry(0.12, 0.56, 8), mat(0xc084fc, { ei: 0.8 }), [0, -0.58, -0.58], [1.1, 0, 0]);
    },
mechagolem: () => {
      add(new THREE.BoxGeometry(1.08, 1.12, 0.82), mat(0x334155, { m: 0.7, r: 0.3 }));
      [-0.76, 0.76].forEach(x => add(new THREE.BoxGeometry(0.38, 0.78, 0.48), mat(0x64748b, { m: 0.7 }), [x, 0.05, 0]));
      add(new THREE.BoxGeometry(0.78, 0.34, 0.2), mat(0x0f172a), [0, 0.35, 0.48]);
      visor(0.34, 0.6, 0x38bdf8);
      add(new THREE.CylinderGeometry(0.2, 0.2, 0.18, 12), mat(0x22d3ee, { ei: 1 }), [0, -0.3, 0.5], [Math.PI / 2, 0, 0]);
      add(new THREE.CylinderGeometry(0.02, 0.02, 0.4, 6), mat(0xef4444, { ei: 1.5 }), [0.3, 0.72, 0.1]);
      add(new THREE.SphereGeometry(0.05, 8, 8), mat(0xef4444, { ei: 1.5 }), [0.3, 0.94, 0.1]);
      feet(0x1e293b, -0.62);
      add(new THREE.TorusGeometry(0.62, 0.04, 8, 24), mat(0x38bdf8, { ei: 1 }), [0, 0, -0.55], [0.7, 0, 0]);
    },
shadowemperor: () => {
      add(new THREE.ConeGeometry(0.82, 1.42, 8), mat(0x1e1b4b, { emissive: 0xa855f7, ei: 0.9 }), [0, -0.05, 0]);
      add(new THREE.SphereGeometry(0.46, 14, 12), mat(0x312e81), [0, 0.3, 0.18]);
      crown(0.86);
      wings(0.2, 0x4c1d95, 0.88);
      visor(0.23, 0.58, 0xe9d5ff);
      add(new THREE.TorusGeometry(1.02, 0.05, 8, 28), new THREE.MeshBasicMaterial({ color: 0xa855f7 }), [0, 0, 0], [Math.PI / 2, 0, 0]);
      add(new THREE.BoxGeometry(0.12, 0.8, 0.12), mat(0xc084fc, { ei: 0.8 }), [0.9, -0.15, 0.2], [0, 0, -0.25]);
      add(new THREE.OctahedronGeometry(0.16), mat(0xa855f7, { ei: 1.2 }), [1.0, 0.34, 0.2]);
    },

    // ========== MÍTICOS ==========
abyssalkraken: () => {
      add(new THREE.OctahedronGeometry(0.8), mat(0x881337, { emissive: 0xf43f5e, ei: 0.8 }));
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(Math.cos(a) * 0.52, -0.5, Math.sin(a) * 0.52),
          new THREE.Vector3(Math.cos(a) * 0.8, -1.0, Math.sin(a) * 0.8),
          new THREE.Vector3(Math.cos(a) * 1.2, -1.5, Math.sin(a) * 1.2)
        ]);
        add(new THREE.TubeGeometry(curve, 12, 0.11, 6, false), mat(0xbe123c));
        for (let j = 1; j <= 2; j++) add(new THREE.SphereGeometry(0.05, 6, 6), mat(0xfda4af), [Math.cos(a) * (0.6 + j * 0.3), -0.6 - j * 0.5, Math.sin(a) * (0.6 + j * 0.3)]);
      }
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        add(new THREE.ConeGeometry(0.08, 0.35, 6), mat(0xbe123c, { ei: 0.7 }), [Math.cos(a) * 0.45, 0.85, Math.sin(a) * 0.45], [0, 0, a]);
      }
      add(new THREE.ConeGeometry(0.16, 0.22, 8), mat(0x1c1917), [0, -0.32, 0.5], [Math.PI / 2, 0, 0]);
      horns(0.88, 0xfda4af);
      eyes(0.2, 0.68, 0.24, 1.15, 0xfef08a);
    },
timetitan: () => {
      add(new THREE.TorusKnotGeometry(0.55, 0.18, 64, 12), mat(0x92400e, { emissive: 0xfbbf24, ei: 0.9 }));
      add(new THREE.ConeGeometry(0.35, 0.5, 16), mat(0xfacc15, { ei: 1 }), [0, 0.45, 0]);
      add(new THREE.ConeGeometry(0.35, 0.5, 16), mat(0xfacc15, { ei: 1 }), [0, -0.45, 0], [Math.PI, 0, 0]);
      add(new THREE.CylinderGeometry(0.08, 0.08, 0.2, 16), mat(0xfef08a), [0, 0, 0]);
      add(new THREE.CircleGeometry(0.3, 20), mat(0xfffbeb, { ei: 0.8 }), [0, 0.05, 0.56]);
      add(new THREE.BoxGeometry(0.04, 0.2, 0.02), mat(0x1c1917), [0, 0.12, 0.58], [0, 0, 0.3]);
      add(new THREE.BoxGeometry(0.04, 0.16, 0.02), mat(0x1c1917), [0.07, 0.03, 0.58], [0, 0, -1.0]);
      add(new THREE.TorusGeometry(0.95, 0.04, 8, 32), new THREE.MeshBasicMaterial({ color: 0xfef08a }), [0, 0, 0], [0.4, 0.3, 0]);
      add(new THREE.TorusGeometry(0.95, 0.04, 8, 32), new THREE.MeshBasicMaterial({ color: 0xfacc15 }), [0, 0, 0], [-0.4, 0.3, 0]);
      crown(0.86);
      visor(0.18, 0.64, 0xfef08a);
    },
cosmicphoenix: () => {
      add(new THREE.DodecahedronGeometry(0.82), mat(0x86198f, { emissive: 0xf43f5e, ei: 0.9 }));
      add(new THREE.SphereGeometry(0.4, 14, 12), mat(0xe879f9, { ei: 0.9 }), [0, 0.44, 0.18]);
      beak(0.4, 0.54, 0xfef08a);
      crown(0.92);
      wings(0.2, 0xf43f5e, 0.92);
      wings(0.12, 0x38bdf8, 0.68);
      for (let i = 0; i < 4; i++) add(new THREE.ConeGeometry(0.1, 0.45, 6), mat(0x38bdf8, { ei: 0.9 }), [(i - 1.5) * 0.2, -0.2 - i * 0.12, -0.55 - i * 0.1], [0.5, 0, 0]);
      halo(1.22, 0x38bdf8);
      for (let i = 0; i < 8; i++) add(new THREE.SphereGeometry(0.06, 8, 8), mat(0xffffff, { ei: 1 }), [Math.cos(i * 0.9) * 0.9, Math.sin(i * 1.3) * 0.8, Math.sin(i * 0.9) * 0.7]);
      eyes(0.52, 0.46, 0.18, 0.9, 0x38bdf8);
    },
voiddragon: () => {
      add(new THREE.TorusKnotGeometry(0.56, 0.19, 64, 12), mat(0x1e1b4b, { emissive: 0xf43f5e, ei: 1.1 }));
      add(new THREE.SphereGeometry(0.42, 14, 12), mat(0x312e81, { emissive: 0xf43f5e, ei: 0.7 }), [0, 0.44, 0.28]);
      snout(0.32, 0.6, 0x4c1d95, 0.36);
      add(new THREE.BoxGeometry(0.1, 0.16, 0.04), mat(0xffffff), [0.12, 0.14, 0.76]);
      add(new THREE.BoxGeometry(0.1, 0.16, 0.04), mat(0xffffff), [-0.12, 0.14, 0.76]);
      horns(0.78, 0xf43f5e);
      wings(0.2, 0x4c1d95, 0.95);
      wings(0.12, 0xf43f5e, 0.7);
      halo(1.2, 0xf43f5e);
      add(new THREE.TorusGeometry(1.15, 0.05, 8, 32), new THREE.MeshBasicMaterial({ color: 0xf43f5e }), [0, 0, 0], [Math.PI / 2, 0, 0]);
      eyes(0.56, 0.56, 0.18, 0.95, 0xf43f5e);
    },

chronoleviathan: () => {
      add(new THREE.CapsuleGeometry(0.54, 1.2, 8, 16), mat(0x881337), [0, -0.05, 0], [Math.PI / 2, 0, 0]);
      add(new THREE.ConeGeometry(0.52, 0.8, 8), mat(0xfb7185), [0, 0.02, 0.98], [Math.PI / 2, 0, 0]);
      add(new THREE.CircleGeometry(0.2, 16), mat(0xfff1f2, { ei: 0.9 }), [0, 0.24, 1.2]);
      add(new THREE.BoxGeometry(0.03, 0.14, 0.02), mat(0x1c1917), [0, 0.3, 1.22], [0, 0, 0.4]);
      add(new THREE.BoxGeometry(0.03, 0.1, 0.02), mat(0x1c1917), [0.06, 0.22, 1.22], [0, 0, -1.1]);
      [-0.6, 0.6].forEach(x => add(new THREE.BoxGeometry(0.65, 0.12, 0.42), mat(0xf43f5e, { ei: 0.8 }), [x, 0.1, -0.1], [0, 0, x < 0 ? 0.4 : -0.4]));
      horns(0.72, 0xfda4af);
      eyes(0.26, 1.02, 0.2, 0.9, 0xfef08a);
      add(new THREE.TorusGeometry(0.88, 0.045, 8, 28), mat(0xfbbf24, { ei: 0.7 }), [0, 0, 0], [0.5, 0.4, 0]);
      add(new THREE.ConeGeometry(0.2, 0.7, 8), mat(0xbe123c, { ei: 0.7 }), [0, -0.48, -0.92], [1.2, 0, 0]);
    },
solarseraph: () => {
      add(new THREE.SphereGeometry(0.58, 16, 14), mat(0xffedd5, { emissive: 0xfb923c, ei: 1 }));
      wings(0.2, 0xfbbf24, 0.92);
      wings(0.12, 0xffedd5, 0.68);
      wings(0.05, 0xffffff, 0.5);
      halo(1.12, 0xfef08a);
      add(new THREE.SphereGeometry(0.18, 10, 10), mat(0xffffff, { ei: 1.3 }), [0, 0.02, 0.58]);
      add(new THREE.ConeGeometry(0.13, 0.4, 8), mat(0xf97316, { ei: 0.8 }), [0, 0.78, 0]);
      for (let i = 0; i < 8; i++) add(new THREE.ConeGeometry(0.08, 0.34, 6), mat(0xfacc15, { ei: 1 }), [Math.cos(i * Math.PI / 4) * 0.78, Math.sin(i * Math.PI / 4) * 0.78, 0], [0, 0, i * Math.PI / 4 + Math.PI]);
      for (let i = 0; i < 5; i++) add(new THREE.ConeGeometry(0.06, 0.26, 5), mat(0xfde68a, { ei: 0.9 }), [(i - 2) * 0.24, -0.55 - (i % 2) * 0.1, 0.1], [Math.PI, 0, 0]);
      eyes(0.16, 0.54, 0.2, 0.7);
    },

    // ========== SECRETOS ==========
matrixcat: () => {
      add(new THREE.BoxGeometry(1.02, 1.02, 1.02), mat(0x020617, { emissive: 0x00f0ff, ei: 1.25 }));
      ears(0.76, true, 0x00f0ff);
      visor(0.2, 0.56, 0x22c55e);
      for (let i = 0; i < 5; i++) add(new THREE.BoxGeometry(0.25, 0.04, 0.02), new THREE.MeshBasicMaterial({ color: 0x22c55e }), [0, 0.22 + i * 0.06, 0.65]);
      for (let i = 0; i < 3; i++) add(new THREE.BoxGeometry(0.1, 0.1, 0.1), mat(0x00f0ff, { ei: 1.5 }), [0, -0.2 - i * 0.2, -0.65], [0, 0, i * 0.5]);
      for (let i = 0; i < 6; i++) add(new THREE.BoxGeometry(0.08, 0.08, 0.08), mat(0x00f0ff, { ei: 1.5 }), [(Math.random() - 0.5) * 1.2, (Math.random() - 0.5) * 1.2, (Math.random() - 0.5) * 1.2], [Math.random(), Math.random(), Math.random()]);
      feet(0x00f0ff);
    },
omnicapy: () => {
      add(new THREE.SphereGeometry(0.82, 22, 20), mat(0x67e8f9, { ei: 0.7, m: 0.3 }));
      add(new THREE.SphereGeometry(0.3, 12, 10), mat(0xa5f3fc, { ei: 0.8 }), [0, -0.05, 0.72], [0, 0, 0], [1, 0.75, 0.9]);
      ears(0.72, false, 0x22d3ee);
      crown(0.96);
      wings(0.22, 0x00f0ff, 1.0);
      wings(0.14, 0xfef08a, 0.7);
      halo(1.26, 0xfef08a);
      add(new THREE.TorusGeometry(1.05, 0.045, 8, 32), new THREE.MeshBasicMaterial({ color: 0x00f0ff }), [0, 0, 0], [Math.PI / 3, 0, 0]);
      add(new THREE.TorusGeometry(1.05, 0.045, 8, 32), new THREE.MeshBasicMaterial({ color: 0xfef08a }), [0, 0, 0], [-Math.PI / 3, 0, 0]);
      add(new THREE.CylinderGeometry(0.04, 0.04, 1.2, 8), mat(0x00f0ff, { ei: 1 }), [1.1, 0.2, 0], [0, 0, 0.3]);
      add(new THREE.BoxGeometry(0.4, 0.06, 0.06), mat(0x00f0ff, { ei: 1 }), [1.1, 0.8, 0], [0, 0, 0.3]);
      add(new THREE.BoxGeometry(0.4, 0.06, 0.06), mat(0x00f0ff, { ei: 1 }), [1.1, 0.6, 0], [0, 0, 0.3]);
      add(new THREE.BoxGeometry(0.4, 0.06, 0.06), mat(0x00f0ff, { ei: 1 }), [1.1, 0.4, 0], [0, 0, 0.3]);
      eyes(0.24, 0.78, 0.22, 1.1, 0xfef08a);
      feet(0x22d3ee);
    },
    orbcreator: () => {
      // El Creador de Orbes: entidad cósmica oscura con un gran ojo central brillante, 3 anillos orbitales inclinados con mini-orbes de colores girando alrededor, alas divinas y corona suprema
      add(new THREE.DodecahedronGeometry(0.82), mat(0x0f172a, { emissive: 0x00f0ff, ei: 1.3 }));
      // Gran ojo central
      add(new THREE.SphereGeometry(0.32, 16, 16), new THREE.MeshBasicMaterial({ color: 0xffffff }), [0, 0.12, 0.68]);
      add(new THREE.SphereGeometry(0.16, 12, 12), new THREE.MeshBasicMaterial({ color: 0x00f0ff }), [0, 0.12, 0.94]);
      // 3 anillos orbitales con mini-orbes
      const orbitColors = [0x00f0ff, 0xfef08a, 0xf472b6];
      for (let i = 0; i < 3; i++) {
        const ring = new THREE.TorusGeometry(1.12, 0.045, 8, 36);
        const ringMat = new THREE.MeshBasicMaterial({ color: orbitColors[i] });
        add(ring, ringMat, [0, 0, 0], [Math.PI / 2.4, i * 0.8, 0]);
        // Mini-orbes en el anillo
        for (let j = 0; j < 6; j++) {
          const a = (j / 6) * Math.PI * 2;
          add(new THREE.SphereGeometry(0.06, 8, 8), new THREE.MeshBasicMaterial({ color: orbitColors[i] }), [Math.cos(a) * 1.12, Math.sin(a) * 1.12 * Math.sin(i * 0.8), Math.sin(a) * 1.12 * Math.cos(i * 0.8)]);
        }
      }
      crown(0.96);
      wings(0.22, 0x00f0ff, 1.05);
      halo(1.28, 0xffffff);
    },
    chaosking: () => {
      add(new THREE.DodecahedronGeometry(0.72), mat(0x020617, { emissive: 0x00f0ff, ei: 1.4 }));
      add(new THREE.SphereGeometry(0.34, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffffff }), [0, 0.12, 0.62]);
      add(new THREE.SphereGeometry(0.17, 12, 10), new THREE.MeshBasicMaterial({ color: 0x00f0ff }), [0, 0.12, 0.9]);
      horns(0.82, 0x00f0ff); wings(0.12, 0xa855f7, 0.9); crown(1.02);
      [0, 1, 2].forEach(i => add(new THREE.TorusGeometry(0.92 + i * 0.16, 0.035, 8, 28), new THREE.MeshBasicMaterial({ color: [0x00f0ff, 0xf43f5e, 0xa855f7][i] }), [0, 0, 0], [Math.PI / 2, i * 0.6, 0]));
      halo(1.32, 0xfef08a);
    },

    // ========== NUEVOS COMUNES ==========
oldshoe: () => {
      add(new THREE.BoxGeometry(1.0, 0.34, 0.6), mat(0x92400e), [0, -0.26, 0.05]);
      add(new THREE.SphereGeometry(0.34, 12, 10), mat(0xa16207), [0.32, -0.18, 0.05], [0, 0, 0], [1, 0.7, 1]);
      add(new THREE.BoxGeometry(1.04, 0.12, 0.64), mat(0x57534e), [0, -0.44, 0.05]);
      for (let i = 0; i < 3; i++) add(new THREE.BoxGeometry(0.3, 0.05, 0.05), mat(0xe5e7eb), [-0.1 + i * 0.12, -0.04 + i * 0.06, 0.32]);
      add(new THREE.TorusGeometry(0.09, 0.03, 6, 12), mat(0xe5e7eb), [-0.28, 0.02, 0.34]);
      add(new THREE.SphereGeometry(0.12, 10, 8), mat(0x1c1917), [0.3, -0.1, 0.28], [0, 0, 0], [1, 0.7, 1]);
      add(new THREE.BoxGeometry(0.16, 0.16, 0.02), mat(0x38bdf8), [-0.3, -0.2, 0.33], [0, 0, 0.5]);
      eyes(0.02, 0.44, 0.18, 0.7);
      feet(0x44403c, -0.5);
    },
crushedcan: () => {
      add(new THREE.CylinderGeometry(0.4, 0.44, 0.9, 14), mat(0x9ca3af), [0, 0, 0], [0, 0, 0.12], [1, 0.82, 1]);
      add(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 14), mat(0x6b7280), [0, 0.42, 0]);
      add(new THREE.SphereGeometry(0.12, 8, 8), mat(0x4b5563), [-0.2, 0.1, 0.36]);
      add(new THREE.SphereGeometry(0.1, 8, 8), mat(0x4b5563), [0.24, -0.12, 0.34]);
      add(new THREE.SphereGeometry(0.08, 8, 8), mat(0x4b5563), [0.05, 0.3, 0.38]);
      add(new THREE.BoxGeometry(0.5, 0.16, 0.06), mat(0xef4444), [0, 0.06, 0.42]);
      add(new THREE.TorusGeometry(0.1, 0.025, 6, 12), mat(0xe5e7eb), [0.12, 0.4, 0.3], [1.2, 0, 0]);
      eyes(0.16, 0.4, 0.2, 0.9);
      feet(0x374151, -0.5);
    },
dirtySock: () => {
      add(new THREE.CylinderGeometry(0.26, 0.28, 0.9, 12), mat(0xe5e7eb), [0, 0.18, 0]);
      add(new THREE.SphereGeometry(0.3, 12, 10), mat(0xe5e7eb), [0, -0.28, 0.14], [0, 0, 0], [1, 0.8, 1.2]);
      add(new THREE.CylinderGeometry(0.28, 0.26, 0.2, 12), mat(0xd1d5db), [0, 0.6, 0]);
      add(new THREE.SphereGeometry(0.08, 8, 8), mat(0x9ca3af), [0.1, -0.05, 0.3]);
      add(new THREE.SphereGeometry(0.06, 8, 8), mat(0x9ca3af), [-0.14, 0.2, 0.26]);
      add(new THREE.BoxGeometry(0.18, 0.18, 0.02), mat(0x84cc16), [0.12, 0.4, 0.28], [0, 0, 0.3]);
      for (let i = 0; i < 3; i++) add(new THREE.TorusGeometry(0.08 + i * 0.03, 0.015, 6, 12), new THREE.MeshBasicMaterial({ color: 0xa3e635, transparent: true, opacity: 0.5 - i * 0.12 }), [0, 0.9 + i * 0.12, 0], [Math.PI / 2, 0, 0]);
      eyes(0.24, 0.26, 0.14, 0.7);
      feet(0xd1d5db, -0.5);
    },
boringrock: () => {
      add(new THREE.DodecahedronGeometry(0.66, 0), mat(0x6b7280), [0, 0, 0], [0.3, 0.5, 0.1], [1.1, 0.9, 1]);
      const bored = new THREE.MeshBasicMaterial({ color: 0x1f2937 });
      [-0.2, 0.2].forEach(x => add(new THREE.BoxGeometry(0.16, 0.03, 0.02), bored, [x, 0.1, 0.56]));
      add(new THREE.BoxGeometry(0.24, 0.03, 0.02), bored, [0, -0.14, 0.58]);
      for (let i = 0; i < 3; i++) add(new THREE.ConeGeometry(0.05, 0.16, 5), mat(0x4d7c0f), [0.2 + i * 0.1, 0.52 + (i % 2) * 0.06, -0.1], [-0.4, 0, (i - 1) * 0.3]);
      add(new THREE.SphereGeometry(0.05, 6, 6), mat(0x111827), [0.5, 0.5, 0.2]);
      add(new THREE.SphereGeometry(0.05, 6, 6), mat(0x111827), [0.58, 0.58, 0.3]);
      feet(0x4b5563, -0.5);
    },

    // ========== NUEVOS NO COMUNES ==========
brokenumbrella: () => {
      add(new THREE.SphereGeometry(0.72, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(0x0ea5e9), [0, 0.3, 0]);
      add(new THREE.CylinderGeometry(0.05, 0.05, 1.1, 8), mat(0x475569), [0, -0.2, 0]);
      add(new THREE.CylinderGeometry(0.05, 0.05, 0.4, 8), mat(0x475569), [0.12, -0.75, 0], [0, 0, 0.6]);
      for (let i = 0; i < 4; i++) add(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 5), mat(0x94a3b8), [(i - 1) * 0.3, 0.5, 0.2], [0.4, 0, (i - 1) * 0.4 + 0.3]);
      for (let i = 0; i < 4; i++) add(new THREE.SphereGeometry(0.06, 8, 8), new THREE.MeshBasicMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.75 }), [-0.7 + i * 0.45, -0.5 - (i % 2) * 0.25, 0.5]);
      eyes(0.02, 0.42, 0.2, 0.85);
      feet(0x334155, -0.55);
    },
burnttoast: () => {
      add(new THREE.BoxGeometry(0.96, 1.0, 0.34), mat(0x1c1917), [0, 0, 0]);
      add(new THREE.BoxGeometry(1.0, 1.04, 0.05), mat(0x0a0a0a), [0, 0, 0.19]);
      add(new THREE.SphereGeometry(0.14, 8, 8), mat(0x292524), [0.24, 0.32, 0.2]);
      add(new THREE.SphereGeometry(0.1, 8, 8), mat(0x292524), [-0.26, -0.14, 0.2]);
      for (let i = 0; i < 3; i++) add(new THREE.SphereGeometry(0.1 + i * 0.03, 8, 8), new THREE.MeshBasicMaterial({ color: 0x9ca3af, transparent: true, opacity: 0.5 - i * 0.12 }), [0.1 * (i - 1), 0.7 + i * 0.2, 0]);
      eyes(0.18, 0.24, 0.24, 0.9, 0xef4444);
      add(new THREE.BoxGeometry(0.24, 0.04, 0.02), new THREE.MeshBasicMaterial({ color: 0xef4444 }), [0, -0.14, 0.22]);
      feet(0x0a0a0a, -0.5);
    },
flatball: () => {
      add(new THREE.SphereGeometry(0.7, 16, 12), mat(0xcbd5e1), [0, -0.1, 0], [0, 0, 0], [1.15, 0.5, 1.05]);
      add(new THREE.BoxGeometry(0.24, 0.14, 0.02), mat(0xdc2626), [0.22, 0.16, 0.36], [0, 0, 0.3]);
      add(new THREE.TorusGeometry(0.2, 0.03, 6, 16), mat(0x1f2937), [-0.1, 0.05, 0.42]);
      add(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 6), mat(0x64748b), [0.62, 0.32, 0.2], [0.7, 0, 0]);
      for (let i = 0; i < 3; i++) add(new THREE.SphereGeometry(0.05, 8, 8), new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.6 }), [0.8 + i * 0.1, 0.5 + i * 0.1, 0.2]);
      eyes(0.06, 0.5, 0.22, 0.9, 0x1f2937);
      feet(0x64748b, -0.36);
    },
emptymug: () => {
      add(new THREE.CylinderGeometry(0.4, 0.34, 0.7, 16), mat(0xf1f5f9), [0, 0, 0]);
      add(new THREE.CylinderGeometry(0.34, 0.34, 0.05, 16), mat(0x1e293b), [0, 0.34, 0]);
      add(new THREE.TorusGeometry(0.2, 0.07, 8, 16), mat(0xf1f5f9), [0.42, 0.02, 0], [0, Math.PI / 2, 0]);
      add(new THREE.TorusGeometry(0.14, 0.02, 6, 14, Math.PI * 0.7), mat(0xd6c7a8), [0.05, 0.36, 0.2], [1.4, 0, 0.4]);
      add(new THREE.BoxGeometry(0.1, 0.22, 0.02), mat(0xfacc15), [0.08, 0.24, 0.3], [0, 0, 0.2]);
      add(new THREE.TorusGeometry(0.1, 0.015, 6, 14), mat(0x92400e, { ei: 0.2, m: 0.2 }), [0.24, -0.2, 0.33], [1.2, 0, 0.3]);
      add(new THREE.SphereGeometry(0.05, 6, 6), mat(0x111827), [0.5, 0.6, 0.2]);
      eyes(0.16, 0.36, 0.2, 0.85);
      feet(0xcbd5e1, -0.4);
    },

    // ========== NUEVOS RAROS ==========
rustybucket: () => {
      add(new THREE.CylinderGeometry(0.44, 0.34, 0.8, 14), mat(0xb45309), [0, 0, 0]);
      add(new THREE.TorusGeometry(0.42, 0.05, 6, 18, Math.PI), mat(0x57534e), [0, 0.42, 0]);
      add(new THREE.CylinderGeometry(0.46, 0.46, 0.06, 14), mat(0x92400e), [0, 0.42, 0]);
      for (let i = 0; i < 4; i++) add(new THREE.SphereGeometry(0.07, 6, 6), mat(0x78350f), [(i - 1.5) * 0.16, -0.1 + (i % 2) * 0.3, 0.34]);
      add(new THREE.SphereGeometry(0.07, 6, 6), mat(0x78350f), [0.3, -0.32, 0.2]);
      add(new THREE.ConeGeometry(0.1, 0.34, 6), mat(0xe2e8f0), [0.18, 0.5, 0.1], [0.5, 0, -0.5]);
      for (let i = 0; i < 3; i++) add(new THREE.BoxGeometry(0.1, 0.02, 0.06), mat(0xf8fafc), [0.14 - i * 0.06, 0.72 + i * 0.12, 0.16]);
      eyes(0.1, 0.4, 0.2, 0.9);
      feet(0x44403c, -0.44);
    },
meltedcone: () => {
      add(new THREE.ConeGeometry(0.34, 0.8, 12), mat(0xd97706), [0, -0.2, 0], [Math.PI, 0, 0]);
      add(new THREE.SphereGeometry(0.4, 14, 12), mat(0xfbcfe8), [0, 0.28, 0]);
      add(new THREE.SphereGeometry(0.3, 12, 10), mat(0xfff7ed), [0, 0.62, 0]);
      add(new THREE.SphereGeometry(0.06, 6, 6), mat(0xef4444), [0, 0.88, 0.05]);
      for (let i = 0; i < 4; i++) add(new THREE.SphereGeometry(0.1, 8, 8), mat(0xf9a8d4), [(i - 1.5) * 0.16, -0.05 - (i % 2) * 0.1, 0.3]);
      add(new THREE.SphereGeometry(0.08, 8, 8), mat(0xf9a8d4), [0.34, 0.05, 0.18], [0, 0, 0], [1, 1.4, 1]);
      eyes(0.3, 0.34, 0.2, 0.85);
      feet(0xb45309, -0.55);
    },
squarewheel: () => {
      add(new THREE.BoxGeometry(0.9, 0.9, 0.24), mat(0x1f2937), [0, 0, 0], [0, 0, 0.2]);
      add(new THREE.CylinderGeometry(0.12, 0.12, 0.4, 12), mat(0x6b7280), [0, 0, 0], [Math.PI / 2, 0, 0]);
      add(new THREE.TorusGeometry(0.16, 0.04, 6, 14), mat(0x9ca3af), [0, 0, 0.2]);
      for (let i = 0; i < 8; i++) add(new THREE.BoxGeometry(0.08, 0.05, 0.06), mat(0x111827), [-0.3 + (i % 4) * 0.2, i < 4 ? -0.46 : 0.46, 0.13]);
      for (let i = 0; i < 3; i++) add(new THREE.BoxGeometry(0.3, 0.03, 0.02), mat(0x94a3b8), [0.55 + i * 0.12, 0.1 + i * 0.14, 0.1], [0, 0, 0.5]);
      eyes(0.1, 0.16, 0.22, 0.85, 0x111827);
      feet(0x111827, -0.5);
    },
brokentv: () => {
      add(new THREE.BoxGeometry(1.0, 0.82, 0.7), mat(0x475569), [0, 0, 0]);
      add(new THREE.BoxGeometry(0.8, 0.6, 0.06), new THREE.MeshBasicMaterial({ color: 0x0f172a }), [0, 0.04, 0.38]);
      for (let i = 0; i < 6; i++) add(new THREE.BoxGeometry(0.7, 0.03, 0.02), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xe2e8f0 : 0x94a3b8 }), [0, -0.2 + i * 0.1, 0.42]);
      add(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 5), mat(0x9ca3af), [0.2, 0.6, 0], [0, 0, 0.5]);
      add(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 5), mat(0x9ca3af), [-0.2, 0.6, 0], [0, 0, -0.5]);
      add(new THREE.CylinderGeometry(0.03, 0.03, 0.06, 8), mat(0xe2e8f0), [0.62, -0.12, 0.36], [Math.PI / 2, 0, 0]);
      add(new THREE.CylinderGeometry(0.03, 0.03, 0.06, 8), mat(0x94a3b8), [0.62, -0.26, 0.36], [Math.PI / 2, 0, 0]);
      add(new THREE.BoxGeometry(0.3, 0.18, 0.06), mat(0x1c1917), [0.45, 0.55, 0.3], [0, 0, 0.4]);
      add(new THREE.CircleGeometry(0.09, 12), mat(0x38bdf8, { ei: 1 }), [0.45, 0.68, 0.35], [-1.2, 0.4, 0]);
      eyes(0.12, 0.38, 0.2, 0.8);
      feet(0x334155, -0.45);
    },

    // ========== NUEVOS ÉPICOS ==========
neonphoenix: () => {
      add(new THREE.OctahedronGeometry(0.76), mat(0x22d3ee, { emissive: 0x22d3ee, ei: 1 }));
      add(new THREE.SphereGeometry(0.38, 14, 12), mat(0x67e8f9, { ei: 1 }), [0, 0.44, 0.14]);
      beak(0.4, 0.48, 0xfef08a);
      wings(0.18, 0x22d3ee, 0.85);
      for (let i = 0; i < 5; i++) add(new THREE.ConeGeometry(0.1, 0.32, 6), mat(0x67e8f9, { ei: 1 }), [(i - 2) * 0.16, 0.5 + (i % 2) * 0.12, -0.1]);
      for (let i = 0; i < 4; i++) add(new THREE.ConeGeometry(0.09, 0.4, 6), mat(0x38bdf8, { ei: 0.9 }), [(i - 1.5) * 0.18, -0.15 - i * 0.12, -0.5 - i * 0.12], [0.5, 0, 0]);
      halo(1.1, 0x22d3ee);
      eyes(0.5, 0.42, 0.16, 0.85, 0xfef08a);
    },
crystalhydra: () => {
      add(new THREE.DodecahedronGeometry(0.7), mat(0x67e8f9, { emissive: 0x22d3ee, ei: 0.9 }));
      for (let h = -1; h <= 1; h++) {
        add(new THREE.CylinderGeometry(0.14, 0.2, 0.5, 8), mat(0x0ea5e9, { ei: 0.8 }), [h * 0.44, 0.42, 0.05], [0, 0, h * -0.35]);
        add(new THREE.ConeGeometry(0.2, 0.5, 6), mat(0x22d3ee, { ei: 1 }), [h * 0.56, 0.78, 0.12], [0, 0, h * -0.4]);
        add(new THREE.OctahedronGeometry(0.16), mat(0xffffff, { ei: 1.2 }), [h * 0.72, 1.02, 0.14]);
      }
      for (let i = 0; i < 4; i++) add(new THREE.ConeGeometry(0.08, 0.3, 5), mat(0xa5f3fc, { ei: 1 }), [(i - 1.5) * 0.2, 0.2, -0.4], [0.3, 0, 0]);
      wings(0.1, 0x22d3ee, 0.6);
      halo(1.15, 0x67e8f9);
      feet(0x0e7490, -0.5);
    },
thunderknight: () => {
      add(new THREE.BoxGeometry(0.86, 1.0, 0.6), mat(0xfde047, { emissive: 0xfacc15, ei: 0.8, m: 0.5 }));
      add(new THREE.SphereGeometry(0.34, 12, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xfacc15, { m: 0.5 }), [0, 0.5, 0]);
      visor(0.16, 0.34, 0xffffff);
      add(new THREE.ConeGeometry(0.1, 0.4, 5), mat(0x38bdf8, { ei: 1.2 }), [0, 0.86, 0]);
      add(new THREE.CylinderGeometry(0.05, 0.05, 1.0, 8), mat(0x92400e), [0.72, -0.1, 0.15], [0, 0, -0.5]);
      add(new THREE.BoxGeometry(0.4, 0.08, 0.1), mat(0xfbbf24, { ei: 0.8 }), [0.96, -0.55, 0.15]);
      add(new THREE.ConeGeometry(0.09, 0.5, 4), mat(0xe2e8f0, { m: 0.8 }), [1.1, -0.3, 0.15], [0, 0, Math.PI]);
      add(new THREE.CircleGeometry(0.32, 16), mat(0xfacc15, { ei: 0.5, m: 0.4 }), [-0.78, -0.15, 0.25], [0, 1.2, 0]);
      for (let i = 0; i < 3; i++) add(new THREE.BoxGeometry(0.06, 0.3, 0.06), mat(0x38bdf8, { ei: 1.2 }), [(i - 1) * 0.5, 0.1, -0.2], [0, 0, (i - 1) * 0.5]);
      halo(1.18, 0xfef08a);
      feet(0x92400e, -0.55);
    },

    // ========== NUEVOS MÍTICOS ==========
galaxytitan: () => {
      add(new THREE.DodecahedronGeometry(0.82), mat(0x1e1b4b, { emissive: 0xf43f5e, ei: 1 }));
      for (let i = 0; i < 10; i++) add(new THREE.SphereGeometry(0.06, 6, 6), mat(0xffffff, { ei: 1.2 }), [(Math.random() - 0.5) * 1.4, (Math.random() - 0.5) * 1.4, (Math.random() - 0.5) * 1.4]);
      add(new THREE.TorusGeometry(1.0, 0.05, 8, 32), new THREE.MeshBasicMaterial({ color: 0xf43f5e }), [0, 0, 0], [Math.PI / 2.4, 0, 0]);
      add(new THREE.TorusGeometry(1.0, 0.05, 8, 32), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }), [0, 0, 0], [-Math.PI / 2.4, 0, 0]);
      add(new THREE.TorusGeometry(0.7, 0.06, 8, 24), mat(0x4c1d95, { ei: 0.9 }), [0, -0.15, 0.45], [1.35, 0, 0]);
      horns(0.9, 0xf43f5e);
      wings(0.2, 0x4c1d95, 0.9);
      halo(1.25, 0xf43f5e);
      eyes(0.2, 0.66, 0.24, 1.15, 0xfef08a);
    },
infernooverlord: () => {
      add(new THREE.SphereGeometry(0.4, 14, 12), mat(0x7f1d1d, { emissive: 0xef4444, ei: 0.6 }), [0, 0.4, 0.06]);
      horns(0.66, 0xf97316);
      add(new THREE.SphereGeometry(0.06, 8, 8), mat(0xfef08a, { ei: 1.5 }), [-0.3, 0.46, 0.36]);
      add(new THREE.SphereGeometry(0.06, 8, 8), mat(0xfef08a, { ei: 1.5 }), [0.3, 0.46, 0.36]);
      add(new THREE.BoxGeometry(0.72, 0.66, 0.44), mat(0x111827, { m: 0.3, r: 0.6 }), [0, -0.14, 0.02]);
      add(new THREE.BoxGeometry(0.26, 0.3, 0.05), mat(0xf8fafc), [0, 0.0, 0.25]);
      add(new THREE.BoxGeometry(0.1, 0.26, 0.04), mat(0xdc2626), [0, -0.04, 0.27], [0, 0, 0.15]);
      [-0.26, 0.26].forEach(x => add(new THREE.BoxGeometry(0.2, 0.36, 0.24), mat(0x1e293b), [x, -0.62, 0.05]));
      [-0.26, 0.26].forEach(x => add(new THREE.BoxGeometry(0.22, 0.1, 0.36), mat(0x0c0a09), [x, -0.8, 0.12]));
      wings(0.1, 0x450a0a, 0.85);
      for (let i = 0; i < 6; i++) add(new THREE.ConeGeometry(0.1, 0.3 + (i % 3) * 0.12, 6), mat(0xf97316, { ei: 1.2 }), [Math.cos(i * 1.05) * 0.5, 0.72 + (i % 3) * 0.15, Math.sin(i * 1.05) * 0.4]);
      eyes(0.44, 0.4, 0.2, 0.85, 0xfef08a);
    },
celestialdragon: () => {
      add(new THREE.TorusKnotGeometry(0.54, 0.19, 64, 12), mat(0xfbbf24, { emissive: 0xf43f5e, ei: 1 }));
      add(new THREE.SphereGeometry(0.42, 14, 12), mat(0xfde047, { ei: 0.8 }), [0, 0.44, 0.3]);
      snout(0.34, 0.62, 0xfde047, 0.38);
      add(new THREE.BoxGeometry(0.4, 0.03, 0.05), mat(0xfef08a, { ei: 0.9 }), [0.12, 0.2, 0.85], [0, 0, 0.4]);
      add(new THREE.BoxGeometry(0.4, 0.03, 0.05), mat(0xfef08a, { ei: 0.9 }), [-0.12, 0.2, 0.85], [0, 0, -0.4]);
      horns(0.78, 0xfef08a);
      wings(0.2, 0xfbbf24, 0.95);
      wings(0.12, 0x38bdf8, 0.7);
      halo(1.22, 0xfef08a);
      halo(1.4, 0x38bdf8);
      for (let i = 0; i < 5; i++) add(new THREE.OctahedronGeometry(0.1), mat(0xffffff, { ei: 1.2 }), [(i - 2) * 0.34, 0.7 + (i % 2) * 0.16, -0.1]);
      crown(0.98);
      eyes(0.54, 0.56, 0.18, 0.9, 0xf43f5e);
    },

    // ========== NUEVOS SECRETOS ==========
    omegavortex: () => {
      // Vórtice Omega: remolino cósmico con anillos concéntricos y ojo central
      add(new THREE.SphereGeometry(0.4, 16, 14), new THREE.MeshBasicMaterial({ color: 0x020617 }), [0, 0, 0]);
      add(new THREE.SphereGeometry(0.2, 12, 12), new THREE.MeshBasicMaterial({ color: 0x00f0ff }), [0, 0, 0.34]);
      for (let i = 0; i < 4; i++) add(new THREE.TorusGeometry(0.6 + i * 0.18, 0.04, 8, 32), new THREE.MeshBasicMaterial({ color: [0x00f0ff, 0xf43f5e, 0xa855f7, 0xfef08a][i] }), [0, 0, 0], [i * 0.5, i * 0.6, 0]);
      wings(0.2, 0x00f0ff, 1.0);
      halo(1.3, 0xffffff);
      crown(1.0);
    },
    eternalarchitect: () => {
      // Arquitecto Eterno: entidad cósmica con gran ojo, anillos orbitales, alas y corona suprema
      add(new THREE.DodecahedronGeometry(0.82), mat(0x0f172a, { emissive: 0x00f0ff, ei: 1.3 }));
      add(new THREE.SphereGeometry(0.3, 16, 16), new THREE.MeshBasicMaterial({ color: 0xffffff }), [0, 0.12, 0.66]);
      add(new THREE.SphereGeometry(0.15, 12, 12), new THREE.MeshBasicMaterial({ color: 0x00f0ff }), [0, 0.12, 0.92]);
      for (let i = 0; i < 3; i++) add(new THREE.TorusGeometry(1.05, 0.04, 8, 32), new THREE.MeshBasicMaterial({ color: [0x00f0ff, 0xfef08a, 0xf472b6][i] }), [0, 0, 0], [Math.PI / 2.4, i * 0.8, 0]);
      crown(0.98);
      wings(0.22, 0x00f0ff, 1.05);
      halo(1.3, 0xffffff);
      horns(0.84, 0x00f0ff);
    },
blueberryblob: () => {
      add(new THREE.SphereGeometry(0.65, 16, 14), mat(), [0, -0.05, 0], [0, 0, 0], [1, 0.8, 1]);
      add(new THREE.SphereGeometry(0.2, 10, 8), mat(0x312e81), [0, 0.55, 0]);
      add(new THREE.ConeGeometry(0.09, 0.2, 6), mat(0x4d7c0f), [0.05, 0.72, 0], [0, 0, 0.4]);
      add(new THREE.SphereGeometry(0.1, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 }), [-0.2, 0.28, 0.44]);
      for (let i = 0; i < 3; i++) add(new THREE.SphereGeometry(0.07, 8, 8), mat(0x4c1d95), [0.55 + i * 0.12, -0.3 - i * 0.1, 0.2]);
      eyes(0.12, 0.55);
      feet(0x4338ca);
    },
cheesemouse: () => {
      add(new THREE.ConeGeometry(0.72, 1.1, 6), mat(), [0, 0, 0], [0, Math.PI / 6, 0]);
      add(new THREE.SphereGeometry(0.09, 8, 8), mat(0xfde68a), [0.1, -0.1, 0.5]);
      add(new THREE.SphereGeometry(0.07, 8, 8), mat(0xfde68a), [-0.05, 0.15, 0.48]);
      ears(0.55, false, 0xf472b6);
      for (const s of [-1, 1]) for (let i = 0; i < 2; i++) add(new THREE.BoxGeometry(0.3, 0.02, 0.02), mat(0xf8fafc), [s * 0.3, 0.04 - i * 0.1, 0.52], [0, 0, s * (0.25 - i * 0.3)]);
      add(new THREE.CylinderGeometry(0.03, 0.06, 0.8, 7), mat(0xf472b6), [0, -0.25, -0.65], [1.2, 0, 0]);
      eyes(0.12, 0.46);
      feet(0xfacc15);
    },
sleepycloud: () => {
      add(new THREE.SphereGeometry(0.48, 12, 10), mat(), [-0.38, 0, 0]);
      add(new THREE.SphereGeometry(0.58, 12, 10), mat(), [0.15, 0.08, 0]);
      add(new THREE.SphereGeometry(0.4, 12, 10), mat(), [0.55, -0.02, 0]);
      add(new THREE.ConeGeometry(0.34, 0.5, 12), mat(0xdc2626), [0.1, 0.66, 0], [0, 0, 0.3]);
      add(new THREE.SphereGeometry(0.09, 8, 8), mat(0xf8fafc), [0.24, 0.92, 0]);
      for (let i = 0; i < 2; i++) add(new THREE.BoxGeometry(0.16, 0.05, 0.03), mat(0x94a3b8), [-0.1 - i * 0.2, 0.5 + i * 0.22, 0.4], [0, 0, -0.5 + i * 0.9]);
      add(new THREE.BoxGeometry(0.36, 0.04, 0.04), mat(0x475569), [0, 0.08, 0.49]);
      halo(0.85, 0x7dd3fc);
    },
tinycoconut: () => {
      add(new THREE.SphereGeometry(0.62, 14, 12), mat(), [0, 0, 0], [0, 0, 0], [0.9, 1.1, 0.9]);
      add(new THREE.SphereGeometry(0.42, 12, 10), mat(0xfef3c7), [0, 0.1, 0.27]);
      add(new THREE.ConeGeometry(0.12, 0.3, 5), mat(0x22c55e), [0.15, 0.73, 0]);
      [-1, 1].forEach(s => {
        add(new THREE.CylinderGeometry(0.03, 0.03, 0.36, 6), mat(0x92400e), [s * 0.72, -0.1, 0.1], [0, 0, s * 0.5]);
        add(new THREE.SphereGeometry(0.12, 8, 8), mat(0xfacc15), [s * 0.84, 0.1, 0.1]);
      });
      add(new THREE.CylinderGeometry(0.4, 0.44, 0.1, 12), mat(0xd97706), [0, 0.62, 0]);
      add(new THREE.ConeGeometry(0.34, 0.34, 12), mat(0xfbbf24), [0, 0.78, 0]);
      eyes(0.1, 0.58);
      feet(0x78350f);
    },
bubblejelly: () => {
      add(new THREE.SphereGeometry(0.62, 14, 12), mat(0xc4b5fd, { ei: 0.5, r: 0.1 }), [0, 0.35, 0], [0, 0, 0], [1, 0.85, 1]);
      add(new THREE.SphereGeometry(0.2, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 }), [0, 0.42, 0.18]);
      for (let i = 0; i < 5; i++) add(new THREE.CylinderGeometry(0.06, 0.12, 0.6, 7), mat(0xa78bfa, { ei: 0.4 }), [(i - 2) * 0.22, -0.38, 0]);
      for (let i = 0; i < 5; i++) add(new THREE.SphereGeometry(0.07 + (i % 2) * 0.04, 8, 8), new THREE.MeshBasicMaterial({ color: 0xe9d5ff, transparent: true, opacity: 0.8 }), [Math.cos(i * 1.4) * (0.55 + (i % 2) * 0.25), 0.1 + (i % 3) * 0.3, Math.sin(i * 1.4) * 0.5]);
      eyes(0.3, 0.53);
    },
robobee: () => {
      add(new THREE.SphereGeometry(0.62, 12, 10), mat(0xfacc15, { ei: 0.4 }), [0, 0, 0], [0, 0, 0], [1, 0.8, 1]);
      for (const z of [-0.18, 0.12, 0.42]) add(new THREE.BoxGeometry(1.08, 0.15, 0.15), mat(0x111827), [0, -0.08, z]);
      wings(0.42, 0xe0f2fe, 0.42);
      add(new THREE.CylinderGeometry(0.02, 0.02, 0.3, 5), mat(0x0f172a), [-0.12, 0.5, 0.3], [0, 0, 0.3]);
      add(new THREE.CylinderGeometry(0.02, 0.02, 0.3, 5), mat(0x0f172a), [0.12, 0.5, 0.3], [0, 0, -0.3]);
      add(new THREE.SphereGeometry(0.05, 8, 8), mat(0xef4444, { ei: 1.5 }), [-0.12, 0.66, 0.34]);
      add(new THREE.SphereGeometry(0.05, 8, 8), mat(0xef4444, { ei: 1.5 }), [0.12, 0.66, 0.34]);
      add(new THREE.ConeGeometry(0.08, 0.3, 8), mat(0x64748b, { m: 0.8, r: 0.2 }), [0, -0.6, 0], [Math.PI, 0, 0]);
      eyes(0.15, 0.55);
    },
pancakepup: () => {
      for (let i = 0; i < 3; i++) add(new THREE.CylinderGeometry(0.58, 0.58, 0.19, 16), mat(i ? 0xfbbf24 : 0xfde68a), [0, -0.25 + i * 0.2, 0]);
      add(new THREE.BoxGeometry(0.2, 0.08, 0.14), mat(0xfef08a, { ei: 0.6 }), [0.06, 0.36, 0]);
      for (let i = 0; i < 4; i++) add(new THREE.SphereGeometry(0.06, 8, 8), mat(0xd97706, { ei: 0.3 }), [-0.3 + i * 0.16, 0.22, 0.5]);
      ears(0.42, true, 0x92400e);
      add(new THREE.SphereGeometry(0.08, 8, 8), mat(0x1c1917), [0, 0.1, 0.6]);
      add(new THREE.TorusGeometry(0.14, 0.05, 8, 14, Math.PI), mat(0x92400e), [0, 0.05, -0.58], [0, 1.2, 0]);
      eyes(0.2, 0.56);
      feet(0x92400e, -0.65);
    },
moonmoth: () => {
      add(new THREE.CapsuleGeometry(0.22, 0.5, 8, 12), mat(), [0, -0.05, 0], [Math.PI / 2.2, 0, 0]);
      add(new THREE.SphereGeometry(0.3, 12, 10), mat(0xc7d2fe), [0, 0.4, 0.08]);
      wings(0.1, 0x818cf8, 1.1);
      [-0.16, 0.16].forEach(x => add(new THREE.CylinderGeometry(0.035, 0.04, 0.58, 6), mat(0xfef08a), [x, 0.68, 0.06], [0, 0, x < 0 ? 0.35 : -0.35]));
      add(new THREE.TorusGeometry(0.16, 0.05, 8, 16, Math.PI), mat(0xfef9c3, { ei: 1 }), [0, 0.86, -0.2], [0, 0, Math.PI]);
      for (let i = 0; i < 5; i++) add(new THREE.OctahedronGeometry(0.05), mat(0xffffff, { ei: 1.2 }), [Math.cos(i * 1.8) * 0.7, 0.2 + (i % 2) * 0.35, Math.sin(i * 1.8) * 0.5]);
      eyes(0.44, 0.3, 0.18, 0.9, 0x1e1b4b);
      feet(0x818cf8, -0.55);
    },
coralwyrm: () => {
      add(new THREE.TorusKnotGeometry(0.48, 0.18, 48, 8), mat(0xf43f5e, { emissive: 0xfb7185, ei: 0.7 }));
      add(new THREE.SphereGeometry(0.34, 14, 12), mat(0xfb7185, { ei: 0.8 }), [0, 0.38, 0.3]);
      snout(0.28, 0.58, 0xff7a9c, 0.3);
      for (let i = 0; i < 5; i++) add(new THREE.ConeGeometry(0.09, 0.3, 5), mat(0xffb4c2, { ei: 0.8 }), [(i - 2) * 0.16, 0.24 + (i % 2) * 0.2, -0.25], [0.4, 0, 0]);
      [-0.5, 0.5].forEach(x => add(new THREE.ConeGeometry(0.12, 0.4, 6), mat(0xfda4af, { ei: 0.8 }), [x, 0.1, -0.1], [0, 0, x < 0 ? 1.2 : -1.2]));
      eyes(0.46, 0.56, 0.16, 0.85, 0x881337);
      feet(0xbe123c, -0.5);
    },
clockworkowl: () => {
      add(new THREE.SphereGeometry(0.62, 14, 12), mat(0xb45309, { m: 0.6, r: 0.35 }), [0, -0.02, 0], [0, 0, 0], [1, 1.1, 0.95]);
      ears(0.66, true, 0x92400e);
      add(new THREE.CircleGeometry(0.24, 20), mat(0xfef3c7, { ei: 0.6 }), [0, -0.05, 0.58]);
      add(new THREE.BoxGeometry(0.04, 0.18, 0.02), mat(0x1c1917), [0, 0.0, 0.6], [0, 0, 0.4]);
      add(new THREE.BoxGeometry(0.04, 0.14, 0.02), mat(0x1c1917), [0.07, -0.1, 0.6], [0, 0, -1.1]);
      add(new THREE.TorusGeometry(0.2, 0.05, 8, 18), mat(0xfacc15, { m: 0.7, r: 0.3 }), [-0.24, 0.22, 0.45]);
      add(new THREE.TorusGeometry(0.2, 0.05, 8, 18), mat(0xfacc15, { m: 0.7, r: 0.3 }), [0.24, 0.22, 0.45]);
      [-0.24, 0.24].forEach(x => add(new THREE.SphereGeometry(0.06, 8, 8), mat(0x0f172a), [x, 0.22, 0.55]));
      beak(0.1, 0.6, 0xf59e0b);
      wings(0.0, 0x92400e, 0.45);
      for (let i = 0; i < 4; i++) add(new THREE.TorusGeometry(0.12, 0.03, 6, 14), mat(0xfbbf24, { ei: 0.5 }), [0, -0.3 - i * 0.12, 0.3], [0, 0, 0], [1, 1, 0.4]);
      feet(0xf59e0b, -0.62);
    },
stormram: () => {
      add(new THREE.SphereGeometry(0.65, 14, 12), mat(0x64748b, { ei: 0.3 }), [0, -0.05, 0], [0, 0, 0], [1, 1.05, 1.1]);
      add(new THREE.SphereGeometry(0.36, 14, 12), mat(0x94a3b8), [0, 0.42, 0.18]);
      snout(0.24, 0.5, 0xcbd5e1, 0.3);
      [-0.3, 0.3].forEach((x, i) => add(new THREE.TorusGeometry(0.22, 0.07, 8, 18, Math.PI * 1.2), mat(0xe0f2fe, { ei: 0.9 }), [x, 0.6, 0.08], [0.3, 0, i ? -2.2 : 2.2]));
      add(new THREE.ConeGeometry(0.07, 0.36, 5), mat(0x38bdf8, { ei: 1.3 }), [0.3, 0.86, 0.1], [0, 0, -0.6]);
      add(new THREE.ConeGeometry(0.07, 0.36, 5), mat(0x38bdf8, { ei: 1.3 }), [-0.3, 0.86, 0.1], [0, 0, 0.6]);
      for (let i = 0; i < 4; i++) add(new THREE.ConeGeometry(0.06, 0.24, 5), mat(0x38bdf8, { ei: 1.1 }), [(i - 1.5) * 0.24, -0.3 + (i % 2) * 0.15, -0.6], [-0.5, 0, 0]);
      eyes(0.48, 0.44, 0.15, 0.7, 0x0c4a6e);
      feet(0x475569, -0.6);
    },
crystalfox: () => {
      add(new THREE.OctahedronGeometry(0.72), mat(0x67e8f9, { emissive: 0x22d3ee, ei: 0.8, r: 0.05 }), [0, -0.02, 0], [0, 0, 0], [1, 0.95, 1.15]);
      ears(0.66, true, 0xa5f3fc);
      snout(0.06, 0.6, 0xe0f2fe, 0.3);
      add(new THREE.ConeGeometry(0.16, 0.9, 6), mat(0x22d3ee, { ei: 0.8, r: 0.05 }), [0, -0.15, -0.75], [Math.PI / 2, 0, 0]);
      for (let i = 0; i < 5; i++) add(new THREE.OctahedronGeometry(0.08), mat(0xffffff, { ei: 1.2 }), [Math.cos(i * 1.9) * 0.55, 0.15 + (i % 3) * 0.3, Math.sin(i * 1.9) * 0.45]);
      halo(1.1, 0xffffff);
      eyes(0.2, 0.56, 0.18, 0.8, 0x155e75);
      feet(0x0e7490, -0.55);
    },
aurorastag: () => {
      add(new THREE.CapsuleGeometry(0.44, 0.6, 8, 14), mat(0xe0f2fe, { ei: 0.5 }), [0, -0.15, 0], [Math.PI / 2.2, 0, 0]);
      add(new THREE.SphereGeometry(0.36, 14, 12), mat(0xf8fafc, { ei: 0.5 }), [0, 0.4, 0.2]);
      snout(-0.16, 0.52, 0xdbafe5, 0.3);
      [-0.24, 0.24].forEach(x => {
        add(new THREE.CylinderGeometry(0.035, 0.05, 0.55, 6), mat(0xa5b4fc, { ei: 0.9 }), [x, 0.75, 0.05], [0, 0, x < 0 ? 0.35 : -0.35]);
        add(new THREE.CylinderGeometry(0.025, 0.035, 0.3, 6), mat(0x67e8f9, { ei: 1 }), [x * 1.6, 0.98, 0.05], [0, 0, x < 0 ? 0.7 : -0.7]);
        add(new THREE.CylinderGeometry(0.025, 0.035, 0.26, 6), mat(0xf0abfc, { ei: 1 }), [x * 1.2, 1.06, 0.05], [0, 0, x < 0 ? 0.1 : -0.1]);
      });
      for (let i = 0; i < 6; i++) add(new THREE.OctahedronGeometry(0.05), new THREE.MeshBasicMaterial({ color: [0x67e8f9, 0xf0abfc, 0xa5b4fc][i % 3] }), [Math.cos(i) * 0.5, 0.15 + (i % 3) * 0.3, Math.sin(i) * 0.4]);
      eyes(0.46, 0.46, 0.16, 0.75, 0x1e1b4b);
      feet(0x94a3b8, -0.6);
    },
tidecolossus: () => {
      add(new THREE.SphereGeometry(0.78, 16, 14), mat(0x0369a1, { emissive: 0x0ea5e9, ei: 0.8 }), [0, -0.05, 0], [0, 0, 0], [1, 1.05, 1]);
      for (let i = 0; i < 3; i++) add(new THREE.TorusGeometry(0.55 + i * 0.14, 0.09, 10, 24), mat(0x38bdf8, { ei: 0.9 }), [0, -0.25 + i * 0.28, 0.05], [1.4, 0, 0], [1, 1, 0.6]);
      [-0.72, 0.72].forEach(x => add(new THREE.OctahedronGeometry(0.26), mat(0x0ea5e9, { ei: 1 }), [x, 0.25, 0]));
      add(new THREE.ConeGeometry(0.14, 0.4, 6), mat(0xfb7185), [-0.3, 0.86, 0]);
      add(new THREE.ConeGeometry(0.14, 0.5, 6), mat(0xf43f5e), [0.05, 0.92, 0]);
      add(new THREE.ConeGeometry(0.12, 0.34, 6), mat(0xfb7185), [0.36, 0.84, 0]);
      add(new THREE.SphereGeometry(0.14, 10, 8), mat(0x67e8f9, { ei: 1.3 }), [0, 0.15, 0.7]);
      eyes(0.35, 0.6, 0.22, 1.0, 0xffffff);
      feet(0x075985, -0.7);
    },
starglassgolem: () => {
      add(new THREE.BoxGeometry(0.95, 1.1, 0.7), new THREE.MeshStandardMaterial({ color: 0xe0f2fe, emissive: 0x38bdf8, emissiveIntensity: 0.5, transparent: true, opacity: 0.72, roughness: 0.05, metalness: 0.2 }), [0, -0.02, 0]);
      add(new THREE.OctahedronGeometry(0.2), mat(0xfef08a, { ei: 1.4 }), [0, 0.05, 0.42]);
      [-0.72, 0.72].forEach(x => add(new THREE.BoxGeometry(0.3, 0.75, 0.3), new THREE.MeshStandardMaterial({ color: 0xbae6fd, emissive: 0x38bdf8, emissiveIntensity: 0.6, transparent: true, opacity: 0.75, roughness: 0.05 }), [x, 0.0, 0]));
      for (let i = 0; i < 6; i++) add(new THREE.OctahedronGeometry(0.06), mat(0xffffff, { ei: 1.3 }), [Math.cos(i * 1.1) * 0.6, -0.2 + (i % 3) * 0.35, 0.45]);
      halo(1.2, 0xfef08a);
      eyes(0.3, 0.42, 0.22, 1.0, 0x0c4a6e);
      feet(0x7dd3fc, -0.62);
    },
eclipsehydra: () => {
      add(new THREE.DodecahedronGeometry(0.66), mat(0x0f172a, { emissive: 0xf59e0b, ei: 0.5 }), [0, -0.1, 0]);
      for (let h = -1; h <= 1; h++) {
        add(new THREE.CylinderGeometry(0.13, 0.19, 0.46, 8), mat(0x1e293b), [h * 0.42, 0.32, 0.05], [0, 0, h * -0.3]);
        add(new THREE.SphereGeometry(0.24, 12, 10), mat(0x020617, { emissive: 0xf59e0b, ei: 0.4 }), [h * 0.52, 0.62, 0.12]);
        add(new THREE.SphereGeometry(0.05, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfbbf24 }), [h * 0.52 - 0.1, 0.66, 0.32]);
        add(new THREE.SphereGeometry(0.05, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfbbf24 }), [h * 0.52 + 0.1, 0.66, 0.32]);
      }
      add(new THREE.TorusGeometry(1.05, 0.1, 10, 32), new THREE.MeshBasicMaterial({ color: 0xf59e0b }), [0, 0.35, -0.3], [0.5, 0, 0]);
      add(new THREE.SphereGeometry(0.75, 16, 12), new THREE.MeshBasicMaterial({ color: 0x020617 }), [0, 0.35, -0.3], [0, 0, 0], [1, 1, 0.5]);
      wings(0.0, 0x1e1b4b, 0.85);
      feet(0x0f172a, -0.55);
    },
timelessphoenix: () => {
      add(new THREE.OctahedronGeometry(0.78), mat(0xfde047, { emissive: 0x22d3ee, ei: 0.8 }));
      add(new THREE.SphereGeometry(0.38, 14, 12), mat(0xfef9c3, { ei: 0.9 }), [0, 0.44, 0.14]);
      beak(0.4, 0.48, 0xf59e0b);
      wings(0.18, 0x22d3ee, 0.85);
      wings(0.1, 0xfef08a, 0.6);
      for (let i = 0; i < 4; i++) add(new THREE.ConeGeometry(0.09, 0.42, 6), mat(i % 2 ? 0x22d3ee : 0xfde047, { ei: 1 }), [(i - 1.5) * 0.2, -0.15 - i * 0.12, -0.5 - i * 0.1], [0.5, 0, 0]);
      add(new THREE.TorusGeometry(0.8, 0.05, 8, 28), new THREE.MeshBasicMaterial({ color: 0x22d3ee }), [0, 0.4, 0], [0.6, 0.4, 0]);
      add(new THREE.TorusGeometry(0.65, 0.04, 8, 24), new THREE.MeshBasicMaterial({ color: 0xfef08a }), [0, 0.4, 0], [-0.7, -0.5, 0]);
      halo(1.15, 0x22d3ee);
      eyes(0.5, 0.42, 0.16, 0.85, 0x0e7490);
    },
nebulaempress: () => {
      add(new THREE.SphereGeometry(0.6, 16, 14), mat(0x86198f, { emissive: 0xd946ef, ei: 0.9 }), [0, -0.05, 0], [0, 0, 0], [1, 1.1, 1]);
      add(new THREE.ConeGeometry(0.62, 1.0, 12, 1, true), mat(0x701a75, { ei: 0.5, r: 0.4 }), [0, -0.2, -0.15], [0.35, 0, 0]);
      add(new THREE.SphereGeometry(0.34, 14, 12), mat(0xf0abfc, { ei: 0.9 }), [0, 0.6, 0.1]);
      crown(0.92);
      for (let i = 0; i < 12; i++) add(new THREE.SphereGeometry(0.05, 6, 6), new THREE.MeshBasicMaterial({ color: [0xf0abfc, 0x67e8f9, 0xffffff][i % 3] }), [Math.cos(i) * 0.95, Math.sin(i * 1.3) * 0.9, Math.sin(i) * 0.8]);
      wings(0.15, 0xd946ef, 0.9);
      halo(1.3, 0xf0abfc);
      eyes(0.66, 0.4, 0.16, 0.8, 0x4a044e);
      feet(0x701a75, -0.62);
    },
prismsovereign: () => {
      add(new THREE.OctahedronGeometry(0.72), mat(0xe0f2fe, { emissive: 0x38bdf8, ei: 0.9, r: 0.05 }), [0, 0, 0], [0, 0, 0], [0.8, 1.3, 0.8]);
      add(new THREE.OctahedronGeometry(0.2), mat(0xffffff, { ei: 1.5 }), [0, 0.1, 0.4]);
      [0x38bdf8, 0xf0abfc, 0xfef08a].forEach((c, i) => add(new THREE.ConeGeometry(0.07, 0.9, 6), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.55 }), [0, 0.1, 0.5], [1.2, 0, (i - 1) * 0.7]));
      crown(0.98);
      halo(1.3, 0xffffff);
      for (let i = 0; i < 6; i++) add(new THREE.OctahedronGeometry(0.07), new THREE.MeshBasicMaterial({ color: [0x38bdf8, 0xf0abfc, 0xfef08a][i % 3] }), [Math.cos(i * 1.05) * 0.8, Math.sin(i * 1.05) * 0.5, Math.sin(i * 1.05) * 0.6]);
      eyes(0.2, 0.5, 0.2, 1.0, 0x0c4a6e);
      feet(0x7dd3fc, -0.7);
    },
    infinityoracle: () => { add(new THREE.SphereGeometry(0.48, 16, 14), mat(0x312e81)); add(new THREE.SphereGeometry(0.24, 14, 12), new THREE.MeshBasicMaterial({ color: 0xffffff }), [0, 0.1, 0.44]); add(new THREE.SphereGeometry(0.12, 10, 8), new THREE.MeshBasicMaterial({ color: 0xf0abfc }), [0, 0.1, 0.64]); for (let i = 0; i < 3; i++) add(new THREE.TorusGeometry(0.75 + i * 0.16, 0.04, 8, 32), mat([0x67e8f9, 0xf0abfc, 0xfef08a][i]), [0, 0, 0], [Math.PI / 2, i * 0.7, 0]); horns(0.82, 0xf0abfc); }
  };

  (builders[brainrot.id] || builders.nugget)();

  // ===== Capa de anatomia compartida: rostro expresivo y completado de cuerpo =====
  let pieceCount = g.children.filter(child => child.isMesh).length;
  if (faceAnchor && pieceCount < 30) {
    const browMat = mat(0x1e293b, { ei: 0.04, m: 0.1, r: 0.55 });
    const fs = faceAnchor.s;
    [-1, 1].forEach(side => add(UB, browMat, [side * 0.24 * fs, faceAnchor.y + 0.2 * fs, faceAnchor.z + 0.01], [0, 0, side * 0.32], [0.17 * fs, 0.05 * fs, 0.06 * fs]));
    pieceCount += 2;
  }
  if (faceAnchor && !hasMouthPiece && pieceCount < 30) {
    const mouth = add(
      new THREE.TorusGeometry(0.1 * faceAnchor.s, 0.026 * faceAnchor.s, 6, 14, Math.PI),
      mat(0x1e293b, { ei: 0.05, m: 0.1, r: 0.6 }),
      [0, faceAnchor.y - 0.22 * faceAnchor.s, faceAnchor.z + 0.03],
      [0, 0, Math.PI]
    );
    mouth.castShadow = false;
    pieceCount++;
    const toothMat = mat(0xffffff, { ei: 0.06, m: 0.1, r: 0.45 });
    const fs = faceAnchor.s;
    [-0.045, 0.045].forEach(x => add(UB, toothMat, [x * fs, faceAnchor.y - 0.235 * fs, faceAnchor.z + 0.06 * fs], [0, 0, 0], [0.05 * fs, 0.055 * fs, 0.03 * fs]));
    pieceCount += 2;
  }
  if (pieceCount < 22) {
    add(new THREE.SphereGeometry(0.3, 12, 10), mat(0xfef3c7, { ei: 0.08, m: 0.1, r: 0.65 }), [0, -0.28, 0.3], [0, 0, 0], [1.15, 0.75, 0.6]);
    pieceCount++;
  }
  if (pieceCount < 22) {
    [-0.48, 0.48].forEach(x => add(new THREE.SphereGeometry(0.14, 10, 8), mat(brainrot.color, { ei: 0.1, m: 0.15, r: 0.55 }), [x, -0.32, 0.26], [0, 0, 0], [1, 0.8, 1.1]));
    pieceCount += 2;
  }
  if (pieceCount < 24) {
    add(new THREE.TorusGeometry(0.52, 0.055, 8, 20), mat(0x334155, { ei: 0.08, m: 0.35, r: 0.5 }), [0, -0.05, 0], [Math.PI / 2, 0, 0], [1, 1, 0.72]);
    add(UB, mat(0xfacc15, { ei: 0.35, m: 0.7, r: 0.25 }), [0, -0.05, 0.37], [0, 0, 0], [0.12, 0.11, 0.06]);
    pieceCount += 2;
  }
  if (pieceCount < 26) {
    [-0.5, 0.5].forEach(x => add(US, mat(brainrot.color, { ei: 0.12, m: 0.2, r: 0.5 }), [x, 0.05, 0], [0, 0, 0], [0.19, 0.22, 0.19]));
    pieceCount += 2;
  }
  if (pieceCount < 28) {
    const armMat = mat(brainrot.color, { ei: 0.1, m: 0.2, r: 0.55 });
    const handMat = mat(0xfef3c7, { ei: 0.06, m: 0.1, r: 0.6 });
    [-1, 1].forEach(side => {
      add(US, armMat, [side * 0.62, -0.1, 0], [0, 0, side * 0.3], [0.11, 0.3, 0.11]);
      add(US, handMat, [side * 0.72, -0.32, 0.02], [0, 0, 0], [0.12, 0.12, 0.12]);
    });
    pieceCount += 4;
  }
  if (pieceCount < 30) {
    const tuftMat = mat(brainrot.color, { ei: 0.3, m: 0.2, r: 0.45 });
    [[-0.12, 0.5], [0, 0], [0.12, -0.5]].forEach(([x, tilt]) => add(UC, tuftMat, [x, 0.84, 0], [0, 0, tilt], [0.07, 0.22, 0.07]));
    pieceCount += 3;
  }
  if (pieceCount < 32) {
    add(UB, mat(0x334155, { ei: 0.08, m: 0.3, r: 0.55 }), [0, -0.08, -0.54], [0, 0, 0], [0.34, 0.46, 0.18]);
    pieceCount++;
  }
  if (pieceCount < 27) {
    [-1, 1].forEach(side => add(US, mat(brainrot.color, { ei: 0.35, m: 0.3, r: 0.35 }), [side * 0.36, -0.5, 0.32], [0, 0, 0], [0.08, 0.08, 0.08]));
    pieceCount += 2;
  }
  if (pieceCount < 38 && !hasEarPiece) {
    const bandMat = mat(0x1e293b, { ei: 0.1, m: 0.4, r: 0.4 });
    const cupMat = mat(0x0f172a, { ei: 0.12, m: 0.5, r: 0.35 });
    add(UT, bandMat, [0, 0.58, 0], [0, 0, 0], [0.5, 0.5, 0.5]);
    [-1, 1].forEach(side => add(UTC, cupMat, [side * 0.5, 0.55, 0], [0, 0, side * (Math.PI / 2 - 0.2)], [0.13, 0.17, 0.13]));
    pieceCount += 3;
  }
  if (pieceCount < 41) {
    const scarfMat = mat(0xdc2626, { ei: 0.15, m: 0.1, r: 0.7 });
    add(UT, scarfMat, [0, 0.3, 0.02], [Math.PI / 2, 0, 0], [0.33, 0.33, 0.33]);
    add(UB, scarfMat, [0.17, 0.06, 0.3], [0.25, 0, 0.18], [0.12, 0.3, 0.06]);
    add(UB, scarfMat, [-0.09, 0.0, 0.33], [0.3, 0, -0.14], [0.12, 0.26, 0.06]);
    pieceCount += 3;
  }
  if (pieceCount < 43 && !hasTailPiece) {
    const tailMat = mat(brainrot.color, { ei: 0.12, m: 0.2, r: 0.5 });
    add(US, tailMat, [0, -0.3, -0.6], [0.9, 0, 0], [0.08, 0.08, 0.3]);
    add(US, tailMat, [0, -0.44, -0.78], [0, 0, 0], [0.11, 0.11, 0.11]);
    pieceCount += 2;
  }
  if (pieceCount < 45) {
    const sockMat = mat(0xf1f5f9, { ei: 0.06, m: 0.1, r: 0.65 });
    [-0.26, 0.26].forEach(x => add(UT, sockMat, [x, -0.5, 0.1], [Math.PI / 2, 0, 0], [0.17, 0.17, 0.17]));
    pieceCount += 2;
  }
  if (pieceCount < 47) {
    add(UTC, mat(0xfacc15, { ei: 0.4, m: 0.7, r: 0.25 }), [-0.22, 0.12, 0.42], [Math.PI / 2.2, 0, 0], [0.09, 0.03, 0.09]);
    add(UC, mat(0xef4444, { ei: 0.5, m: 0.2, r: 0.4 }), [-0.22, 0.12, 0.46], [Math.PI / 2.2, 0, 0], [0.05, 0.05, 0.05]);
    pieceCount += 2;
  }
  if (pieceCount < 49) {
    const watchMat = mat(0x22d3ee, { ei: 0.4, m: 0.6, r: 0.3 });
    [-1, 1].forEach(side => add(UT, watchMat, [side * 0.68, -0.28, 0.02], [0, 0, 0], [0.09, 0.09, 0.09]));
    pieceCount += 2;
  }
  if (pieceCount < 51) {
    const antMat = mat(0x94a3b8, { ei: 0.2, m: 0.6, r: 0.3 });
    [-1, 1].forEach(side => {
      add(UTC, antMat, [side * 0.14, 0.92, 0], [0, 0, side * 0.15], [0.02, 0.2, 0.02]);
      add(US, antMat, [side * 0.18, 1.03, 0], [0, 0, 0], [0.045, 0.045, 0.045]);
    });
    pieceCount += 4;
  }
  if (pieceCount < 53) {
    const medalMat = mat(0xfbbf24, { ei: 0.45, m: 0.7, r: 0.25 });
    [-0.14, 0.14].forEach(x => add(US, medalMat, [x, 0.26, 0.44], [0, 0, 0], [0.05, 0.05, 0.02]));
    pieceCount += 2;
  }
  let orbitIndex = 0;
  const orbitColors = [0x67e8f9, 0xf0abfc, 0xfef08a, 0xc4b5fd];
  while (pieceCount < 50 && orbitIndex < 12) {
    add(UT, mat(orbitColors[orbitIndex % 4], { ei: 0.35 + (orbitIndex % 3) * 0.15, m: 0.4, r: 0.3 }), [0, -0.1 + (orbitIndex % 3) * 0.2, 0], [Math.PI / 2.2 + orbitIndex * 0.45, orbitIndex * 0.8, orbitIndex * 0.3], [0.82 + orbitIndex * 0.07, 0.82 + orbitIndex * 0.07, 0.82 + orbitIndex * 0.07]);
    pieceCount++;
    orbitIndex++;
  }

  // ===== Capa de pulido profesional: aura, anillo de rareza y destellos =====
  const glowByTier = { 'Com\u00fan': 0.18, 'No Com\u00fan': 0.26, 'Raro': 0.4, '\u00c9pico': 0.58, 'M\u00edtico': 0.78, 'Secreto': 1 };
  const glow = glowByTier[brainrot.tier] ?? 0.2;
  const auraColorCss = golden ? '#ffd700' : (brainrot.color || '#38bdf8');
  const auraMat = (opacity) => new THREE.MeshBasicMaterial({ color: auraColorCss, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false });
  const auraDisc = new THREE.Mesh(new THREE.CircleGeometry(0.95 + glow * 0.35, 28), auraMat(0.1 + glow * 0.2));
  auraDisc.rotation.x = -Math.PI / 2;
  auraDisc.position.y = 0.04;
  g.add(auraDisc);
  const auraRing = new THREE.Mesh(new THREE.RingGeometry(0.9 + glow * 0.3, 1.02 + glow * 0.42, 36), auraMat(0.28 + glow * 0.38));
  auraRing.rotation.x = -Math.PI / 2;
  auraRing.position.y = 0.05;
  g.add(auraRing);
  const sparkleCounts = { '\u00c9pico': 3, 'M\u00edtico': 4, 'Secreto': 6 };
  const sparkleCount = sparkleCounts[brainrot.tier] ?? 0;
  for (let i = 0; i < sparkleCount; i++) {
    const angle = (i / sparkleCount) * Math.PI * 2;
    const sparkHeight = 0.55 + (i % 3) * 0.42;
    const sparkRadius = 0.72 + (i % 2) * 0.3;
    const spark = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.055 + glow * 0.035, 0),
      new THREE.MeshBasicMaterial({ color: i % 2 ? '#ffffff' : auraColorCss, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    spark.position.set(Math.cos(angle) * sparkRadius, sparkHeight, Math.sin(angle) * sparkRadius);
    g.add(spark);
  }

  const mutationList = Array.isArray(mutations) && mutations.length
    ? mutations.filter(m => typeof m === 'string' && MUTATION_COLORS[m])
    : (mutation && MUTATION_COLORS[mutation] ? [mutation] : []);
  if (mutationList.length) {
    const colors = [...new Set(mutationList)].map(m => MUTATION_COLORS[m]);
    const primary = colors[colors.length - 1];
    const stackBoost = Math.min(0.8, (mutationList.length - 1) * 0.09);
    g.traverse(obj => {
      if (obj.isMesh && obj.material?.emissive) {
        obj.material.emissive.setHex(primary);
        obj.material.emissiveIntensity = 1.2 + stackBoost;
      }
    });
    const auraScale = 1 + Math.min(0.5, mutationList.length * 0.07);
    auraDisc.scale.setScalar(auraScale);
    auraRing.scale.setScalar(auraScale);
    const ringCount = Math.min(mutationList.length, 6);
    for (let i = 0; i < ringCount; i++) {
      const ringColor = MUTATION_COLORS[mutationList[i]] ?? primary;
      add(new THREE.TorusGeometry(0.98 + i * 0.13, Math.max(0.028, 0.05 - i * 0.004), 8, 28), new THREE.MeshBasicMaterial({ color: ringColor, transparent: true, opacity: 0.85 }), [0, -0.35 + i * 0.21, 0], [Math.PI / 2, 0, i * 0.6]);
    }
    const orbCount = Math.min(2 + mutationList.length, 10);
    for (let i = 0; i < orbCount; i++) {
      const orbColor = colors[i % colors.length];
      const angle = (i / orbCount) * Math.PI * 2;
      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.07, 8, 8),
        new THREE.MeshBasicMaterial({ color: orbColor, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      orb.position.set(Math.cos(angle) * (1.15 + (i % 3) * 0.12), 0.25 + (i % 4) * 0.3, Math.sin(angle) * (1.15 + (i % 3) * 0.12));
      g.add(orb);
    }
  }

  g.userData.pieceCount = g.children.filter(child => child.isMesh).length;
  mergeStaticPieces(g);
  return g;
}