import * as THREE from 'three';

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

export function rollBrainrot(luckMultiplier = 1) {
  const sorted = [...BRAINROTS].sort((a, b) => b.chance - a.chance);
  for (const b of sorted) {
    const effectiveChance = Math.max(1, b.chance / luckMultiplier);
    if (Math.random() * effectiveChance < 1) return b;
  }
  return BRAINROTS[0];
}

export function getBrainrot(id) {
  return BRAINROTS.find(b => b.id === id) || BRAINROTS[0];
}

// --- FÁBRICA DETALLADA DE MODELOS 3D ---
export function buildBrainrotModel(brainrot, golden = false, mutation = null) {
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
    mesh.castShadow = true; g.add(mesh); return mesh;
  };

  const eyes = (y = 0.22, z = 0.58, sep = 0.22, s = 1, col = 0x0f172a) => {
    const w = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const p = new THREE.MeshBasicMaterial({ color: col });
    const g2 = new THREE.MeshBasicMaterial({ color: 0xffffff });
    [-sep, sep].forEach(x => {
      add(new THREE.SphereGeometry(0.13 * s, 10, 10), w, [x, y, z]);
      add(new THREE.SphereGeometry(0.07 * s, 8, 8), p, [x, y, z + 0.09 * s]);
      add(new THREE.SphereGeometry(0.028 * s, 6, 6), g2, [x + 0.035 * s, y + 0.05 * s, z + 0.14 * s]);
    });
  };

  const shades = (y = 0.22, z = 0.62, col = 0x090d16) => {
    const sm = new THREE.MeshStandardMaterial({ color: col, metalness: 0.85, roughness: 0.1 });
    add(new THREE.BoxGeometry(0.76, 0.07, 0.08), sm, [0, y + 0.03, z]);
    [-0.21, 0.21].forEach(x => add(new THREE.BoxGeometry(0.28, 0.2, 0.1), sm, [x, y, z + 0.02]));
  };

  const visor = (y = 0.22, z = 0.62, col = 0x00f0ff) => add(new THREE.BoxGeometry(0.82, 0.22, 0.14), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 1 }), [0, y, z]);
  const ears = (y = 0.72, cone = true, col = brainrot.color) => [-0.34, 0.34].forEach((x, i) => add(cone ? new THREE.ConeGeometry(0.17, 0.38, 6) : new THREE.SphereGeometry(0.18, 10, 10), mat(col), [x, y, 0.05], [0, 0, cone ? (i ? -0.28 : 0.28) : 0]));
  const wings = (y = 0.15, col = 0xffffff, span = 0.65) => [-0.82, 0.82].forEach((x, i) => add(new THREE.BoxGeometry(span, 0.1, 0.42), mat(col, { ei: 0.45 }), [x, y, -0.1], [0, 0, i ? -0.35 : 0.35]));
  const horns = (y = 0.82, col = 0xfef08a) => [-0.3, 0.3].forEach((x, i) => add(new THREE.ConeGeometry(0.12, 0.52, 8), mat(col, { ei: 0.65 }), [x, y, 0.08], [0, 0, i ? -0.35 : 0.35]));
  const crown = (y = 0.85) => { add(new THREE.CylinderGeometry(0.34, 0.28, 0.24, 8), mat(0xfacc15, { ei: 0.55 }), [0, y, 0]); add(new THREE.SphereGeometry(0.08, 8, 8), mat(0xef4444, { ei: 0.8 }), [0, y + 0.14, 0.28]); };
  const halo = (y = 1.05, col = 0xfef08a) => add(new THREE.TorusGeometry(0.42, 0.045, 10, 24), new THREE.MeshBasicMaterial({ color: col }), [0, y, 0], [Math.PI / 2, 0, 0]);
  const feet = (col = 0x1e293b, y = -0.68) => [-0.26, 0.26].forEach(x => add(new THREE.BoxGeometry(0.24, 0.16, 0.36), mat(col, { ei: 0.1 }), [x, y, 0.08]));
  const glasses = (y = 0.2, z = 0.55, col = 0x1c1917, lens = 0x38bdf8) => {
    const frame = new THREE.MeshStandardMaterial({ color: col, metalness: 0.6, roughness: 0.3 });
    [-0.2, 0.2].forEach(x => {
      add(new THREE.TorusGeometry(0.13, 0.028, 8, 18), frame, [x, y, z + 0.05]);
      add(new THREE.CircleGeometry(0.11, 16), new THREE.MeshBasicMaterial({ color: lens, transparent: true, opacity: 0.45 }), [x, y, z + 0.07]);
    });
    add(new THREE.BoxGeometry(0.15, 0.028, 0.028), frame, [0, y, z + 0.05]);
  };
  const snout = (y = -0.12, z = 0.5, col = 0xffffff, w = 0.34) => {
    add(new THREE.SphereGeometry(w / 2, 10, 8), mat(col), [0, y, z], [0, 0, 0], [1.25, 0.8, 0.9]);
    add(new THREE.SphereGeometry(0.05, 8, 8), mat(0x1e293b), [0, y + 0.05, z + w * 0.6]);
  };
  const beak = (y = 0.02, z = 0.5, col = 0xf97316) => add(new THREE.ConeGeometry(0.13, 0.34, 8), mat(col), [0, y, z + 0.14], [Math.PI / 2, 0, 0]);
  const tail = (col = 0xd97706, len = 0.7) => add(new THREE.CylinderGeometry(0.045, 0.08, len, 8), mat(col), [0, -0.28, -0.6], [1.2, 0, 0]);
  const headband = (y = 0.45, col = 0x111827) => {
    add(new THREE.TorusGeometry(0.42, 0.055, 8, 22), mat(col), [0, y, 0], [Math.PI / 2.4, 0, 0]);
    add(new THREE.BoxGeometry(0.1, 0.5, 0.03), mat(col), [0.32, y - 0.32, -0.12], [0, 0, 0.4]);
    add(new THREE.BoxGeometry(0.1, 0.4, 0.03), mat(col), [-0.34, y - 0.28, -0.12], [0, 0, -0.35]);
  };

  // ========== COMUNES ==========
  const builders = {
    nugget: () => {
      // Nugget Novato: forma irregular dorada/crujiente con textura rugosa, ojos grandes saltones y patitas cortas
      add(new THREE.DodecahedronGeometry(0.68, 1), mat(), [0, 0, 0], [0, 0, 0], [0.95, 1.2, 0.75]);
      add(new THREE.SphereGeometry(0.08, 6, 6), mat(0x92400e), [0.22, 0.15, 0.35]);
      add(new THREE.SphereGeometry(0.06, 6, 6), mat(0xb45309), [-0.18, -0.1, 0.4]);
      add(new THREE.SphereGeometry(0.07, 6, 6), mat(0x78350f), [0.1, -0.2, 0.3]);
      add(new THREE.SphereGeometry(0.05, 6, 6), mat(0x92400e), [-0.25, 0.2, 0.25]);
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
      // Pancho el Taco: tortilla doblada en U amarilla con relleno visible de lechuga verde, carne marrón y tomate rojo + gafas negras
      add(new THREE.TorusGeometry(0.56, 0.26, 12, 24, Math.PI), mat(), [0, -0.15, 0], [0, 0, 0]);
      add(new THREE.BoxGeometry(0.85, 0.18, 0.32), mat(0x22c55e), [0, 0.1, 0]);
      add(new THREE.BoxGeometry(0.78, 0.1, 0.28), mat(0x78350f), [0, 0.22, 0]);
      add(new THREE.BoxGeometry(0.35, 0.06, 0.25), mat(0xef4444), [0.15, 0.3, 0]);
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
      // Paloma Táctica: cuerpo gris, casco militar verde oscuro con visor táctico, pico naranja y alas desplegadas
      add(new THREE.OctahedronGeometry(0.68), mat());
      add(new THREE.SphereGeometry(0.45, 12, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(0x334155), [0, 0.35, 0]);
      add(new THREE.BoxGeometry(0.55, 0.12, 0.08), mat(0x14532d), [0, 0.48, 0.15]);
      add(new THREE.ConeGeometry(0.12, 0.28, 6), mat(0xf97316), [0, 0.05, 0.72], [Math.PI / 2, 0, 0]);
      visor(0.38, 0.2, 0x00f0ff);
      wings(0.1, 0x94a3b8, 0.55);
      eyes(0.22, 0.54);
      feet(0xf97316);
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
      add(new THREE.BoxGeometry(0.9, 0.62, 0.58), mat(0xf97316), [0, -0.22, 0]);
      for (let i = 0; i < 3; i++) add(new THREE.BoxGeometry(0.16, 0.72, 0.14), mat(0xfbbf24), [-0.25 + i * 0.25, 0.34, 0.08]);
      add(new THREE.BoxGeometry(0.42, 0.12, 0.08), mat(0x7c2d12), [0, 0.02, 0.34]);
      eyes(0.16, 0.34, 0.2, 0.9); feet(0xb45309, -0.58);
    },
    cactusboy: () => {
      add(new THREE.CylinderGeometry(0.38, 0.48, 1.2, 10), mat());
      [-0.5, 0.5].forEach(x => add(new THREE.CylinderGeometry(0.12, 0.14, 0.48, 8), mat(), [x, -0.08, 0], [0, 0, x < 0 ? 0.8 : -0.8]));
      for (let i = 0; i < 5; i++) add(new THREE.ConeGeometry(0.05, 0.18, 5), mat(0xd9f99d), [(i - 2) * 0.13, (i % 2) * 0.28, 0.38]);
      add(new THREE.CylinderGeometry(0.58, 0.48, 0.12, 12), mat(0x7c2d12), [0, 0.73, 0]);
      add(new THREE.ConeGeometry(0.3, 0.38, 12), mat(0xfbbf24), [0, 0.96, 0]);
      eyes(0.12, 0.4, 0.16, 0.8); feet(0x166534, -0.7);
    },
    snail: () => {
      add(new THREE.CapsuleGeometry(0.38, 0.62, 6, 10), mat(), [0, -0.42, 0], [Math.PI / 2, 0, 0]);
      add(new THREE.SphereGeometry(0.48, 14, 12), mat(0x92400e), [0, 0.12, -0.08]);
      add(new THREE.TorusGeometry(0.27, 0.06, 8, 24), mat(0xfbbf24), [0, 0.12, 0.38]);
      [-0.18, 0.18].forEach(x => add(new THREE.CylinderGeometry(0.045, 0.05, 0.48, 8), mat(), [x, 0.36, 0.32]));
      eyes(0.58, 0.42, 0.18, 0.72); add(new THREE.BoxGeometry(0.4, 0.08, 0.08), mat(0x7c2d12), [0, -0.58, 0.32]);
    },

    // ========== NO COMUNES ==========
    mewing: () => {
      add(new THREE.CapsuleGeometry(0.46, 0.5, 8, 16), mat(0x94a3b8), [0, -0.15, 0], [Math.PI / 2.2, 0, 0]);
      add(new THREE.SphereGeometry(0.5, 14, 12), mat(0xa8b6c8), [0, 0.42, 0.1], [0, 0, 0], [1, 0.92, 1.05]);
      ears(0.78, true, 0x94a3b8);
      add(new THREE.ConeGeometry(0.2, 0.24, 4), mat(0x7c8ba1), [0, 0.1, 0.54], [Math.PI / 2, 0, 0]);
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
      // Mapache Ninja: cuerpo gris con antifaz negro en los ojos, cinta ninja roja con tiras atrás y cola anillada gris/negra
      add(new THREE.OctahedronGeometry(0.72), mat());
      ears(0.65, true, 0x334155);
      add(new THREE.BoxGeometry(0.84, 0.24, 0.12), mat(0x0f172a), [0, 0.16, 0.62]);
      add(new THREE.CylinderGeometry(0.74, 0.74, 0.12, 16), mat(0xef4444), [0, 0.38, 0]);
      add(new THREE.BoxGeometry(0.9, 0.04, 0.3), mat(0xef4444), [0, 0.36, -0.15], [0, 0, 0], [1, 1, 1], [0, 0.3, 0]);
      eyes(0.16, 0.66, 0.2, 0.85, 0xef4444);
      feet(0x1e293b);
      // Cola anillada
      for (let i = 0; i < 4; i++) {
        add(new THREE.TorusGeometry(0.18, 0.06, 8, 16), mat(i % 2 === 0 ? 0x64748b : 0x1e293b), [0, -0.2 - i * 0.25, -0.6]);
      }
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
      // Doge Flotante: cuerpo Shiba dorado, hocico crema, orejas triangulares, ojos de reojo y aureola dorada flotante
      add(new THREE.SphereGeometry(0.72, 18, 16), mat());
      ears(0.68, true, 0xd97706);
      add(new THREE.SphereGeometry(0.32, 12, 12), mat(0xfef3c7), [0, -0.08, 0.55]);
      halo(1.02);
      eyes(0.2, 0.64);
      add(new THREE.SphereGeometry(0.16, 10, 10), mat(0xfef3c7), [0, -0.04, 0.68]);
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
      eyes(0.52, 0.4, 0.15, 0.75);
      feet(0x92694a, -0.6);
    },
    astrocapy: () => {
      add(new THREE.SphereGeometry(0.64, 16, 14), mat(0x92400e));
      ears(0.6, false, 0x78350f); add(new THREE.SphereGeometry(0.26, 12, 10), mat(0xe2e8f0), [0, 0.05, 0.48]);
      visor(0.2, 0.58, 0x38bdf8); add(new THREE.TorusGeometry(0.78, 0.08, 10, 28), mat(0xe2e8f0), [0, -0.05, 0], [Math.PI / 2, 0, 0]);
      add(new THREE.BoxGeometry(0.32, 0.38, 0.2), mat(0x64748b), [0.72, -0.18, 0]);
      add(new THREE.SphereGeometry(0.08, 8, 8), mat(0x22d3ee), [0.72, 0.02, 0.12]); feet(0x475569);
    },
    samuraicat: () => {
      add(new THREE.SphereGeometry(0.62, 14, 12), mat()); ears(0.74, true, 0x7f1d1d);
      add(new THREE.BoxGeometry(1.0, 0.16, 0.68), mat(0x111827), [0, 0.5, 0]);
      add(new THREE.ConeGeometry(0.12, 0.38, 6), mat(0xfacc15), [0, 0.72, 0]); visor(0.18, 0.55, 0xef4444);
      add(new THREE.CylinderGeometry(0.035, 0.035, 1.1, 8), mat(0xe2e8f0), [0.82, -0.06, 0], [0, 0, -0.8]);
      add(new THREE.BoxGeometry(0.3, 0.08, 0.12), mat(0x78350f), [0.55, -0.38, 0]); feet(0x450a0a);
    },
    gamerfrog: () => {
      add(new THREE.SphereGeometry(0.66, 16, 14), mat()); eyes(0.57, 0.42, 0.32, 1.3, 0x052e16);
      add(new THREE.TorusGeometry(0.34, 0.08, 10, 20), mat(0xf472b6), [-0.62, 0.42, 0]);
      add(new THREE.TorusGeometry(0.34, 0.08, 10, 20), mat(0x38bdf8), [0.62, 0.42, 0]);
      add(new THREE.BoxGeometry(0.9, 0.3, 0.12), mat(0x111827), [0, 0.4, 0.53]);
      add(new THREE.BoxGeometry(0.22, 0.08, 0.03), mat(0x22c55e), [-0.18, 0.42, 0.61]);
      add(new THREE.BoxGeometry(0.22, 0.08, 0.03), mat(0xf472b6), [0.18, 0.42, 0.61]); feet(0x047857, -0.62);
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
      for (const side of [-1, 1]) {
        add(new THREE.BoxGeometry(0.24, 0.16, 0.44), mat(0xf8fafc), [side * 0.26, -0.5, 0.5]);
        add(new THREE.BoxGeometry(0.26, 0.06, 0.46), mat(0xdc2626), [side * 0.26, -0.6, 0.5]);
      }
      eyes(0.1, 0.56, 0.2, 0.8);
    },
    cybershark: () => {
      add(new THREE.ConeGeometry(0.62, 1.45, 10), mat(), [0, 0, 0], [Math.PI / 2, 0, 0]);
      add(new THREE.ConeGeometry(0.34, 0.58, 4), mat(0x0891b2), [0, 0.46, -0.06]);
      add(new THREE.BoxGeometry(0.72, 0.12, 0.38), mat(0x164e63), [0, -0.08, -0.62]);
      visor(0.14, 0.55, 0x00f0ff); add(new THREE.BoxGeometry(0.48, 0.08, 0.12), mat(0xe0f2fe), [0, -0.38, 0.38]);
      [-0.48, 0.48].forEach(x => add(new THREE.BoxGeometry(0.32, 0.1, 0.44), mat(0x22d3ee), [x, -0.05, -0.05]));
      add(new THREE.TorusGeometry(0.18, 0.04, 8, 18), mat(0x67e8f9), [0.4, 0.38, 0.2]);
    },
    goldenchicken: () => {
      add(new THREE.SphereGeometry(0.64, 16, 14), mat()); wings(0.02, 0xfef08a, 0.42);
      add(new THREE.ConeGeometry(0.14, 0.28, 6), mat(0xf97316), [0, 0.08, 0.64], [Math.PI / 2, 0, 0]);
      for (let i = -1; i <= 1; i++) add(new THREE.SphereGeometry(0.11, 8, 8), mat(0xef4444), [i * 0.16, 0.66 + (i === 0 ? 0.1 : 0), 0.04]);
      eyes(0.26, 0.56, 0.2, 0.8); crown(0.88); feet(0xf97316);
    },
    phantomfox: () => {
      add(new THREE.OctahedronGeometry(0.66), mat(0xc7d2fe, { emissive: 0x818cf8, ei: 0.9 })); ears(0.72, true, 0x818cf8);
      add(new THREE.TorusKnotGeometry(0.18, 0.1, 32, 8), mat(0xa5b4fc), [0.7, -0.12, -0.3]);
      add(new THREE.ConeGeometry(0.24, 0.82, 8), mat(0x6366f1), [0.68, -0.22, -0.58], [0, 0, -0.8]);
      eyes(0.18, 0.5, 0.22, 0.9, 0x312e81); halo(0.98, 0xc4b5fd);
      [-0.45, 0.45].forEach(x => add(new THREE.SphereGeometry(0.1, 8, 8), mat(0xffffff), [x, -0.5, 0.1]));
    },

    // ========== ÉPICOS ==========
    neondragon: () => {
      // Dragón de Neón: cuello y cuerpo serpentino neón, hocico con cuernos brillantes, alas de dragón desplegadas y cresta dorsal
      add(new THREE.TorusKnotGeometry(0.52, 0.17, 64, 12), mat());
      horns(0.84, 0xfef08a);
      wings(0.15, 0xf43f5e, 0.75);
      // Cresta dorsal
      for (let i = 0; i < 6; i++) {
        add(new THREE.ConeGeometry(0.08, 0.25, 6), mat(0xfef08a, { ei: 0.8 }), [0, 0.2 + i * 0.2, -0.2 + i * 0.1]);
      }
      eyes(0.18, 0.62, 0.22, 1.1, 0xfef08a);
      feet(0x881337);
    },
    lavaphoenix: () => {
      // Fénix de Lava: ave majestuosa naranja/roja con crestas de fuego, alas extendidas ardientes y cola de plumas incandescentes
      add(new THREE.OctahedronGeometry(0.78), mat());
      horns(0.86, 0xfef08a);
      wings(0.18, 0xfb923c, 0.8);
      // Cola de plumas
      for (let i = 0; i < 5; i++) {
        add(new THREE.ConeGeometry(0.12, 0.3, 8), mat(0xf97316, { ei: 0.8 }), [0, -0.1 - i * 0.15, -0.5 - i * 0.15], [0.4, 0, 0]);
      }
      halo(1.08, 0xf97316);
      eyes(0.2, 0.64, 0.22, 1.1, 0xfef08a);
    },
    celestialcapy: () => {
      // Capybara Celestial: capibara dorado radiante con alas de ángel blancas, corona celestial y doble aureola
      add(new THREE.DodecahedronGeometry(0.76), mat());
      ears(0.68, false, 0xfef08a);
      crown(0.88);
      wings(0.18, 0xfef9c3, 0.75);
      // Alas de ángel adicionales
      wings(0.1, 0xfef9c3, 0.55);
      halo(1.16, 0xfef08a);
      // Segunda aureola
      halo(1.35, 0xfef9c3);
      eyes(0.2, 0.68);
      feet(0xca8a04);
    },
    diamondgolem: () => {
      // Golem de Diamante: torso robusto cristalino cian facetado, hombreras y brazos grandes flotantes, corona de cristal
      add(new THREE.BoxGeometry(1.05, 1.05, 1.05), mat());
      [-0.75, 0.75].forEach(x => add(new THREE.BoxGeometry(0.34, 0.85, 0.34), mat(0x67e8f9), [x, -0.05, 0]));
      // Brazos flotantes
      [-0.95, 0.95].forEach(x => add(new THREE.BoxGeometry(0.28, 0.7, 0.28), mat(0x22d3ee), [x, -0.2, 0.2]));
      crown(0.74);
      halo(1.05, 0x22d3ee);
      eyes(0.22, 0.56, 0.24, 1.1, 0xffffff);
      feet(0x0e7490);
    },
    cyberunicorn: () => {
      // Unicornio Cyber: cabeza equina magenta con crin neón, cuerno espiral luminoso cian, visor futurista y alas cyber
      add(new THREE.ConeGeometry(0.7, 1.35, 18), mat());
      // Crin neón
      for (let i = 0; i < 6; i++) {
        add(new THREE.CylinderGeometry(0.05, 0.03, 0.5, 6), mat(0xe879f9, { ei: 1 }), [-0.38, 0.3 + i * 0.15, 0.1], [0.3, 0, 0]);
      }
      // Cuerno espiral
      add(new THREE.ConeGeometry(0.11, 0.68, 10), mat(0x00f0ff, { ei: 1 }), [0, 0.92, 0.28], [0.35, 0, 0]);
      visor(0.2, 0.56, 0xf0abfc);
      wings(0.14, 0xe879f9, 0.68);
      feet(0x701a75);
    },
    capyemperor: () => {
      // Emperador Capibara: capibara gigante dorado con manto imperial púrpura/oro, cetro real, corona y alas doradas
      add(new THREE.DodecahedronGeometry(0.8), mat());
      ears(0.7, false, 0xfef08a);
      crown(0.92);
      // Manto imperial
      add(new THREE.ConeGeometry(0.7, 1.1, 12), mat(0x7e22ce, { ei: 0.4 }), [0, 0.2, -0.1]);
      wings(0.2, 0xfacc15, 0.82);
      halo(1.2, 0xffffff);
      // Cetro real
      add(new THREE.CylinderGeometry(0.04, 0.04, 1.0, 8), mat(0xfacc15, { ei: 0.8 }), [-0.8, -0.1, 0], [0, 0, -0.4]);
      add(new THREE.SphereGeometry(0.18, 10, 10), mat(0xf472b6, { ei: 1 }), [-0.8, 0.4, 0]);
      eyes(0.22, 0.7, 0.22, 1.1, 0xef4444);
            feet(0x854d0e);
    },

    stellardragon: () => {
      add(new THREE.TorusKnotGeometry(0.48, 0.2, 48, 10), mat(0x7e22ce, { emissive: 0xc084fc, ei: 1 }));
      horns(0.78, 0xf0abfc); wings(0.18, 0xc084fc, 0.82); visor(0.16, 0.56, 0xfef08a);
      for (let i = 0; i < 5; i++) add(new THREE.OctahedronGeometry(0.1), mat(0xffffff, { ei: 1.2 }), [(i - 2) * 0.34, 0.72 + (i % 2) * 0.18, -0.15]);
      halo(1.12, 0xe9d5ff); add(new THREE.ConeGeometry(0.12, 0.56, 8), mat(0xc084fc), [0, -0.58, -0.58], [1.1, 0, 0]);
    },
    mechagolem: () => {
      add(new THREE.BoxGeometry(1.08, 1.12, 0.82), mat(0x334155));
      [-0.76, 0.76].forEach(x => add(new THREE.BoxGeometry(0.38, 0.78, 0.48), mat(0x64748b), [x, 0.05, 0]));
      add(new THREE.BoxGeometry(0.78, 0.34, 0.2), mat(0x0f172a), [0, 0.35, 0.48]); visor(0.34, 0.6, 0x38bdf8);
      add(new THREE.CylinderGeometry(0.2, 0.2, 0.18, 12), mat(0x22d3ee), [0, -0.3, 0.5], [Math.PI / 2, 0, 0]);
      feet(0x1e293b); add(new THREE.TorusGeometry(0.62, 0.04, 8, 24), mat(0x38bdf8), [0, 0, -0.55], [0.7, 0, 0]);
    },
    shadowemperor: () => {
      add(new THREE.ConeGeometry(0.82, 1.42, 8), mat(0x1e1b4b, { emissive: 0xa855f7, ei: 0.9 }), [0, -0.05, 0]);
      add(new THREE.SphereGeometry(0.46, 14, 12), mat(0x312e81), [0, 0.3, 0.18]);
      crown(0.86); wings(0.2, 0x4c1d95, 0.88); visor(0.23, 0.58, 0xe9d5ff);
      add(new THREE.TorusGeometry(1.02, 0.05, 8, 28), new THREE.MeshBasicMaterial({ color: 0xa855f7 }), [0, 0, 0], [Math.PI / 2, 0, 0]);
      add(new THREE.BoxGeometry(0.12, 0.8, 0.12), mat(0xc084fc), [0.9, -0.15, 0.2], [0, 0, -0.25]);
    },

    // ========== MÍTICOS ==========
    abyssalkraken: () => {
      // Kraken Abisal: cabeza abisal carmesí con ojos brillantes, corona de espinas y 8 tentáculos largos ondulados
      add(new THREE.OctahedronGeometry(0.8), mat());
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(Math.cos(a) * 0.52, -0.5, Math.sin(a) * 0.52),
          new THREE.Vector3(Math.cos(a) * 0.8, -1.0, Math.sin(a) * 0.8),
          new THREE.Vector3(Math.cos(a) * 1.2, -1.5, Math.sin(a) * 1.2)
        ]);
        add(new THREE.TubeGeometry(curve, 12, 0.11, 6, false), mat(0xbe123c));
      }
      // Corona de espinas
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        add(new THREE.ConeGeometry(0.08, 0.35, 6), mat(0xbe123c), [Math.cos(a) * 0.45, 0.85, Math.sin(a) * 0.45], [0, 0, a]);
      }
      horns(0.88, 0xfda4af);
      halo(1.12, 0xf43f5e);
      eyes(0.2, 0.68, 0.24, 1.15, 0xfef08a);
    },
    timetitan: () => {
      // Titán del Tiempo: estructura con reloj de arena dorado brillante en el centro, anillos horarios giratorios y corona temporal
      add(new THREE.TorusKnotGeometry(0.55, 0.18, 64, 12), mat());
      // Reloj de arena
      add(new THREE.ConeGeometry(0.35, 0.5, 16), mat(0xfacc15, { ei: 1 }), [0, 0.45, 0]);
      add(new THREE.ConeGeometry(0.35, 0.5, 16), mat(0xfacc15, { ei: 1 }), [0, -0.45, 0], [Math.PI, 0, 0]);
      add(new THREE.CylinderGeometry(0.08, 0.08, 0.2, 16), mat(0xfef08a), [0, 0, 0]);
      // Anillos horarios
      add(new THREE.TorusGeometry(0.95, 0.04, 8, 32), new THREE.MeshBasicMaterial({ color: 0xfef08a }), [0, 0, 0], [0.4, 0.3, 0]);
      add(new THREE.TorusGeometry(0.95, 0.04, 8, 32), new THREE.MeshBasicMaterial({ color: 0xfacc15 }), [0, 0, 0], [-0.4, 0.3, 0]);
      crown(0.86);
      visor(0.18, 0.64, 0xfef08a);
    },
    cosmicphoenix: () => {
      // Fénix Cósmico: fénix estelar con alas de nebulosa carmesí/azul, aureola cósmica y plumas luminosas
      add(new THREE.DodecahedronGeometry(0.82), mat());
      crown(0.92);
      wings(0.2, 0xf43f5e, 0.92);
      // Alas de nebulosa secundarias
      wings(0.12, 0x38bdf8, 0.68);
      halo(1.22, 0x38bdf8);
      // Partículas estelares
      for (let i = 0; i < 10; i++) {
        add(new THREE.SphereGeometry(0.06, 8, 8), mat(0xffffff, { ei: 1 }), [(Math.random() - 0.5) * 1.5, (Math.random() - 0.5) * 1.5, (Math.random() - 0.5) * 1.5]);
      }
      eyes(0.22, 0.72, 0.24, 1.15, 0x38bdf8);
    },
    voiddragon: () => {
      // Dragón del Vacío: dragón oscuro con grietas de energía carmesí, cuatro alas, cuernos largos y anillo del vacío
      add(new THREE.TorusKnotGeometry(0.56, 0.19, 64, 12), mat(0x1e1b4b, { emissive: 0xf43f5e, ei: 1.1 }));
      horns(0.9, 0xf43f5e);
      // Cuatro alas
      wings(0.2, 0x4c1d95, 0.95);
      wings(0.12, 0xf43f5e, 0.7);
      halo(1.2, 0xf43f5e);
      // Anillo del vacío
      add(new THREE.TorusGeometry(1.15, 0.05, 8, 32), new THREE.MeshBasicMaterial({ color: 0xf43f5e }), [0, 0, 0], [Math.PI / 2, 0, 0]);
      eyes(0.2, 0.66, 0.24, 1.2, 0xf43f5e);
    },

    chronoleviathan: () => {
      add(new THREE.CapsuleGeometry(0.54, 1.2, 8, 16), mat(0x881337), [0, -0.05, 0], [Math.PI / 2, 0, 0]);
      add(new THREE.ConeGeometry(0.52, 0.8, 8), mat(0xfb7185), [0, 0.02, 0.98], [Math.PI / 2, 0, 0]);
      [-0.6, 0.6].forEach(x => add(new THREE.BoxGeometry(0.65, 0.12, 0.42), mat(0xf43f5e), [x, 0.1, -0.1], [0, 0, x < 0 ? 0.4 : -0.4]));
      horns(0.72, 0xfda4af); eyes(0.22, 0.72, 0.2, 1, 0xfef08a);
      add(new THREE.TorusGeometry(0.88, 0.045, 8, 28), mat(0xfbbf24), [0, 0, 0], [0.5, 0.4, 0]);
      add(new THREE.ConeGeometry(0.2, 0.7, 8), mat(0xbe123c), [0, -0.48, -0.92], [1.2, 0, 0]);
    },
    solarseraph: () => {
      add(new THREE.SphereGeometry(0.58, 16, 14), mat(0xffedd5, { emissive: 0xfb923c, ei: 1 }));
      wings(0.2, 0xfbbf24, 0.92); wings(0.12, 0xffedd5, 0.68); halo(1.12, 0xfef08a);
      add(new THREE.SphereGeometry(0.18, 10, 10), mat(0xffffff, { ei: 1.3 }), [0, 0.02, 0.58]);
      add(new THREE.ConeGeometry(0.13, 0.4, 8), mat(0xf97316), [0, 0.78, 0]);
      for (let i = 0; i < 8; i++) add(new THREE.ConeGeometry(0.08, 0.34, 6), mat(0xfacc15, { ei: 1 }), [Math.cos(i * Math.PI / 4) * 0.78, Math.sin(i * Math.PI / 4) * 0.78, 0]);
      eyes(0.16, 0.54, 0.2, 0.7);
    },

    // ========== SECRETOS ==========
    matrixcat: () => {
      // Gato Matrix Glitch: gato negro cibernético con bordes neón cian, visor con código verde Matrix, orejas digitales y partículas/cubos glitch flotando
      add(new THREE.BoxGeometry(1.02, 1.02, 1.02), mat(0x020617, { emissive: 0x00f0ff, ei: 1.25 }));
      ears(0.76, true, 0x00f0ff);
      visor(0.2, 0.56, 0x22c55e);
      // Código Matrix en el visor
      for (let i = 0; i < 5; i++) {
        add(new THREE.BoxGeometry(0.25, 0.04, 0.02), new THREE.MeshBasicMaterial({ color: 0x22c55e }), [0, 0.22 + i * 0.06, 0.65]);
      }
      // Partículas glitch
      for (let i = 0; i < 6; i++) {
        add(new THREE.BoxGeometry(0.08, 0.08, 0.08), mat(0x00f0ff, { ei: 1.5 }), [(Math.random() - 0.5) * 1.2, (Math.random() - 0.5) * 1.2, (Math.random() - 0.5) * 1.2], [Math.random(), Math.random(), Math.random()]);
      }
      feet(0x00f0ff);
    },
    omnicapy: () => {
      // Rey Capibara Omnipotente: capibara divino cian/oro con 4 alas celestiales, tridente flotante a un lado, corona suprema y anillos de poder
      add(new THREE.SphereGeometry(0.82, 22, 20), mat());
      ears(0.72, false, 0x00f0ff);
      crown(0.96);
      // 4 alas celestiales
      wings(0.22, 0x00f0ff, 1.0);
      wings(0.14, 0xfef08a, 0.7);
      halo(1.26, 0xfef08a);
      // Anillos de poder
      add(new THREE.TorusGeometry(1.05, 0.045, 8, 32), new THREE.MeshBasicMaterial({ color: 0x00f0ff }), [0, 0, 0], [Math.PI / 3, 0, 0]);
      add(new THREE.TorusGeometry(1.05, 0.045, 8, 32), new THREE.MeshBasicMaterial({ color: 0xfef08a }), [0, 0, 0], [-Math.PI / 3, 0, 0]);
      // Tridente flotante
      add(new THREE.CylinderGeometry(0.04, 0.04, 1.2, 8), mat(0x00f0ff, { ei: 1 }), [1.1, 0.2, 0], [0, 0, 0.3]);
      add(new THREE.BoxGeometry(0.4, 0.06, 0.06), mat(0x00f0ff, { ei: 1 }), [1.1, 0.8, 0], [0, 0, 0.3]);
      add(new THREE.BoxGeometry(0.4, 0.06, 0.06), mat(0x00f0ff, { ei: 1 }), [1.1, 0.6, 0], [0, 0, 0.3]);
      add(new THREE.BoxGeometry(0.4, 0.06, 0.06), mat(0x00f0ff, { ei: 1 }), [1.1, 0.4, 0], [0, 0, 0.3]);
      eyes(0.22, 0.76, 0.24, 1.2, 0xfef08a);
      feet(0x00f0ff);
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
      // Zapato Viejo: zapato marrón gastado con suela desgastada, cordones sueltos y un agujero
      add(new THREE.BoxGeometry(1.0, 0.34, 0.6), mat(0x92400e), [0, -0.26, 0.05]);
      add(new THREE.SphereGeometry(0.34, 12, 10), mat(0xa16207), [0.32, -0.18, 0.05], [0, 0, 0], [1, 0.7, 1]);
      add(new THREE.BoxGeometry(1.04, 0.12, 0.64), mat(0x57534e), [0, -0.44, 0.05]);
      for (let i = 0; i < 3; i++) add(new THREE.BoxGeometry(0.3, 0.05, 0.05), mat(0xe5e7eb), [-0.1 + i * 0.12, -0.04 + i * 0.06, 0.32]);
      add(new THREE.SphereGeometry(0.1, 8, 8), mat(0x1c1917), [0.2, -0.16, 0.3]);
      eyes(0.12, 0.3, 0.18, 0.7);
      feet(0x44403c, -0.5);
    },
    crushedcan: () => {
      // Lata Aplastada: cilindro metálico aplastado con abolladuras y tapa desprendida
      add(new THREE.CylinderGeometry(0.4, 0.44, 0.9, 14), mat(0x9ca3af), [0, 0, 0], [0, 0, 0.12], [1, 0.82, 1]);
      add(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 14), mat(0x6b7280), [0, 0.42, 0]);
      add(new THREE.SphereGeometry(0.12, 8, 8), mat(0x4b5563), [-0.2, 0.1, 0.36]);
      add(new THREE.SphereGeometry(0.1, 8, 8), mat(0x4b5563), [0.24, -0.12, 0.34]);
      add(new THREE.BoxGeometry(0.5, 0.16, 0.06), mat(0xef4444), [0, 0.06, 0.42]);
      eyes(0.16, 0.4, 0.2, 0.9);
      feet(0x374151, -0.5);
    },
    dirtySock: () => {
      // Calcetín Perdido: calcetín blanco roto con manchas, doblado en L y agujero en el talón
      add(new THREE.CylinderGeometry(0.26, 0.28, 0.9, 12), mat(0xe5e7eb), [0, 0.18, 0]);
      add(new THREE.SphereGeometry(0.3, 12, 10), mat(0xe5e7eb), [0, -0.28, 0.14], [0, 0, 0], [1, 0.8, 1.2]);
      add(new THREE.CylinderGeometry(0.28, 0.26, 0.2, 12), mat(0xd1d5db), [0, 0.6, 0]);
      add(new THREE.SphereGeometry(0.08, 8, 8), mat(0x9ca3af), [0.1, -0.05, 0.3]);
      add(new THREE.SphereGeometry(0.06, 8, 8), mat(0x9ca3af), [-0.14, 0.2, 0.26]);
      eyes(0.24, 0.26, 0.14, 0.7);
      feet(0xd1d5db, -0.5);
    },
    boringrock: () => {
      // Piedra Aburrida: roca gris lisa con cara de aburrimiento (ojos entrecerrados) y una mosca
      add(new THREE.DodecahedronGeometry(0.66, 0), mat(0x6b7280), [0, 0, 0], [0.3, 0.5, 0.1], [1.1, 0.9, 1]);
      const bored = new THREE.MeshBasicMaterial({ color: 0x1f2937 });
      [-0.2, 0.2].forEach(x => add(new THREE.BoxGeometry(0.16, 0.03, 0.02), bored, [x, 0.1, 0.56]));
      add(new THREE.BoxGeometry(0.24, 0.03, 0.02), bored, [0, -0.14, 0.58]);
      add(new THREE.SphereGeometry(0.05, 6, 6), mat(0x111827), [0.5, 0.5, 0.2]);
      feet(0x4b5563, -0.5);
    },

    // ========== NUEVOS NO COMUNES ==========
    brokenumbrella: () => {
      // Paraguas Roto: cúpula deformada con varillas salientes y mango torcido
      add(new THREE.SphereGeometry(0.72, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(0x0ea5e9), [0, 0.3, 0]);
      add(new THREE.CylinderGeometry(0.05, 0.05, 1.1, 8), mat(0x475569), [0, -0.2, 0]);
      add(new THREE.CylinderGeometry(0.05, 0.05, 0.4, 8), mat(0x475569), [0.12, -0.75, 0], [0, 0, 0.6]);
      for (let i = 0; i < 3; i++) add(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 5), mat(0x94a3b8), [(i - 1) * 0.3, 0.5, 0.2], [0.4, 0, (i - 1) * 0.4]);
      eyes(0.12, 0.4, 0.2, 0.85);
      feet(0x334155, -0.55);
    },
    burnttoast: () => {
      // Tostada Quemada: rebanada carbonizada negra con humo gris y ojos tristes
      add(new THREE.BoxGeometry(0.96, 1.0, 0.34), mat(0x1c1917), [0, 0, 0]);
      add(new THREE.BoxGeometry(1.0, 1.04, 0.05), mat(0x0a0a0a), [0, 0, 0.19]);
      for (let i = 0; i < 3; i++) add(new THREE.SphereGeometry(0.1 + i * 0.03, 8, 8), new THREE.MeshBasicMaterial({ color: 0x9ca3af, transparent: true, opacity: 0.5 - i * 0.12 }), [0.1 * (i - 1), 0.7 + i * 0.2, 0]);
      eyes(0.18, 0.24, 0.24, 0.9, 0xef4444);
      add(new THREE.BoxGeometry(0.24, 0.04, 0.02), new THREE.MeshBasicMaterial({ color: 0xef4444 }), [0, -0.14, 0.22]);
      feet(0x0a0a0a, -0.5);
    },
    flatball: () => {
      // Pelota Ponchada: balón desinflado y aplastado con parche y cara decaída
      add(new THREE.SphereGeometry(0.7, 16, 12), mat(0xcbd5e1), [0, -0.1, 0], [0, 0, 0], [1.15, 0.5, 1.05]);
      add(new THREE.CylinderGeometry(0.14, 0.14, 0.04, 8), mat(0x475569), [0.2, 0.12, 0.3], [Math.PI / 2, 0, 0]);
      add(new THREE.TorusGeometry(0.2, 0.03, 6, 16), mat(0x1f2937), [-0.1, 0.05, 0.42]);
      eyes(0.06, 0.5, 0.22, 0.9, 0x1f2937);
      feet(0x64748b, -0.36);
    },
    emptymug: () => {
      // Taza Vacía: taza blanca con asa, interior oscuro vacío y una mosca
      add(new THREE.CylinderGeometry(0.4, 0.34, 0.7, 16), mat(0xf1f5f9), [0, 0, 0]);
      add(new THREE.CylinderGeometry(0.34, 0.34, 0.05, 16), mat(0x1e293b), [0, 0.34, 0]);
      add(new THREE.TorusGeometry(0.2, 0.07, 8, 16), mat(0xf1f5f9), [0.42, 0.02, 0], [0, Math.PI / 2, 0]);
      add(new THREE.SphereGeometry(0.05, 6, 6), mat(0x111827), [0.5, 0.6, 0.2]);
      eyes(0.16, 0.36, 0.2, 0.85);
      feet(0xcbd5e1, -0.4);
    },

    // ========== NUEVOS RAROS ==========
    rustybucket: () => {
      // Cubeta Oxidada: cubeta metálica oxidada con asa oxidada y óxido desprendiéndose
      add(new THREE.CylinderGeometry(0.44, 0.34, 0.8, 14), mat(0xb45309), [0, 0, 0]);
      add(new THREE.TorusGeometry(0.42, 0.05, 6, 18, Math.PI), mat(0x57534e), [0, 0.42, 0]);
      add(new THREE.CylinderGeometry(0.46, 0.46, 0.06, 14), mat(0x92400e), [0, 0.42, 0]);
      for (let i = 0; i < 4; i++) add(new THREE.SphereGeometry(0.07, 6, 6), mat(0x78350f), [(i - 1.5) * 0.16, -0.1 + (i % 2) * 0.3, 0.34]);
      eyes(0.1, 0.4, 0.2, 0.9);
      feet(0x44403c, -0.44);
    },
    meltedcone: () => {
      // Helado Derretido: cono de barquillo con bola rosada derritiéndose en gotas
      add(new THREE.ConeGeometry(0.34, 0.8, 12), mat(0xd97706), [0, -0.2, 0], [Math.PI, 0, 0]);
      add(new THREE.SphereGeometry(0.4, 14, 12), mat(0xfbcfe8), [0, 0.28, 0]);
      for (let i = 0; i < 4; i++) add(new THREE.SphereGeometry(0.1, 8, 8), mat(0xf9a8d4), [(i - 1.5) * 0.16, -0.05 - (i % 2) * 0.1, 0.3]);
      add(new THREE.SphereGeometry(0.06, 6, 6), mat(0xef4444), [0.1, 0.62, 0.1]);
      eyes(0.24, 0.34, 0.2, 0.85);
      feet(0xb45309, -0.55);
    },
    squarewheel: () => {
      // Rueda Cuadrada: rueda cuadrada negra con eje y cara mareada
      add(new THREE.BoxGeometry(0.9, 0.9, 0.24), mat(0x1f2937), [0, 0, 0], [0, 0, 0.2]);
      add(new THREE.CylinderGeometry(0.12, 0.12, 0.4, 12), mat(0x6b7280), [0, 0, 0], [Math.PI / 2, 0, 0]);
      add(new THREE.TorusGeometry(0.16, 0.04, 6, 14), mat(0x9ca3af), [0, 0, 0.2]);
      eyes(0.1, 0.16, 0.22, 0.85, 0x111827);
      feet(0x111827, -0.5);
    },
    brokentv: () => {
      // Tele Sin Señal: televisor viejo con pantalla de estática y antena torcida
      add(new THREE.BoxGeometry(1.0, 0.82, 0.7), mat(0x475569), [0, 0, 0]);
      add(new THREE.BoxGeometry(0.8, 0.6, 0.06), new THREE.MeshBasicMaterial({ color: 0x0f172a }), [0, 0.04, 0.38]);
      for (let i = 0; i < 6; i++) add(new THREE.BoxGeometry(0.7, 0.03, 0.02), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xe2e8f0 : 0x94a3b8 }), [0, -0.2 + i * 0.1, 0.42]);
      add(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 5), mat(0x9ca3af), [0.2, 0.6, 0], [0, 0, 0.5]);
      add(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 5), mat(0x9ca3af), [-0.2, 0.6, 0], [0, 0, -0.5]);
      feet(0x334155, -0.45);
    },

    // ========== NUEVOS ÉPICOS ==========
    neonphoenix: () => {
      // Fénix Neón: ave neón cian con alas desplegadas, cresta de fuego y aureola
      add(new THREE.OctahedronGeometry(0.76), mat(0x22d3ee, { emissive: 0x22d3ee, ei: 1 }));
      wings(0.18, 0x22d3ee, 0.85);
      horns(0.84, 0xfef08a);
      for (let i = 0; i < 5; i++) add(new THREE.ConeGeometry(0.1, 0.32, 6), mat(0x67e8f9, { ei: 1 }), [(i - 2) * 0.16, 0.5 + (i % 2) * 0.12, -0.1]);
      halo(1.1, 0x22d3ee);
      eyes(0.18, 0.6, 0.22, 1.05, 0xfef08a);
      feet(0x0e7490, -0.5);
    },
    crystalhydra: () => {
      // Hidra de Cristal: cuerpo cristalino con 3 cabezas de dragón facetadas y cristales
      add(new THREE.DodecahedronGeometry(0.7), mat(0x67e8f9, { emissive: 0x22d3ee, ei: 0.9 }));
      for (let h = -1; h <= 1; h++) {
        add(new THREE.ConeGeometry(0.2, 0.5, 6), mat(0x22d3ee, { ei: 1 }), [h * 0.44, 0.5, 0.1], [0, 0, h * -0.4]);
        add(new THREE.OctahedronGeometry(0.16), mat(0xffffff, { ei: 1.2 }), [h * 0.6, 0.78, 0.12]);
      }
      for (let i = 0; i < 4; i++) add(new THREE.ConeGeometry(0.08, 0.3, 5), mat(0xa5f3fc, { ei: 1 }), [(i - 1.5) * 0.2, 0.2, -0.4], [0.3, 0, 0]);
      wings(0.1, 0x22d3ee, 0.6);
      halo(1.15, 0x67e8f9);
      feet(0x0e7490, -0.5);
    },
    thunderknight: () => {
      // Caballero Relámpago: armadura dorada con yelmo, rayos y aureola eléctrica
      add(new THREE.BoxGeometry(0.86, 1.0, 0.6), mat(0xfde047, { emissive: 0xfacc15, ei: 0.8 }));
      add(new THREE.SphereGeometry(0.34, 12, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xfacc15), [0, 0.5, 0]);
      visor(0.16, 0.34, 0xffffff);
      add(new THREE.ConeGeometry(0.1, 0.4, 5), mat(0x38bdf8, { ei: 1.2 }), [0, 0.86, 0]);
      for (let i = 0; i < 3; i++) add(new THREE.BoxGeometry(0.06, 0.3, 0.06), mat(0x38bdf8, { ei: 1.2 }), [(i - 1) * 0.5, 0.1, -0.2], [0, 0, (i - 1) * 0.5]);
      wings(0.2, 0xfde047, 0.7);
      halo(1.18, 0xfef08a);
      feet(0x92400e, -0.5);
    },

    // ========== NUEVOS MÍTICOS ==========
    galaxytitan: () => {
      // Titán Galáctico: cuerpo cósmico con anillos galácticos, estrellas y aura
      add(new THREE.DodecahedronGeometry(0.82), mat(0x1e1b4b, { emissive: 0xf43f5e, ei: 1 }));
      for (let i = 0; i < 10; i++) add(new THREE.SphereGeometry(0.06, 6, 6), mat(0xffffff, { ei: 1.2 }), [(Math.random() - 0.5) * 1.4, (Math.random() - 0.5) * 1.4, (Math.random() - 0.5) * 1.4]);
      add(new THREE.TorusGeometry(1.0, 0.05, 8, 32), new THREE.MeshBasicMaterial({ color: 0xf43f5e }), [0, 0, 0], [Math.PI / 2.4, 0, 0]);
      add(new THREE.TorusGeometry(1.0, 0.05, 8, 32), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }), [0, 0, 0], [-Math.PI / 2.4, 0, 0]);
      horns(0.9, 0xf43f5e);
      wings(0.2, 0x4c1d95, 0.9);
      halo(1.25, 0xf43f5e);
      eyes(0.2, 0.66, 0.24, 1.15, 0xfef08a);
    },
    infernooverlord: () => {
      // Señor del Inframundo: ente de fuego con cuernos, llamas y aura carmesí
      add(new THREE.ConeGeometry(0.8, 1.4, 8), mat(0x7f1d1d, { emissive: 0xf43f5e, ei: 1 }), [0, -0.05, 0]);
      horns(0.9, 0xf97316);
      for (let i = 0; i < 6; i++) add(new THREE.ConeGeometry(0.12, 0.4, 6), mat(0xf97316, { ei: 1.1 }), [Math.cos(i * Math.PI / 3) * 0.5, 0.2 + (i % 2) * 0.2, Math.sin(i * Math.PI / 3) * 0.5]);
      wings(0.2, 0xdc2626, 0.92);
      halo(1.2, 0xf97316);
      visor(0.2, 0.56, 0xfef08a);
      crown(1.0);
    },
    celestialdragon: () => {
      // Dragón Celestial Supremo: dragón dorado/celeste con 4 alas, dobles aureolas y cristales
      add(new THREE.TorusKnotGeometry(0.54, 0.19, 64, 12), mat(0xfbbf24, { emissive: 0xf43f5e, ei: 1 }));
      horns(0.9, 0xfef08a);
      wings(0.2, 0xfbbf24, 0.95);
      wings(0.12, 0x38bdf8, 0.7);
      halo(1.22, 0xfef08a);
      halo(1.4, 0x38bdf8);
      for (let i = 0; i < 5; i++) add(new THREE.OctahedronGeometry(0.1), mat(0xffffff, { ei: 1.2 }), [(i - 2) * 0.34, 0.7 + (i % 2) * 0.16, -0.1]);
      visor(0.18, 0.6, 0xfef08a);
      crown(1.02);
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
    blueberryblob: () => { add(new THREE.SphereGeometry(0.65, 16, 14), mat(), [0, -0.05, 0], [0, 0, 0], [1, 0.8, 1]); add(new THREE.SphereGeometry(0.2, 10, 8), mat(0x312e81), [0, 0.55, 0]); eyes(0.12, 0.55); feet(0x4338ca); },
    cheesemouse: () => { add(new THREE.ConeGeometry(0.72, 1.1, 6), mat(), [0, 0, 0], [0, Math.PI / 6, 0]); ears(0.55, false, 0xf472b6); add(new THREE.CylinderGeometry(0.03, 0.06, 0.8, 7), mat(0xf472b6), [0, -0.25, -0.65], [1.2, 0, 0]); eyes(0.12, 0.46); feet(0xfacc15); },
    sleepycloud: () => { add(new THREE.SphereGeometry(0.48, 12, 10), mat(), [-0.38, 0, 0]); add(new THREE.SphereGeometry(0.58, 12, 10), mat(), [0.15, 0.08, 0]); add(new THREE.SphereGeometry(0.4, 12, 10), mat(), [0.55, -0.02, 0]); add(new THREE.BoxGeometry(0.36, 0.04, 0.04), mat(0x475569), [0, 0.08, 0.49]); halo(0.85, 0x7dd3fc); },
    tinycoconut: () => { add(new THREE.SphereGeometry(0.62, 14, 12), mat(), [0, 0, 0], [0, 0, 0], [0.9, 1.1, 0.9]); add(new THREE.SphereGeometry(0.42, 12, 10), mat(0xfef3c7), [0, 0.1, 0.27]); add(new THREE.ConeGeometry(0.12, 0.3, 5), mat(0x22c55e), [0.15, 0.73, 0]); eyes(0.1, 0.58); feet(0x78350f); },
    bubblejelly: () => { add(new THREE.SphereGeometry(0.62, 14, 12), mat(), [0, 0.35, 0]); for (let i = 0; i < 5; i++) add(new THREE.CylinderGeometry(0.06, 0.12, 0.6, 7), mat(), [(i - 2) * 0.22, -0.38, 0]); for (let i = 0; i < 4; i++) add(new THREE.SphereGeometry(0.12, 8, 8), mat(0xe9d5ff), [Math.cos(i * 1.57) * 0.8, 0.2 + i * 0.12, Math.sin(i * 1.57) * 0.8]); eyes(0.3, 0.53); },
    robobee: () => { add(new THREE.SphereGeometry(0.62, 12, 10), mat(), [0, 0, 0], [0, 0, 0], [1, 0.8, 1]); for (const z of [-0.18, 0.12, 0.42]) add(new THREE.BoxGeometry(1.08, 0.15, 0.15), mat(0x111827), [0, -0.08, z]); wings(0.42, 0xffffff, 0.42); horns(0.65, 0x111827); eyes(0.15, 0.55); },
    pancakepup: () => { for (let i = 0; i < 3; i++) add(new THREE.CylinderGeometry(0.58, 0.58, 0.19, 16), mat(i ? 0xfbbf24 : 0xfde68a), [0, -0.25 + i * 0.2, 0]); ears(0.42, true, 0x92400e); add(new THREE.SphereGeometry(0.08, 8, 8), mat(0xf97316), [0, 0.1, 0.6]); eyes(0.2, 0.56); feet(0x92400e, -0.65); },
    moonmoth: () => { add(new THREE.SphereGeometry(0.42, 12, 10), mat(), [0, 0, 0]); wings(0.1, 0x818cf8, 1.1); add(new THREE.CylinderGeometry(0.035, 0.04, 0.58, 6), mat(0xfef08a), [-0.16, 0.53, 0]); add(new THREE.CylinderGeometry(0.035, 0.04, 0.58, 6), mat(0xfef08a), [0.16, 0.53, 0]); halo(0.9, 0xfef08a); eyes(0.1, 0.37); },
    coralwyrm: () => { add(new THREE.TorusKnotGeometry(0.48, 0.18, 48, 8), mat()); horns(0.78, 0xfda4af); wings(0.15, 0xfb7185, 0.72); eyes(0.2, 0.6); },
    clockworkowl: () => { add(new THREE.SphereGeometry(0.62, 12, 10), mat()); ears(0.72, true, 0xfacc15); add(new THREE.TorusGeometry(0.28, 0.06, 8, 20), mat(0xfacc15), [-0.25, 0.15, 0.48]); add(new THREE.TorusGeometry(0.28, 0.06, 8, 20), mat(0xfacc15), [0.25, 0.15, 0.48]); eyes(0.18, 0.54); wings(0.02, 0x7c3aed, 0.4); },
    stormram: () => { add(new THREE.SphereGeometry(0.65, 12, 10), mat()); horns(0.48, 0xe0f2fe); add(new THREE.TorusGeometry(0.18, 0.06, 8, 16), mat(0x38bdf8), [-0.48, 0.48, 0.03], [0, 0, 0.8]); add(new THREE.TorusGeometry(0.18, 0.06, 8, 16), mat(0x38bdf8), [0.48, 0.48, 0.03], [0, 0, -0.8]); eyes(0.14, 0.56); feet(0x475569); },
    crystalfox: () => { add(new THREE.OctahedronGeometry(0.72), mat()); ears(0.74, true, 0x67e8f9); add(new THREE.ConeGeometry(0.18, 0.85, 6), mat(0x67e8f9), [0, -0.2, -0.72], [Math.PI / 2, 0, 0]); halo(1.1, 0xffffff); eyes(0.2, 0.58); feet(0x155e75); },
    aurorastag: () => { add(new THREE.SphereGeometry(0.62, 14, 12), mat()); horns(0.82, 0x34d399); for (let i = 0; i < 4; i++) add(new THREE.ConeGeometry(0.1, 0.52, 5), mat(0xa7f3d0), [(i - 1.5) * 0.22, 1.1 + (i % 2) * 0.2, 0]); halo(1.42, 0x6ee7b7); eyes(0.16, 0.6); },
    tidecolossus: () => { add(new THREE.BoxGeometry(0.95, 1.25, 0.8), mat(), [0, -0.02, 0]); add(new THREE.SphereGeometry(0.48, 12, 10), mat(0x7dd3fc), [0, 0.62, 0]); for (let i = 0; i < 3; i++) add(new THREE.ConeGeometry(0.12, 0.48, 5), mat(0x38bdf8), [(i - 1) * 0.42, 0.95, 0]); wings(0.22, 0x0ea5e9, 0.8); eyes(0.48, 0.42); },
    starglassgolem: () => { add(new THREE.IcosahedronGeometry(0.78, 0), mat()); for (let i = 0; i < 6; i++) add(new THREE.OctahedronGeometry(0.14), mat(0xffffff), [Math.cos(i) * 0.78, Math.sin(i * 2) * 0.48, Math.sin(i) * 0.45]); visor(0.15, 0.58, 0xe879f9); halo(1.15, 0xffffff); },
    eclipsehydra: () => { add(new THREE.DodecahedronGeometry(0.63), mat()); for (let i = 0; i < 3; i++) { add(new THREE.ConeGeometry(0.21, 0.75, 6), mat(0x7c3aed), [(i - 1) * 0.45, 0.78, 0]); add(new THREE.SphereGeometry(0.15, 8, 8), mat(0xfef08a), [(i - 1) * 0.45, 1.15, 0.05]); } wings(0.12, 0x6d28d9, 0.9); },
    timelessphoenix: () => { add(new THREE.TorusKnotGeometry(0.55, 0.19, 56, 10), mat()); wings(0.28, 0xfb923c, 1.0); for (let i = 0; i < 5; i++) add(new THREE.ConeGeometry(0.12, 0.55, 5), mat(0xfde047), [(i - 2) * 0.25, 0.8 + (i % 2) * 0.1, -0.2]); halo(1.25, 0xfef08a); },
    nebulaempress: () => { add(new THREE.SphereGeometry(0.64, 14, 12), mat()); crown(0.85); wings(0.2, 0xc084fc, 1.05); for (let i = 0; i < 3; i++) add(new THREE.TorusGeometry(0.8 + i * 0.14, 0.035, 8, 28), mat([0xe879f9, 0x818cf8, 0x67e8f9][i]), [0, 0, 0], [Math.PI / 2, i * 0.55, 0]); },
    prismsovereign: () => { add(new THREE.OctahedronGeometry(0.78, 1), mat()); for (let i = 0; i < 6; i++) add(new THREE.ConeGeometry(0.13, 0.62, 5), mat([0xef4444, 0xfacc15, 0x22c55e, 0x38bdf8, 0x6366f1, 0xec4899][i]), [Math.cos(i) * 0.65, 0.25, Math.sin(i) * 0.65]); crown(0.95); halo(1.3, 0xffffff); },
    infinityoracle: () => { add(new THREE.SphereGeometry(0.48, 16, 14), mat(0x312e81)); add(new THREE.SphereGeometry(0.24, 14, 12), new THREE.MeshBasicMaterial({ color: 0xffffff }), [0, 0.1, 0.44]); add(new THREE.SphereGeometry(0.12, 10, 8), new THREE.MeshBasicMaterial({ color: 0xf0abfc }), [0, 0.1, 0.64]); for (let i = 0; i < 3; i++) add(new THREE.TorusGeometry(0.75 + i * 0.16, 0.04, 8, 32), mat([0x67e8f9, 0xf0abfc, 0xfef08a][i]), [0, 0, 0], [Math.PI / 2, i * 0.7, 0]); horns(0.82, 0xf0abfc); }
  };

  (builders[brainrot.id] || builders.nugget)();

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

  if (mutation) {
    const mc = mutation === 'cosmic' ? 0xa855f7 : 0xf97316;
    g.traverse(obj => {
      if (obj.isMesh && obj.material?.emissive) {
        obj.material.emissive.setHex(mc);
        obj.material.emissiveIntensity = 1.2;
      }
    });
    add(new THREE.TorusGeometry(0.98, 0.05, 8, 28), new THREE.MeshBasicMaterial({ color: mc }), [0, -0.35, 0], [Math.PI / 2, 0, 0]);
  }
  return g;
}