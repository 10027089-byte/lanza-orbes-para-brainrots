export const BRAINROTS = [
  // 5 Comunes — income 2/s a 18/s
  { id: "nugget", name: "Nugget Novato", chance: 2, tier: "Común", color: "#a3e635", reward: 10, income: 2, shape: "box" },
  { id: "capy", name: "Capibara Dormido", chance: 4, tier: "Común", color: "#84cc16", reward: 15, income: 4, shape: "sphere" },
  { id: "rat", name: "Rata de Ohio", chance: 8, tier: "Común", color: "#94a3b8", reward: 25, income: 7, shape: "cone" },
  { id: "frog", name: "Rana Chill", chance: 15, tier: "Común", color: "#4ade80", reward: 40, income: 12, shape: "octa" },
  { id: "toast", name: "Tostada Loca", chance: 25, tier: "Común", color: "#cbd5e1", reward: 60, income: 18, shape: "box" },

  // 5 No Comunes — income 30/s a 220/s
  { id: "mewing", name: "Gato Mewing", chance: 50, tier: "No Común", color: "#38bdf8", reward: 100, income: 30, shape: "octa" },
  { id: "duck", name: "Pato Sigma", chance: 90, tier: "No Común", color: "#0ea5e9", reward: 160, income: 50, shape: "torus" },
  { id: "skibidi", name: "Tostadora Skibidi", chance: 150, tier: "No Común", color: "#2dd4bf", reward: 250, income: 85, shape: "box" },
  { id: "doge", name: "Doge Flotante", chance: 250, tier: "No Común", color: "#34d399", reward: 400, income: 140, shape: "sphere" },
  { id: "ninja", name: "Hamster Ninja", chance: 400, tier: "No Común", color: "#60a5fa", reward: 600, income: 220, shape: "cone" },

  // 5 Raros — income 350/s a 2,000/s
  { id: "rizz", name: "Mago del Rizz", chance: 650, tier: "Raro", color: "#c084fc", reward: 950, income: 350, shape: "cone" },
  { id: "banana", name: "Banana Glitch", chance: 1000, tier: "Raro", color: "#a855f7", reward: 1500, income: 550, shape: "torus" },
  { id: "penguin", name: "Pingüino Turbo", chance: 1500, tier: "Raro", color: "#e879f9", reward: 2200, income: 850, shape: "dodeca" },
  { id: "slime", name: "Slime Cósmico", chance: 2000, tier: "Raro", color: "#f472b6", reward: 3200, income: 1300, shape: "sphere" },
  { id: "kingrat", name: "Rey Rata Dorada", chance: 2500, tier: "Raro", color: "#facc15", reward: 5000, income: 2000, shape: "torusKnot" }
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

/**
 * Calcula el ingreso pasivo total (monedas/segundo) de los Brainrots colocados en Tu Base.
 * Recibe un array de objetos { id } o los brainrots completos.
 */
export function calculatePassiveIncome(brainrotItems) {
  const byId = Object.fromEntries(BRAINROTS.map(b => [b.id, b]));
  let total = 0;
  for (const item of brainrotItems) {
    const b = typeof item === 'string' ? byId[item] : byId[item.id];
    if (b) total += b.income;
  }
  return total;
}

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
