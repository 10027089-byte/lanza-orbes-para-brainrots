export const BRAINROTS = [
  // 6 Comunes
  { id: "nugget", name: "Nugget Novato", emoji: "🍗", chance: 2, tier: "Común", color: "#d97706", reward: 10, income: 2, shape: "box", accessory: "eyes" },
  { id: "capy", name: "Capibara Dormido", emoji: "🦫", chance: 4, tier: "Común", color: "#92400e", reward: 15, income: 4, shape: "sphere", accessory: "ears_orange" },
  { id: "rat", name: "Rata de Ohio", emoji: "🐀", chance: 8, tier: "Común", color: "#94a3b8", reward: 25, income: 7, shape: "cone", accessory: "ears_tail" },
  { id: "pigeon", name: "Paloma Táctica", emoji: "🕊️", chance: 12, tier: "Común", color: "#cbd5e1", reward: 32, income: 10, shape: "octa", accessory: "helmet_wings" },
  { id: "frog", name: "Rana Chill", emoji: "🐸", chance: 15, tier: "Común", color: "#22c55e", reward: 40, income: 12, shape: "sphere", accessory: "frog_eyes" },
  { id: "toast", name: "Tostada Loca", emoji: "🍞", chance: 25, tier: "Común", color: "#f59e0b", reward: 60, income: 18, shape: "box", accessory: "shades" },

  // 6 No Comunes
  { id: "mewing", name: "Gato Mewing", emoji: "😼", chance: 50, tier: "No Común", color: "#38bdf8", reward: 100, income: 30, shape: "octa", accessory: "cat_ears_shades" },
  { id: "duck", name: "Pato Sigma", emoji: "🦆", chance: 90, tier: "No Común", color: "#facc15", reward: 160, income: 50, shape: "sphere", accessory: "beak_shades" },
  { id: "skibidi", name: "Tostadora Skibidi", emoji: "📺", chance: 150, tier: "No Común", color: "#2dd4bf", reward: 250, income: 85, shape: "box", accessory: "antenna" },
  { id: "doge", name: "Doge Flotante", emoji: "🐕", chance: 250, tier: "No Común", color: "#fbbf24", reward: 400, income: 140, shape: "sphere", accessory: "cat_ears_halo" },
  { id: "axolotl", name: "Ajolote Hacker", emoji: "🦎", chance: 300, tier: "No Común", color: "#f472b6", reward: 500, income: 180, shape: "dodeca", accessory: "gills_visor" },
  { id: "ninja", name: "Hamster Ninja", emoji: "🐹", chance: 400, tier: "No Común", color: "#60a5fa", reward: 600, income: 220, shape: "sphere", accessory: "headband" },

  // 6 Raros
  { id: "rizz", name: "Mago del Rizz", emoji: "🧙", chance: 650, tier: "Raro", color: "#a855f7", reward: 950, income: 350, shape: "cone", accessory: "wizard_hat" },
  { id: "banana", name: "Banana Glitch", emoji: "🍌", chance: 1000, tier: "Raro", color: "#fde047", reward: 1500, income: 550, shape: "torus", accessory: "shades_halo" },
  { id: "penguin", name: "Pingüino Turbo", emoji: "🐧", chance: 1500, tier: "Raro", color: "#3b82f6", reward: 2200, income: 850, shape: "dodeca", accessory: "beak_wings" },
  { id: "slime", name: "Slime Cósmico", emoji: "👾", chance: 2000, tier: "Raro", color: "#ec4899", reward: 3200, income: 1300, shape: "sphere", accessory: "crown_halo" },
  { id: "kingrat", name: "Rey Rata Dorada", emoji: "👑", chance: 2500, tier: "Raro", color: "#facc15", reward: 5000, income: 2000, shape: "cone", accessory: "crown_ears" },
  { id: "shark", name: "Tiburón con Tenis", emoji: "🦈", chance: 3000, tier: "Raro", color: "#0284c7", reward: 6500, income: 2600, shape: "cone", accessory: "fin_sneakers" },

  // 2 Épicos
  { id: "neondragon", name: "Dragón de Neón", emoji: "🐉", chance: 4500, tier: "Épico", color: "#fb7185", reward: 10000, income: 4200, shape: "torusKnot", accessory: "horns_wings" },
  { id: "celestialcapy", name: "Capybara Celestial", emoji: "✨", chance: 7000, tier: "Épico", color: "#fde047", reward: 18000, income: 7500, shape: "dodeca", accessory: "crown_wings_halo" }
];

export function rollBrainrot(luckMultiplier = 1) {
  const sorted = [...BRAINROTS].sort((a, b) => b.chance - a.chance);
  for (const b of sorted) {
    const effectiveChance = Math.max(1, b.chance / luckMultiplier);
    if (Math.random() * effectiveChance < 1) {
      return b;
    }
  }
  return BRAINROTS[0];
}
export function getBrainrot(id) {
  return BRAINROTS.find(b => b.id === id) || BRAINROTS[0];
}
