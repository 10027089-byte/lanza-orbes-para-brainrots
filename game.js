import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { BRAINROTS, rollBrainrot, buildBrainrotModel } from './brainrots.js';
import {
  applyInitialSettings,
  attachBoxityRuntime,
  endBoxityGameplay,
  getBoxityEnvironment,
  getBoxitySDK,
  getBoxitySettings,
  grantVipFree,
  isVipUnlockedLocal,
  openBoxityMenu,
  showBoxityScreen,
  startBoxityGameplay,
  submitBoxityScore
} from './boxity.js';

// ============================================================
// ESTADO
// ============================================================
const REBIRTH_MULT = [1.0, 1.5, 2.0, 3.0, 4.5, 6.5, 8.5];
const MAX_REBIRTH = 6;
const MAX_INVENTORY_CAP = 25;
const WEIGHT_TIERS = [
  { tier: 1, name: "Pesa de Cartón", gain: 2, cost: 0, color: 0xc89b62, scale: 0.82 },
  { tier: 2, name: "Pesa de Madera", gain: 6, cost: 200, color: 0x8b5a2b, scale: 0.88 },
  { tier: 3, name: "Pesa de Piedra", gain: 18, cost: 900, color: 0x737373, scale: 0.94 },
  { tier: 4, name: "Pesa de Hierro", gain: 50, cost: 3500, color: 0x94a3b8, scale: 1.00 },
  { tier: 5, name: "Pesa de Oro", gain: 140, cost: 12000, color: 0xfacc15, scale: 1.06 },
  { tier: 6, name: "Pesa de Rubí", gain: 380, cost: 40000, color: 0xef4444, scale: 1.12 },
  { tier: 7, name: "Pesa de Diamante", gain: 1000, cost: 120000, color: 0x38bdf8, scale: 1.18 },
  { tier: 8, name: "Pesa de Obsidiana", gain: 2600, cost: 350000, color: 0x312e81, scale: 1.24 },
  { tier: 9, name: "Pesa Eléctrica", gain: 6500, cost: 1000000, color: 0xfde047, scale: 1.30 },
  { tier: 10, name: "Pesa de Plasma", gain: 16000, cost: 2800000, color: 0xec4899, scale: 1.36 },
  { tier: 11, name: "Pesa Estelar", gain: 38000, cost: 7500000, color: 0xa78bfa, scale: 1.42 },
  { tier: 12, name: "Pesa Agujero Negro", gain: 88000, cost: 19000000, color: 0x1f2937, scale: 1.48 },
  { tier: 13, name: "Pesa Celestial", gain: 200000, cost: 48000000, color: 0xf8fafc, scale: 1.54 },
  { tier: 14, name: "Pesa Divina del Caos", gain: 430000, cost: 115000000, color: 0xdc2626, scale: 1.60 },
  { tier: 15, name: "Pesa Omnipotente (MÁX)", gain: 900000, cost: 250000000, color: 0x14b8a6, scale: 1.66 }
];
const STAGE_STRENGTH_REQ = [
  1, 35, 120, 400, 1200, 3200, 8000, 19000, 45000, 100000,
  150000, 225000, 340000, 500000, 750000, 1100000, 1700000, 2500000, 3800000, 5600000,
  8400000, 12600000, 19000000, 28000000, 42000000, 63000000, 95000000, 140000000, 210000000, 320000000,
  480000000, 720000000, 1080000000, 1600000000, 2400000000, 3600000000, 5400000000, 8100000000, 12000000000, 18000000000,
  27000000000, 41000000000, 61000000000, 92000000000, 138000000000, 206000000000, 310000000000, 460000000000, 690000000000, 1000000000000
];

// Evolución visual del Orbe de Suerte (sube con Fuerza y Suerte)
const ORB_TIERS = [
  { name: 'Orbe de Suerte Azul', color: 0x00f0ff, emissive: 0x0088ff, scale: 1.0, trail: 0x38bdf8, minStrength: 0, minLuck: 0 },
  { name: 'Orbe Ígneo', color: 0xff6b1a, emissive: 0xff3300, scale: 1.12, trail: 0xffa500, minStrength: 5000, minLuck: 3 },
  { name: 'Orbe Eléctrico', color: 0xfde047, emissive: 0xfacc15, scale: 1.24, trail: 0x67e8f9, minStrength: 120000, minLuck: 8 },
  { name: 'Orbe Agujero Negro', color: 0x6d28d9, emissive: 0x4c1d95, scale: 1.4, trail: 0xa855f7, minStrength: 5000000, minLuck: 20 },
  { name: 'Orbe Estelar Divino', color: 0xffffff, emissive: 0xfef08a, scale: 1.6, trail: 0xfde047, minStrength: 20000000, minLuck: 50 }
];

function getOrbTier() {
  let tier = ORB_TIERS[0];
  for (const candidate of ORB_TIERS) {
    if (state.strength >= candidate.minStrength || state.luck >= candidate.minLuck) tier = candidate;
  }
  return tier;
}
const state = {
  coins: 50,
  strength: 1,
  weightTier: 1,
  maxWeightTier: 1,
  luck: 1.0,
  unlocked: new Set(),
  bestChance: 0,
  luckCost: 800,
  inventoryCost: 1200,
  maxInventory: 5,
  inventory: [], // items { id, golden }
  rebirth: 0,
  passiveIncome: 0,
  luckBoostUntil: 0,
  autoThrow: false,
  gems: 0,
  gemUpgrades: {},
  quests: [],
  achievements: new Set(),
  playtimeRewards: new Set(),
  playSeconds: 0,
  totalThrows: 0,
  bestRollOdds: 0,
  redeemedCodes: new Set(),
  tutorialDone: false,
  climate: 'clear',
  climateRemaining: 0,
  climateCycle: 0,
  liveEvent: null,
  liveEventRemaining: 0,
  movementSpeedBoost: false
};

const REBIRTH_LEVELS = [
  { level: 1, cost: 15000, brainrotId: 'mewing', name: 'Gato Mewing', mult: 1.5, aura: 0x3b82f6 },
  { level: 2, cost: 90000, brainrotId: 'rizz', name: 'Mago del Rizz', mult: 2.0, aura: 0xa855f7 },
  { level: 3, cost: 450000, brainrotId: 'kingrat', name: 'Rey Rata Dorada', mult: 3.0, aura: 0xffd700 },
  { level: 4, cost: 2200000, brainrotId: 'neondragon', name: 'Dragón de Neón (Épico)', mult: 4.5, aura: 0xdc2626 },
  { level: 5, cost: 10000000, brainrotId: 'abyssalkraken', name: 'Kraken Abisal (Mítico)', mult: 6.5, aura: 0x67e8f9 },
  { level: 6, cost: 50000000, brainrotId: 'voiddragon', name: 'Dragón del Vacío (Mítico)', mult: 8.5, aura: 0x22d3ee }
];

const GEM_UPGRADES = [
  { id: 'luck', icon: '🍀', name: '+25% Suerte Permanente', description: 'Multiplica x1.25 toda tu Suerte al lanzar orbes. Permanente.', cost: 40 },
  { id: 'income', icon: '💰', name: '+50% Ganancias Permanentes', description: 'Tus pedestales de base generan x1.5 monedas por segundo. Permanente.', cost: 35 },
  { id: 'critical', icon: '🎯', name: 'Zona Crítica Más Amplia', description: 'La banda de Tiro Crítico crece de 95–100% a 90–100% de carga.', cost: 30 },
  { id: 'aura', icon: '✨', name: 'Orbe / Aura Suprema', description: 'Un orbe dorado supremo orbita a tu personaje para siempre.', cost: 60 }
];

const GIFT_CODES = [
  { id: 'BRAINROT2025', icon: '🧠', description: '25,000 💵 para empezar fuerte', rewards: { coins: 25000 } },
  { id: 'ORBESEDOR', icon: '🔮', description: '5 💎 de gemas internas', rewards: { gems: 5 } },
  { id: 'BIENVENIDA3', icon: '🎉', description: '50,000 💵 + 3 💎 de bienvenida', rewards: { coins: 50000, gems: 3 } },
  { id: 'SUERTEGOD', icon: '🍀', description: '2 minutos de Suerte x10', rewards: { luckBoostMinutes: 2 } }
];

const SAVE_KEY = 'lanza-orbes-brainrots-save-v2';
let developerLuckMultiplier = 1;
let developerLuckUntil = 0;
let adminIncomeMultiplier = 1;
let pendingBaseItems = [];
let restoredQuests = null;
let gymTrainTimer = 0;
let isTraining = false;

// ============================================================
// TIPOS DE MUTACIÓN APILABLES (1, 2, 3... ∞)
// ============================================================
const MUTATION_TYPES = {
  cosmic: { emoji: '🌠', label: 'Cósmico', bonus: 0.35 },
  solar: { emoji: '🌅', label: 'Solar', bonus: 0.3 },
  taco: { emoji: '🌮', label: 'Taco', bonus: 0.25 },
  dorado: { emoji: '🌟', label: 'Dorado', bonus: 0.4 },
  electrico: { emoji: '⚡', label: 'Eléctrico', bonus: 0.3 },
  diamante: { emoji: '💎', label: 'Diamante', bonus: 0.45 },
  arcoiris: { emoji: '🌈', label: 'Arcoíris', bonus: 0.45 },
  glitch: { emoji: '👾', label: 'Glitch', bonus: 0.5 },
  eclipse: { emoji: '🌑', label: 'Eclipse', bonus: 0.45 },
  pizza: { emoji: '🍕', label: 'Pizza', bonus: 0.25 }
};

// ============================================================
// EVENTOS EN VIVO (10 eventos rotativos de 90s)
// ============================================================
const LIVE_EVENTS = [
  { id: 'tacos', name: 'Lluvia de Tacos', emoji: '🌮', mutation: 'taco', duration: 90, coinMult: 3, fx: 'tacos', palette: { sky: 0x7c2d12, fog: 0x9a3412, sun: 0xfbbf24, glow: 0xf59e0b } },
  { id: 'golden', name: 'Hora Dorada', emoji: '🌟', mutation: 'dorado', duration: 90, coinMult: 2.5, fx: 'golden', palette: { sky: 0xb45309, fog: 0xd97706, sun: 0xfff0aa, glow: 0xfacc15 } },
  { id: 'storm', name: 'Tormenta Eléctrica', emoji: '⚡', mutation: 'electrico', duration: 90, strengthMult: 3, fx: 'storm', palette: { sky: 0x0f172a, fog: 0x1e293b, sun: 0xe2e8f0, glow: 0x38bdf8 } },
  { id: 'meteors', name: 'Lluvia de Meteoritos', emoji: '☄️', mutation: 'solar', duration: 90, luckMult: 2, fx: 'meteors', palette: { sky: 0x7c1d12, fog: 0x9a3412, sun: 0xfdba74, glow: 0xf97316 } },
  { id: 'aurora', name: 'Aurora Cósmica', emoji: '🌌', mutation: 'cosmic', duration: 90, luckMult: 2.5, fx: 'aurora', palette: { sky: 0x080b2b, fog: 0x21164d, sun: 0xc4b5fd, glow: 0xa855f7 } },
  { id: 'diamonds', name: 'Fiebre de Diamantes', emoji: '💎', mutation: 'diamante', duration: 90, criticalBonus: 0.05, fx: 'diamonds', palette: { sky: 0x083344, fog: 0x155e75, sun: 0xcfcefd, glow: 0x67e8f9 } },
  { id: 'rainbow', name: 'Arcoíris Supremo', emoji: '🌈', mutation: 'arcoiris', duration: 90, luckMult: 2, coinMult: 2, strengthMult: 2, fx: 'rainbow', palette: { sky: 0x1e1b4b, fog: 0x4c1d95, sun: 0xfbcfe8, glow: 0xf472b6 } },
  { id: 'glitch', name: 'Invasión Glitch 404', emoji: '👾', mutation: 'glitch', duration: 90, secretLuckMult: 4, fx: 'glitch', palette: { sky: 0x011627, fog: 0x003b46, sun: 0x22c55e, glow: 0x22ff88 } },
  { id: 'eclipse', name: 'Eclipse Solar', emoji: '🌑', mutation: 'eclipse', duration: 90, coinMult: 3.5, fx: 'eclipse', palette: { sky: 0x020617, fog: 0x1e1b4b, sun: 0x94a3b8, glow: 0x7c3aed } },
  { id: 'pizza', name: 'Fiesta de Pizza', emoji: '🍕', mutation: 'pizza', duration: 90, speedMult: 2, strengthMult: 2, fx: 'pizza', palette: { sky: 0x9a3412, fog: 0xc2410c, sun: 0xfde047, glow: 0xfb923c } }
];
let liveEventNextTimer = 200;
let lastRemoteAdminAbuseId = null;
let lastHourlyEventKey = '';
function getActiveLiveEvent() {
  return state.liveEvent ? LIVE_EVENTS.find(event => event.id === state.liveEvent) ?? null : null;
}
function liveEventCoinMult() { return getActiveLiveEvent()?.coinMult ?? 1; }
function liveEventLuckMult() { return getActiveLiveEvent()?.luckMult ?? 1; }
function liveEventStrengthMult() { return getActiveLiveEvent()?.strengthMult ?? 1; }
function liveEventSpeedMult() { return getActiveLiveEvent()?.speedMult ?? 1; }
function liveEventCriticalBonus() { return getActiveLiveEvent()?.criticalBonus ?? 0; }
function liveEventSecretLuckMult() { return getActiveLiveEvent()?.secretLuckMult ?? 1; }
function describeLiveEventEffects(event) {
  const parts = [];
  if (event.coinMult) parts.push(`Ganancias x${event.coinMult}`);
  if (event.luckMult) parts.push(`Suerte x${event.luckMult}`);
  if (event.strengthMult) parts.push(`Fuerza x${event.strengthMult}`);
  if (event.speedMult) parts.push(`Velocidad x${event.speedMult}`);
  if (event.criticalBonus) parts.push(`Zona crítica +${Math.round(event.criticalBonus * 100)}%`);
  if (event.secretLuckMult) parts.push(`Suerte x${event.secretLuckMult} para Secretos`);
  if (event.mutation) {
    const type = MUTATION_TYPES[event.mutation];
    if (type) parts.push(`Mutación ${type.label} ${type.emoji}`);
  }
  return parts.join(' · ');
}

// ============================================================
// MUTACIONES APILABLES: helpers compatibles con saves antiguos
// ============================================================
function itemMutations(item) {
  if (Array.isArray(item?.mutations) && item.mutations.length) {
    return item.mutations.filter(m => typeof m === 'string' && MUTATION_TYPES[m]);
  }
  return item?.mutation && MUTATION_TYPES[item.mutation] ? [item.mutation] : [];
}
function mutationIncomeMultiplier(item) {
  const list = itemMutations(item);
  if (!list.length) return 1;
  const typeBonus = list.reduce((sum, m) => sum + (MUTATION_TYPES[m]?.bonus ?? 0), 0);
  return 1 + list.length * 0.85 + typeBonus;
}
function mutationBadge(item) {
  const list = itemMutations(item);
  if (!list.length) return '';
  const emojis = [...new Set(list)].map(m => MUTATION_TYPES[m]?.emoji ?? '🧬').join('');
  return `<span class="mutation-badge">🧬 ×${list.length} ${emojis}</span>`;
}
function mutationPrefixText(mutation) {
  const type = mutation ? MUTATION_TYPES[mutation] : null;
  return type ? `${type.emoji} ${type.label} ` : '';
}
function addMutationsToItem(item, count) {
  if (!item) return 0;
  const list = itemMutations(item);
  const pool = Object.keys(MUTATION_TYPES);
  for (let i = 0; i < count; i++) {
    const mutation = pool[Math.floor(Math.random() * pool.length)];
    list.push(mutation);
  }
  item.mutation = list[0];
  item.mutations = list;
  return list.length;
}

function loadSavedProgress() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    for (const key of ['coins', 'gems', 'strength', 'luck', 'luckCost', 'inventoryCost', 'bestChance', 'bestRollOdds', 'maxInventory', 'rebirth', 'weightTier', 'maxWeightTier', 'playSeconds', 'totalThrows', 'passiveIncome']) {
      if (Number.isFinite(saved[key])) state[key] = saved[key];
    }
    state.maxInventory = THREE.MathUtils.clamp(Math.floor(state.maxInventory), 5, MAX_INVENTORY_CAP);
    state.weightTier = THREE.MathUtils.clamp(Math.floor(state.weightTier), 1, WEIGHT_TIERS.length);
    state.maxWeightTier = THREE.MathUtils.clamp(Math.max(state.weightTier, Math.floor(state.maxWeightTier)), 1, WEIGHT_TIERS.length);
    state.rebirth = THREE.MathUtils.clamp(Math.floor(state.rebirth), 0, MAX_REBIRTH);
    state.strength = Math.max(1, state.strength);
    const offlineSeconds = Number.isFinite(saved.lastSavedAt)
      ? THREE.MathUtils.clamp((Date.now() - saved.lastSavedAt) / 1000, 0, 8 * 3600)
      : 0;
    if (offlineSeconds >= 60 && state.passiveIncome > 0) {
      state.offlineEarnings = Math.floor(state.passiveIncome * offlineSeconds);
      state.coins += state.offlineEarnings;
    }
    const normalizeItem = item => item && BRAINROTS.some(brainrot => brainrot.id === item.id)
      ? {
        id: item.id,
        golden: Boolean(item.golden),
        mutation: ['cosmic', 'solar'].includes(item.mutation) ? item.mutation : null,
        mutations: Array.isArray(item.mutations) ? item.mutations.filter(m => typeof m === 'string' && MUTATION_TYPES[m]).slice(0, 1000) : [],
        fused: Boolean(item.fused),
        fusedIncome: Number.isFinite(item.fusedIncome) && item.fusedIncome >= 0 ? Math.floor(item.fusedIncome) : null
      }
      : null;
    state.inventory = Array.isArray(saved.inventory) ? saved.inventory.map(normalizeItem).filter(Boolean).slice(0, MAX_INVENTORY_CAP) : [];
    if (saved.gemUpgrades && typeof saved.gemUpgrades === 'object') {
      for (const upgrade of GEM_UPGRADES) {
        if (saved.gemUpgrades[upgrade.id]) state.gemUpgrades[upgrade.id] = true;
      }
    }
    state.unlocked = new Set(Array.isArray(saved.unlocked) ? saved.unlocked.filter(id => BRAINROTS.some(b => b.id === id)) : []);
    const achievementIds = new Set(['first_throw', 'collector_10', 'full_collection', 'first_rebirth']);
    state.achievements = new Set(Array.isArray(saved.achievements) ? saved.achievements.filter(id => achievementIds.has(id)) : []);
    state.playtimeRewards = new Set(Array.isArray(saved.playtimeRewards) ? saved.playtimeRewards.filter(seconds => [120, 300, 600, 1200].includes(seconds)) : []);
    const giftCodeIds = new Set(GIFT_CODES.map(giftCode => giftCode.id));
    state.redeemedCodes = new Set(Array.isArray(saved.redeemedCodes) ? saved.redeemedCodes.filter(id => giftCodeIds.has(id)) : []);
    state.tutorialDone = Boolean(saved.tutorialDone);
    pendingBaseItems = Array.isArray(saved.baseItems) ? saved.baseItems.slice(0, 12).map(normalizeItem) : [];
    restoredQuests = Array.isArray(saved.quests) ? saved.quests : null;
  } catch (error) {
    console.warn('[Save] Could not load saved progress:', error);
  }
}
loadSavedProgress();
let submittedStrengthRecord = state.strength;
let submittedStageRecord = 0;

function permMult() {
  return REBIRTH_MULT[state.rebirth] ?? 1.0;
}

// ============================================================
// ESCENA / RENDERER
// ============================================================
const SKY_COLOR = 0x5ec8ff;
const FOG_COLOR = 0x9ad9ff;

const scene = new THREE.Scene();
scene.background = new THREE.Color(SKY_COLOR);
scene.fog = new THREE.Fog(FOG_COLOR, 120, 420);

const camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 900);
let cameraLookTarget = null;
camera.position.set(0, 9, 13);

// Camara orbital libre 360 estilo Roblox
let cameraYaw = 0;
let cameraPitch = 0.5;
let cameraDistance = 6.8;
const CAMERA_MIN_DISTANCE = 4.5;
const CAMERA_MAX_DISTANCE = 18;
const CAMERA_MIN_PITCH = 0.18;
const CAMERA_MAX_PITCH = 1.1;
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

// --- Atmósfera estilo Roblox: luz hemisférica celeste/verde + sol cálido ---
const hemiLight = new THREE.HemisphereLight(0xcdeeff, 0x7bc96f, 1.15);
hemiLight.position.set(0, 120, 0);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfff2cc, 2.1);
sunLight.position.set(60, 110, 40);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 1;
sunLight.shadow.camera.far = 320;
sunLight.shadow.camera.left = -110;
sunLight.shadow.camera.right = 110;
sunLight.shadow.camera.top = 110;
sunLight.shadow.camera.bottom = -110;
sunLight.shadow.bias = -0.0004;
sunLight.shadow.normalBias = 0.02;
scene.add(sunLight);
scene.add(sunLight.target);

const fillLight = new THREE.DirectionalLight(0xbfe3ff, 0.45);
fillLight.position.set(-70, 60, -60);
scene.add(fillLight);

// --- Sol visible en el cielo ---
const sunDisc = new THREE.Mesh(
  new THREE.SphereGeometry(14, 24, 24),
  new THREE.MeshBasicMaterial({ color: 0xfff6c8, fog: false })
);
sunDisc.position.set(180, 220, -260);
scene.add(sunDisc);
const sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({
  map: makeGlowTexture(),
  color: 0xfff1b0,
  transparent: true,
  opacity: 0.85,
  depthWrite: false,
  fog: false
}));
sunGlow.scale.set(110, 110, 1);
sunGlow.position.copy(sunDisc.position);
scene.add(sunGlow);

const starPositions = new Float32Array(360 * 3);
for (let i = 0; i < 360; i++) {
  starPositions[i * 3] = (Math.random() - 0.5) * 280;
  starPositions[i * 3 + 1] = 18 + Math.random() * 110;
  starPositions[i * 3 + 2] = -420 + Math.random() * 500;
}
const starGeometry = new THREE.BufferGeometry();
starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
const climateStars = new THREE.Points(starGeometry, new THREE.PointsMaterial({
  color: 0xe9d5ff,
  size: 1.7,
  transparent: true,
  opacity: 0.9,
  fog: false
}));
climateStars.visible = false;
scene.add(climateStars);
const shootingStars = Array.from({ length: 4 }, () => {
  const streak = new THREE.Group();
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 6, 6),
    new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false })
  );
  const tailGeometry = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-3, 1, 0),
    new THREE.Vector3(0, 0, 0)
  ]);
  const tail = new THREE.Line(tailGeometry, new THREE.LineBasicMaterial({
    color: 0xc4b5fd,
    transparent: true,
    opacity: 0.85,
    fog: false
  }));
  streak.add(tail, head);
  streak.visible = false;
  streak.userData.life = 0;
  scene.add(streak);
  return streak;
});
let shootingStarTimer = 0;

function makeGlowTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, 'rgba(255, 250, 220, 1)');
  gradient.addColorStop(0.4, 'rgba(255, 240, 180, 0.6)');
  gradient.addColorStop(1, 'rgba(255, 240, 180, 0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeGrassTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d');
  x.fillStyle = '#3cb043';
  x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3200; i++) {
    x.fillStyle = Math.random() > 0.5 ? 'rgba(74,222,128,0.35)' : 'rgba(28,120,40,0.35)';
    const s = 1 + Math.random() * 2;
    x.fillRect(Math.random() * 256, Math.random() * 256, s, s);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(14, 7);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// --- Nubes 3D estilizadas flotando lentamente ---
const clouds = [];
function createCloud(scale) {
  const group = new THREE.Group();
  const puffMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 1,
    metalness: 0,
    emissive: 0xdfefff,
    emissiveIntensity: 0.25
  });
  const puffs = 4 + Math.floor(Math.random() * 3);
  for (let i = 0; i < puffs; i++) {
    const radius = 3 + Math.random() * 2.5;
    const puff = new THREE.Mesh(new THREE.SphereGeometry(radius, 12, 10), puffMat);
    puff.position.set((i - puffs / 2) * 3.4 + Math.random() * 1.5, Math.random() * 1.6, Math.random() * 2.4 - 1.2);
    puff.scale.y = 0.75;
    group.add(puff);
  }
  group.scale.setScalar(scale);
  return group;
}

for (let i = 0; i < 16; i++) {
  const cloud = createCloud(1.6 + Math.random() * 1.9);
  cloud.position.set(
    (Math.random() - 0.5) * 320,
    70 + Math.random() * 45,
    -220 + Math.random() * 340
  );
  cloud.userData.speed = 0.6 + Math.random() * 1.1;
  clouds.push(cloud);
  scene.add(cloud);
}

const BASE_SECOND_FLOOR_Y = 4.6;
const BASE_SCALE = 1.2;
const myBaseSlots = [];
let myBaseWalkable = null;

const BASE_CONFIGS = [
  { number: 1, color: 0x22c55e, x: -76, z: 0,  rotY: Math.PI / 2 },
  { number: 2, color: 0x38bdf8, x: -76, z: 46, rotY: Math.PI / 2 },
  { number: 3, color: 0xa855f7, x: -50, z: 74, rotY: Math.PI },
  { number: 4, color: 0xf59e0b, x: -17, z: 74, rotY: Math.PI },
  { number: 5, color: 0xef4444, x: 17, z: 74, rotY: Math.PI },
  { number: 6, color: 0xec4899, x: 50, z: 74, rotY: Math.PI },
  { number: 7, color: 0x14b8a6, x: 76, z: 0,  rotY: -Math.PI / 2 },
  { number: 8, color: 0x6366f1, x: 76, z: 46, rotY: -Math.PI / 2 }
];
function getBaseForJoinOrder(joinIndex) {
  return BASE_CONFIGS[(Math.max(1, joinIndex) - 1) % BASE_CONFIGS.length];
}
function baseLocalToWorld(cfg, lx, lz) {
  const c = Math.cos(cfg.rotY);
  const s = Math.sin(cfg.rotY);
  return [cfg.x + lx * c + lz * s, cfg.z - lx * s + lz * c];
}
const myBaseConfig = getBaseForJoinOrder(1);
const BASE_SPAWN_LOCAL = [0, 22];
const BASE_GYM_LOCAL = [-9.5, 15.5];
const GYM_POSITIONS = BASE_CONFIGS.map(cfg => baseLocalToWorld(cfg, BASE_GYM_LOCAL[0], BASE_GYM_LOCAL[1]));
function getBaseSpawnPosition() {
  const [sx, sz] = baseLocalToWorld(myBaseConfig, BASE_SPAWN_LOCAL[0], BASE_SPAWN_LOCAL[1]);
  return [sx, 0, sz];
}

const STAGE_COUNT = 50;
const STAGE_LENGTH = 15;
const LANE_START_Z = -4;
const LAUNCH_ZONE_CENTER_Z = -2;
const LAUNCH_BARRIER_LOCAL_Z = -4.5;
const LAUNCH_WALK_LIMIT_Z = LAUNCH_ZONE_CENTER_Z + LAUNCH_BARRIER_LOCAL_Z + 0.55;
const stageTiles = [];
const stageFlashTimers = new Map();
const STAGE_BIOMES = [
  { name: 'Prado Inicial', ground: 0x4d8c37, accent: 0xffd24a, decor: 'meadow' },
  { name: 'Colina Trébol', ground: 0x287a43, accent: 0x8bc34a, decor: 'clover' },
  { name: 'Bosque Roble', ground: 0x5d452b, accent: 0x916b3d, decor: 'oak' },
  { name: 'Arboleda Mística', ground: 0x315c56, accent: 0x61e6be, decor: 'mystic-tree' },
  { name: 'Arroyo Cristalino', ground: 0x348b98, accent: 0x9af3f0, decor: 'stream' },
  { name: 'Valle de Flores', ground: 0x8e5c72, accent: 0xff92bd, decor: 'flower-valley' },
  { name: 'Cañón Arcilla', ground: 0xa84f35, accent: 0xe89b62, decor: 'canyon' },
  { name: 'Dunas Doradas', ground: 0xc18a35, accent: 0xffe083, decor: 'dunes' },
  { name: 'Oasis Esmeralda', ground: 0x23785e, accent: 0x55dfaa, decor: 'oasis' },
  { name: 'Pirámide Antigua', ground: 0x9b713c, accent: 0xf5c969, decor: 'pyramid' },
  { name: 'Casa del Abuelo', ground: 0x7e9850, accent: 0xffed9a, decor: 'grandpa-house' },
  { name: 'Granja del Abuelo', ground: 0x6f8635, accent: 0xd8ae55, decor: 'farm' },
  { name: 'Pantano Niebla', ground: 0x536d61, accent: 0xa5c7b9, decor: 'swamp' },
  { name: 'Bosque de Hongos', ground: 0x8d3d62, accent: 0xff8ca8, decor: 'mushrooms' },
  { name: 'Cueva Amatista', ground: 0x573a86, accent: 0xc29bff, decor: 'amethyst' },
  { name: 'Mina de Rubíes', ground: 0x713342, accent: 0xff5268, decor: 'ruby-mine' },
  { name: 'Lago Congelado', ground: 0x4d8198, accent: 0xb4f5ff, decor: 'frozen-lake' },
  { name: 'Tundra Polar', ground: 0x71899a, accent: 0xd6f3f5, decor: 'polar-tundra' },
  { name: 'Glaciar Zafiro', ground: 0x37639c, accent: 0x73baff, decor: 'sapphire-glacier' },
  { name: 'Pico Nevado', ground: 0x9eafb5, accent: 0xffffff, decor: 'snowy-peak' },
  { name: 'Cráter Magma', ground: 0x762e24, accent: 0xff7040, decor: 'magma-crater' },
  { name: 'Río de Lava', ground: 0xb33e1e, accent: 0xffb52e, decor: 'lava-river' },
  { name: 'Forja Volcánica', ground: 0x57332b, accent: 0xff8b27, decor: 'volcanic-forge' },
  { name: 'Tierra Obsidiana', ground: 0x302b3d, accent: 0xb59be0, decor: 'obsidian' },
  { name: 'Reino Caramelo', ground: 0xb14b83, accent: 0xffb5dc, decor: 'candy' },
  { name: 'Cascada Chocolate', ground: 0x704638, accent: 0xd7a26e, decor: 'chocolate-falls' },
  { name: 'Isla Pastel', ground: 0x75a7a1, accent: 0xffc4a8, decor: 'cake-island' },
  { name: 'Arrecife Coral', ground: 0x287f82, accent: 0xff806d, decor: 'coral-reef' },
  { name: 'Fosa Abisal', ground: 0x202c55, accent: 0x7e83d8, decor: 'abyss' },
  { name: 'Ruinas Atlántida', ground: 0x326f78, accent: 0xe0c66c, decor: 'atlantis' },
  { name: 'Templo Azteca', ground: 0x577243, accent: 0xc0ad58, decor: 'aztec-temple' },
  { name: 'Jardín Zen', ground: 0x9c9278, accent: 0x658d67, decor: 'zen-garden' },
  { name: 'Castillo Medieval', ground: 0x656c78, accent: 0xc3a7dc, decor: 'medieval-castle' },
  { name: 'Torre Hechicero', ground: 0x464269, accent: 0xd39bff, decor: 'wizard-tower' },
  { name: 'Bosque Embrujado', ground: 0x364737, accent: 0xb1cf69, decor: 'haunted-forest' },
  { name: 'Fábrica Steampunk', ground: 0x795b3b, accent: 0xdca15c, decor: 'steampunk' },
  { name: 'Ciudad Cyber', ground: 0x244d62, accent: 0x36e5df, decor: 'cyber-city' },
  { name: 'Distrito Neón', ground: 0x6c336d, accent: 0xff57d7, decor: 'neon-district' },
  { name: 'Bóveda Láser', ground: 0x3c4651, accent: 0xff4c83, decor: 'laser-vault' },
  { name: 'Isla Flotante', ground: 0x688d70, accent: 0xd4e68b, decor: 'floating-island' },
  { name: 'Reino de las Nubes', ground: 0x8a9eaf, accent: 0xf2fbff, decor: 'cloud-kingdom' },
  { name: 'Olimpo Dorado', ground: 0xb89445, accent: 0xffef99, decor: 'olympus' },
  { name: 'Órbita Terrestre', ground: 0x31566e, accent: 0x63d9a5, decor: 'earth-orbit' },
  { name: 'Planeta Rojo', ground: 0xa34b3f, accent: 0xf58a65, decor: 'red-planet' },
  { name: 'Anillos de Saturno', ground: 0x9b7952, accent: 0xf1d49a, decor: 'saturn' },
  { name: 'Nebulosa Violeta', ground: 0x503b78, accent: 0xec8bff, decor: 'violet-nebula' },
  { name: 'Agujero Negro', ground: 0x171b2e, accent: 0xff7cba, decor: 'black-hole' },
  { name: 'Dimensión Cuántica', ground: 0x23575a, accent: 0x65f4e3, decor: 'quantum' },
  { name: 'Núcleo Galáctico', ground: 0x6a3d48, accent: 0xffc154, decor: 'galactic-core' },
  { name: 'Templo Supremo del Creador', ground: 0x554b39, accent: 0xfff0b3, decor: 'creator-temple' }
];

function getStageBiome(stage) {
  return STAGE_BIOMES[stage - 1] ?? STAGE_BIOMES[0];
}

function getStageAtZ(z) {
  if (z > LANE_START_Z) return 1;
  const dist = LANE_START_Z - z;
  const stage = Math.floor(dist / STAGE_LENGTH) + 1;
  return Math.max(1, Math.min(STAGE_COUNT, stage));
}

function getExactStageForStrength(strength = state.strength) {
  for (let index = 0; index < STAGE_STRENGTH_REQ.length - 1; index++) {
    const currentReq = STAGE_STRENGTH_REQ[index];
    const nextReq = STAGE_STRENGTH_REQ[index + 1];
    if (strength < nextReq) {
      return index + 1 + (strength - currentReq) / (nextReq - currentReq);
    }
  }
  return STAGE_COUNT;
}

// Etapa máxima alcanzada por la Fuerza actual del jugador (1 a 50 según STAGE_STRENGTH_REQ)
function maxStageByStrength(strength = state.strength) {
  let max = 1;
  for (let i = 0; i < STAGE_STRENGTH_REQ.length; i++) {
    if (strength >= STAGE_STRENGTH_REQ[i]) max = i + 1;
    else break;
  }
  return Math.max(1, Math.min(STAGE_COUNT, max));
}

// ============================================================
// WORLD
// ============================================================
function buildWorld() {
  const world = new THREE.Group();
  const totalLaneLength = STAGE_COUNT * STAGE_LENGTH;
  const laneEndZ = LANE_START_Z - totalLaneLength;
  const mapNorthZ = laneEndZ;
  const mapSouthZ = 100;
  const mapCenterZ = (mapNorthZ + mapSouthZ) / 2;
  const mapLength = mapSouthZ - mapNorthZ;

  // Suelo verde césped estilo Roblox
  const grassTex = makeGrassTexture();
  const baseAreaFloor = new THREE.Mesh(
    new THREE.BoxGeometry(270, 2, mapLength),
    new THREE.MeshStandardMaterial({ map: grassTex, color: 0x4ade80, roughness: 0.95 })
  );
  baseAreaFloor.position.set(0, -1, mapCenterZ);
  baseAreaFloor.receiveShadow = true;
  world.add(baseAreaFloor);

  // ---------- Pradera extendida hasta el horizonte (mapa gigante estilo plaza abierta) ----------
  const horizonFloor = new THREE.Mesh(
    new THREE.BoxGeometry(1600, 2, 1600),
    new THREE.MeshStandardMaterial({ map: grassTex, color: 0x3fae5f, roughness: 1 })
  );
  horizonFloor.position.set(0, -1.08, mapCenterZ);
  world.add(horizonFloor);

  // ---------- Caminos de piedra anchos conectando las zonas ----------
  const pathMat = new THREE.MeshStandardMaterial({ color: 0xb9c2cf, roughness: 0.95, metalness: 0.05 });
  function addStonePath(x, z, w, d) {
    const path = new THREE.Mesh(new THREE.BoxGeometry(w, 0.14, d), pathMat);
    path.position.set(x, 0.07, z);
    path.receiveShadow = true;
    world.add(path);
  }
  addStonePath(0, 32, 10, 64);
  addStonePath(0, 26, 152, 10);
  addStonePath(58, 0, 40, 9);
  addStonePath(-58, 0, 40, 9);
  addStonePath(58, 46, 40, 9);
  addStonePath(-58, 46, 40, 9);
  addStonePath(33, 52, 9, 46);
  addStonePath(-33, 52, 9, 46);

  // ---------- Murallas perimetrales ----------
  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x9ca3af, roughness: 0.9, metalness: 0.1, flatShading: true
  });
  const stoneDarkMat = new THREE.MeshStandardMaterial({
    color: 0x6b7280, roughness: 0.9, metalness: 0.1, flatShading: true
  });
  const wallHeight = 6.5;

  function addWall(x, z, w, h, d, rotY = 0) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), stoneMat);
    m.position.set(x, h / 2, z);
    if (rotY) m.rotation.y = rotY;
    m.castShadow = true; m.receiveShadow = true;
    world.add(m);
  }
  function addBattlements(x, z, w, d, rotY = 0) {
    const merlonW = 1.4, merlonH = 0.9;
    const step = merlonW + 0.55;
    const count = Math.round(w / step);
    const battlements = new THREE.Group();
    battlements.position.set(x, wallHeight - merlonH / 2, z);
    battlements.rotation.y = rotY;
    for (let i = 0; i <= count; i++) {
      const px = -w / 2 + i * step;
      const m = new THREE.Mesh(new THREE.BoxGeometry(merlonW, merlonH, d), stoneDarkMat);
      m.position.x = px;
      m.castShadow = true;
      battlements.add(m);
    }
    world.add(battlements);
  }

  addWall(-145, mapCenterZ, 1, wallHeight, mapLength);
  addBattlements(-145, mapCenterZ, mapLength, 1, Math.PI / 2);
  addWall(145, mapCenterZ, 1, wallHeight, mapLength);
  addBattlements(145, mapCenterZ, mapLength, 1, Math.PI / 2);
  addWall(0, mapSouthZ, 290, wallHeight, 1);
  addBattlements(0, mapSouthZ - 0.6, 290, 1);
  addWall(0, mapNorthZ, 280, wallHeight, 1);
  addBattlements(0, mapNorthZ + 0.6, 280, 1);

  const endWallHeight = 13;
  const endWall = new THREE.Mesh(new THREE.BoxGeometry(90, endWallHeight, 2.8), stoneDarkMat);
  endWall.position.set(0, endWallHeight / 2, mapNorthZ - 1.6);
  endWall.castShadow = true;
  endWall.receiveShadow = true;
  world.add(endWall);
  const endTrim = new THREE.Mesh(new THREE.BoxGeometry(92, 0.8, 3.4), stoneMat);
  endTrim.position.set(0, endWallHeight + 0.4, mapNorthZ - 1.6);
  endTrim.castShadow = true;
  world.add(endTrim);
  const endTorchL = new THREE.PointLight(0xffb84d, 1.6, 26);
  endTorchL.position.set(-38, endWallHeight + 2, mapNorthZ - 1.6);
  world.add(endTorchL);
  const endTorchR = new THREE.PointLight(0xffb84d, 1.6, 26);
  endTorchR.position.set(38, endWallHeight + 2, mapNorthZ - 1.6);
  world.add(endTorchR);

  const towerPos = [
    [-140, mapNorthZ], [140, mapNorthZ],
    [-140, mapSouthZ], [140, mapSouthZ]
  ];
  for (const [tx, tz] of towerPos) {
    const tower = new THREE.Group();
    tower.position.set(tx, 0, tz);
    const baseT = new THREE.Mesh(new THREE.BoxGeometry(3.2, wallHeight + 2.4, 3.2), stoneDarkMat);
    baseT.castShadow = true; baseT.receiveShadow = true; tower.add(baseT);
    const crown = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.1, 4.4), stoneMat);
    crown.position.y = wallHeight + 1.85; crown.castShadow = true; crown.receiveShadow = true; tower.add(crown);
    const topT = new THREE.Mesh(new THREE.ConeGeometry(2.6, 2.2, 8), stoneDarkMat);
    topT.position.y = wallHeight + 3.6; topT.castShadow = true; tower.add(topT);
    const lightT = new THREE.PointLight(0xfff2cc, 1.6, 18);
    lightT.position.set(0, wallHeight + 3.9, 0); tower.add(lightT);
    world.add(tower);
  }


  // ---------- Línea de tiro ----------
  const throwLine = new THREE.Mesh(new THREE.BoxGeometry(29.6, 0.35, 0.9), new THREE.MeshStandardMaterial({
    color: 0x00f0ff, emissive: 0x00f0ff, emissiveIntensity: 0.6
  }));
  throwLine.position.set(0, 0.18, LANE_START_Z);
  world.add(throwLine);

  function addGrandpaHouse(x, z) {
    const house = new THREE.Group();
    house.position.set(x, 0, z);
    const wall = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.8, 3.6), new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.9 }));
    wall.position.y = 1.4; wall.castShadow = true; wall.receiveShadow = true; house.add(wall);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.35, 2.1, 4), new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.85 }));
    roof.position.y = 3.7; roof.rotation.y = Math.PI / 4; roof.castShadow = true; house.add(roof);
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.7, 0.12), new THREE.MeshStandardMaterial({ color: 0x78350f }));
    door.position.set(0, 0.85, 1.87); house.add(door);
    for (const windowX of [-1.25, 1.25]) {
      const windowMesh = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.65, 0.14), new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.25 }));
      windowMesh.position.set(windowX, 1.8, 1.88); house.add(windowMesh);
    }
    world.add(house);
    const fenceMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7 });
    for (let index = 0; index < 9; index++) {
      const picket = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.9, 0.16), fenceMat);
      picket.position.set(x - 3.4 + index * 0.85, 0.45, z + 3.2);
      picket.castShadow = true; world.add(picket);
    }
    for (const y of [0.28, 0.66]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.12, 0.12), fenceMat);
      rail.position.set(x, y, z + 3.2); world.add(rail);
    }
  }

  function addStageBiomeDecor(stage, zCenter) {
    const biome = getStageBiome(stage);
    for (const side of [-1, 1]) {
      const shoulder = new THREE.Mesh(
        new THREE.BoxGeometry(17, 0.2, STAGE_LENGTH - 0.12),
        new THREE.MeshStandardMaterial({ color: biome.ground, roughness: 0.85, emissive: biome.ground, emissiveIntensity: biome.decor === 'lava-river' ? 0.22 : 0.04 })
      );
      shoulder.position.set(side * 22.5, 0.03, zCenter); shoulder.receiveShadow = true; world.add(shoulder);
      const x = side * 22.5;
      const z = zCenter + side * 2.5;
      const material = new THREE.MeshStandardMaterial({
        color: biome.accent,
        emissive: biome.accent,
        emissiveIntensity: biome.decor.includes('neon') || biome.decor.includes('laser') ? 0.65 : 0.16,
        metalness: ['ruby-mine', 'sapphire-glacier', 'obsidian', 'steampunk', 'cyber-city', 'laser-vault'].includes(biome.decor) ? 0.55 : 0.12,
        roughness: 0.42
      });
      const place = (geometry, px = x, py = 0.8, pz = z, rotY = 0) => {
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(px, py, pz);
        mesh.rotation.y = rotY;
        mesh.castShadow = true;
        world.add(mesh);
        return mesh;
      };
      const tree = (height = 2.8) => {
        place(new THREE.CylinderGeometry(0.2, 0.3, height * 0.55, 7), x, height * 0.28, z, 0);
        place(new THREE.ConeGeometry(1.05, height * 0.72, 7), x, height * 0.72, z, 0);
      };
      const crystal = (size = 0.8) => {
        const shard = place(new THREE.OctahedronGeometry(size), x, size, z);
        shard.scale.set(0.7, 1.8, 0.7);
      };
      const column = (px, height = 2.4) => place(new THREE.CylinderGeometry(0.22, 0.3, height, 8), px, height / 2, z);

      switch (biome.decor) {
        case 'meadow':
        case 'clover':
        case 'flower-valley': {
          const bloomCount = biome.decor === 'clover' ? 3 : biome.decor === 'flower-valley' ? 5 : 1;
          place(new THREE.CylinderGeometry(0.04, 0.06, 0.7, 6), x, 0.45, z);
          for (let petal = 0; petal < bloomCount; petal++) {
            const offset = (petal - (bloomCount - 1) / 2) * 0.34;
            place(new THREE.SphereGeometry(biome.decor === 'clover' ? 0.2 : 0.25, 8, 8), x + offset, 0.9, z, petal);
          }
          break;
        }
        case 'oak':
        case 'mystic-tree':
        case 'haunted-forest':
          tree(biome.decor === 'oak' ? 3.3 : 2.7);
          if (biome.decor === 'mystic-tree' || biome.decor === 'haunted-forest') {
            place(new THREE.TorusGeometry(0.75, 0.07, 8, 18), x, 2.1, z, Math.PI / 2);
          }
          break;
        case 'stream':
          place(new THREE.BoxGeometry(12, 0.12, 1.1), side * 22.5, 0.2, zCenter);
          crystal(0.55);
          break;
        case 'canyon':
          for (let rock = 0; rock < 3; rock++) place(new THREE.DodecahedronGeometry(0.75 + rock * 0.18), x + (rock - 1) * 0.9, 0.8, z);
          break;
        case 'dunes':
          place(new THREE.ConeGeometry(1.5, 2.2, 5), x, 1.1, z);
          place(new THREE.ConeGeometry(1.0, 1.5, 5), x + side * 1.3, 0.75, z + 0.7);
          break;
        case 'oasis':
          place(new THREE.CylinderGeometry(0.16, 0.22, 2.2, 7), x, 1.1, z);
          for (let leaf = 0; leaf < 5; leaf++) {
            const palm = place(new THREE.ConeGeometry(0.35, 1.5, 5), x + Math.cos(leaf) * 0.6, 2.1, z + Math.sin(leaf) * 0.6, leaf);
            palm.rotation.z = Math.PI / 2.6;
          }
          const pond = place(new THREE.CircleGeometry(1.25, 12), x + side * 2, 0.16, z);
          pond.rotation.x = -Math.PI / 2;
          break;
        case 'pyramid':
          place(new THREE.ConeGeometry(1.7, 2.7, 4), x, 1.35, z, Math.PI / 4);
          break;
        case 'grandpa-house':
          addGrandpaHouse(side * 41, zCenter);
          break;
        case 'farm':
          place(new THREE.BoxGeometry(2.4, 1.6, 1.8), x, 0.9, z);
          place(new THREE.ConeGeometry(1.8, 1.1, 4), x, 2.15, z, Math.PI / 4);
          for (let stalk = -1; stalk <= 1; stalk++) place(new THREE.CylinderGeometry(0.05, 0.08, 1.1, 5), x + stalk * 0.65, 0.6, z + side * 1.7);
          break;
        case 'swamp':
          for (let puff = -1; puff <= 1; puff++) {
            const mist = place(new THREE.SphereGeometry(0.75, 8, 6), x + puff * 0.65, 1.5 + (puff === 0 ? 0.25 : 0), z);
            mist.scale.set(1.3, 0.55, 0.75);
          }
          break;
        case 'mushrooms':
          for (let mushroom = 0; mushroom < 3; mushroom++) {
            const mx = x + (mushroom - 1) * 0.75;
            place(new THREE.CylinderGeometry(0.14, 0.18, 0.85, 7), mx, 0.5, z);
            place(new THREE.SphereGeometry(0.48, 8, 6), mx, 1.05, z);
          }
          break;
        case 'amethyst':
        case 'ruby-mine':
        case 'polar-tundra':
        case 'sapphire-glacier':
          for (let shard = 0; shard < 3; shard++) crystal(0.45 + shard * 0.1);
          break;
        case 'frozen-lake':
          place(new THREE.CylinderGeometry(1.35, 1.35, 0.08, 12), x, 0.2, z);
          place(new THREE.OctahedronGeometry(0.45), x, 0.8, z);
          break;
        case 'snowy-peak':
          place(new THREE.ConeGeometry(1.6, 3.1, 5), x, 1.55, z);
          place(new THREE.ConeGeometry(0.7, 1.2, 5), x, 2.4, z);
          break;
        case 'magma-crater':
          place(new THREE.TorusGeometry(1.2, 0.28, 8, 18), x, 0.35, z);
          place(new THREE.SphereGeometry(0.7, 10, 8), x, 0.25, z);
          break;
        case 'lava-river':
        case 'chocolate-falls':
          place(new THREE.BoxGeometry(11, 0.16, 1.15), side * 22.5, 0.2, zCenter);
          place(new THREE.BoxGeometry(0.8, 1.7, 0.8), x, 0.9, z);
          break;
        case 'volcanic-forge':
          place(new THREE.BoxGeometry(1.8, 1.8, 1.5), x, 0.9, z);
          place(new THREE.CylinderGeometry(0.35, 0.48, 2.2, 8), x, 2.4, z);
          place(new THREE.TorusGeometry(0.55, 0.1, 8, 16), x, 1.8, z);
          break;
        case 'obsidian':
          place(new THREE.BoxGeometry(0.8, 2.8, 0.8), x, 1.4, z, Math.PI / 4);
          place(new THREE.OctahedronGeometry(0.45), x, 3, z);
          break;
        case 'candy':
          place(new THREE.CylinderGeometry(0.1, 0.1, 1.7, 8), x, 0.85, z);
          place(new THREE.SphereGeometry(0.72, 12, 12), x, 1.9, z);
          break;
        case 'cake-island':
          place(new THREE.CylinderGeometry(1.35, 1.5, 0.7, 12), x, 0.45, z);
          place(new THREE.CylinderGeometry(1.05, 1.05, 0.55, 12), x, 1.05, z);
          place(new THREE.SphereGeometry(0.28, 8, 8), x, 1.5, z);
          break;
        case 'coral-reef':
          for (let branch = 0; branch < 3; branch++) {
            const coral = place(new THREE.CylinderGeometry(0.12, 0.2, 1.6 + branch * 0.3, 6), x + (branch - 1) * 0.55, 0.9, z);
            coral.rotation.z = (branch - 1) * 0.3;
          }
          break;
        case 'abyss':
          for (let spike = 0; spike < 3; spike++) place(new THREE.ConeGeometry(0.55, 2.2 + spike * 0.4, 5), x + (spike - 1) * 0.8, 1.1, z);
          break;
        case 'atlantis':
        case 'aztec-temple':
          place(new THREE.BoxGeometry(2.8, 0.5, 2.2), x, 0.3, z);
          for (let pillar = -1; pillar <= 1; pillar++) column(x + pillar * 0.8, 1.8);
          place(new THREE.BoxGeometry(3.2, 0.35, 2.4), x, 2.05, z);
          break;
        case 'zen-garden':
          place(new THREE.TorusGeometry(1.1, 0.05, 6, 18), x, 0.15, z);
          place(new THREE.DodecahedronGeometry(0.6), x, 0.65, z);
          for (const postX of [-0.9, 0.9]) place(new THREE.CylinderGeometry(0.09, 0.12, 1.6, 6), x + postX, 0.8, z);
          place(new THREE.BoxGeometry(2.2, 0.16, 0.18), x, 1.55, z);
          break;
        case 'medieval-castle':
          place(new THREE.BoxGeometry(2.8, 1.8, 1.2), x, 0.9, z);
          for (const towerX of [-1.25, 1.25]) {
            place(new THREE.CylinderGeometry(0.42, 0.52, 2.5, 8), x + towerX, 1.25, z);
            place(new THREE.ConeGeometry(0.55, 0.8, 8), x + towerX, 2.9, z);
          }
          break;
        case 'wizard-tower':
          place(new THREE.CylinderGeometry(0.55, 0.85, 2.7, 8), x, 1.35, z);
          place(new THREE.ConeGeometry(0.9, 1.6, 8), x, 3.5, z);
          break;
        case 'steampunk':
          place(new THREE.BoxGeometry(2.1, 1.6, 1.4), x, 0.8, z);
          place(new THREE.CylinderGeometry(0.36, 0.42, 2.4, 8), x, 2.5, z);
          place(new THREE.TorusGeometry(0.55, 0.12, 8, 16), x + side * 0.9, 1.2, z);
          break;
        case 'cyber-city':
        case 'neon-district':
        case 'laser-vault':
          for (let tower = -1; tower <= 1; tower++) place(new THREE.BoxGeometry(0.7, 2 + (tower + 1) * 0.7, 0.7), x + tower * 0.85, 1.2 + (tower + 1) * 0.35, z);
          place(new THREE.TorusGeometry(1.05, 0.07, 8, 20), x, 2.8, z, Math.PI / 2);
          break;
        case 'floating-island':
          for (let rock = 0; rock < 3; rock++) place(new THREE.DodecahedronGeometry(0.8), x + (rock - 1) * 0.7, 1.6 + (rock % 2) * 0.5, z);
          break;
        case 'cloud-kingdom':
          for (let puff = -1; puff <= 1; puff++) {
            const cloud = place(new THREE.SphereGeometry(0.78, 10, 8), x + puff * 0.7, 2 + (puff === 0 ? 0.2 : 0), z);
            cloud.scale.x = 1.25;
          }
          break;
        case 'olympus':
        case 'creator-temple':
          place(new THREE.BoxGeometry(3, 0.35, 2), x, 0.18, z);
          for (const pillarX of [-1, 0, 1]) column(x + pillarX * 0.9, 2.5);
          place(new THREE.BoxGeometry(3.4, 0.3, 2.2), x, 2.65, z);
          if (biome.decor === 'creator-temple') place(new THREE.OctahedronGeometry(0.55), x, 3.5, z);
          break;
        case 'earth-orbit':
        case 'red-planet':
        case 'saturn':
          place(new THREE.SphereGeometry(0.85, 14, 10), x, 1.1, z);
          place(new THREE.TorusGeometry(biome.decor === 'saturn' ? 1.45 : 1.2, 0.12, 8, 24), x, 1.1, z, Math.PI / 3);
          if (biome.decor === 'red-planet') place(new THREE.SphereGeometry(0.2, 8, 8), x + 1.15, 1.45, z);
          break;
        case 'violet-nebula':
          for (let star = 0; star < 5; star++) place(new THREE.SphereGeometry(0.12 + (star % 2) * 0.08, 6, 6), x + (star - 2) * 0.55, 1.1 + (star % 2) * 0.7, z);
          break;
        case 'black-hole':
          const voidCore = place(new THREE.SphereGeometry(0.85, 12, 10), x, 1.1, z);
          voidCore.material = new THREE.MeshStandardMaterial({ color: 0x03030a, roughness: 0.15, metalness: 0.4 });
          place(new THREE.TorusGeometry(1.15, 0.14, 8, 24), x, 1.1, z, Math.PI / 3);
          break;
        case 'quantum':
          for (let cube = 0; cube < 3; cube++) {
            const mesh = place(new THREE.BoxGeometry(0.65, 0.65, 0.65), x + (cube - 1) * 0.75, 1.15 + (cube % 2) * 0.7, z, cube * 0.6);
            mesh.rotation.set(0.4 * cube, 0.6 * cube, 0.3);
          }
          break;
        case 'galactic-core':
          place(new THREE.IcosahedronGeometry(0.9, 1), x, 1.4, z);
          place(new THREE.TorusGeometry(1.3, 0.08, 8, 24), x, 1.4, z, Math.PI / 3);
          break;
      }
    }
  }

  // ---------- Pistas de etapas ----------
  function buildStage(stageNum) {
    const i = stageNum - 1;
    const zCenter = LANE_START_Z - (i + 0.5) * STAGE_LENGTH;
    const biome = getStageBiome(stageNum);
    const stageColor = new THREE.Color(biome.ground);

    const tile = new THREE.Mesh(
      new THREE.BoxGeometry(36, 0.25, STAGE_LENGTH - 0.15),
      new THREE.MeshStandardMaterial({ color: stageColor, roughness: 0.5 })
    );
    tile.position.set(0, 0.12, zCenter);
    tile.receiveShadow = true;
    world.add(tile);
    stageTiles.push(tile);
    addStageBiomeDecor(stageNum, zCenter);

    // Bordes brillantes de cada etapa
    const edge = new THREE.Mesh(
      new THREE.BoxGeometry(36.4, 0.12, 0.35),
      new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: stageColor, emissiveIntensity: 0.9 })
    );
    edge.position.set(0, 0.28, zCenter - STAGE_LENGTH / 2 + 0.2);
    world.add(edge);

    const hexStr = '#' + stageColor.getHexString();
    const luck = (1 + (stageNum - 1) * 9 / (STAGE_COUNT - 1)).toFixed(1);
    const sign = createBillboard(`ETAPA ${stageNum} · ${biome.name}`, `Suerte x${luck} • Req: ${formatCompact(STAGE_STRENGTH_REQ[i])} 💪`, hexStr);
    const signColumn = stageNum % 3;
    sign.scale.set(5.2, 1.65, 1);
    sign.position.set([22, -22, 27][signColumn], 2.2 + signColumn * 1.1, zCenter);
    world.add(sign);
  }

  const INITIAL_STAGE_COUNT = 12;
  for (let stageNum = 1; stageNum <= INITIAL_STAGE_COUNT; stageNum++) {
    buildStage(stageNum);
  }
  let nextStage = INITIAL_STAGE_COUNT + 1;
  function buildRemainingStages() {
    const stagesPerBatch = 2;
    const batchEnd = Math.min(nextStage + stagesPerBatch - 1, STAGE_COUNT);
    while (nextStage <= batchEnd) {
      buildStage(nextStage);
      nextStage++;
    }
    if (nextStage <= STAGE_COUNT) setTimeout(buildRemainingStages, 0);
  }

  // ---------- Bases (asignadas por orden de llegada: 1, 2, 3... 8) ----------
  for (const cfg of BASE_CONFIGS) {
    const isMine = cfg.number === myBaseConfig.number;
    world.add(createPlayerBase({
      x: cfg.x,
      z: cfg.z,
      rotY: cfg.rotY,
      color: cfg.color,
      isMine,
      label: isMine ? `⭐ TU BASE (${cfg.number})` : `Base ${cfg.number}`
    }));
  }

  // ---------- Altar de Fusión 3D ----------
  buildFusionAltar(world);
  fusionAltarGroup.position.set(-22, 0, 36);
  buildMutationMachine(world);
  buildReincarnationMonument(world);
  buildLeaderboardBoard(world);

  // ---------- Zona de Códigos (próxima actualización) ----------
  codeZoneGroup = new THREE.Group();
  codeZoneGroup.position.set(48, 0, -20);
  const codePad = new THREE.Mesh(
    new THREE.CylinderGeometry(4.2, 4.5, 0.35, 12),
    new THREE.MeshStandardMaterial({
      color: 0x7e22ce,
      emissive: 0xa855f7,
      emissiveIntensity: 1.1,
      metalness: 0.45,
      roughness: 0.3
    })
  );
  codePad.position.y = 0.18;
  codePad.userData.codeZone = true;
  codePad.castShadow = true;
  codePad.receiveShadow = true;
  codeZoneGroup.add(codePad);

  const codeRing = new THREE.Mesh(
    new THREE.TorusGeometry(4.3, 0.14, 10, 40),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xfacc15, emissiveIntensity: 1.3, metalness: 0.7 })
  );
  codeRing.rotation.x = Math.PI / 2;
  codeRing.position.y = 0.4;
  codeZoneGroup.add(codeRing);

  const buildMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 0.7 });
  const pillarMat = new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0x7e22ce, emissiveIntensity: 0.65 });
  for (const x of [-3.6, 3.6]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.55, 3.2, 0.55), pillarMat);
    pillar.position.set(x, 1.75, -2.7);
    pillar.castShadow = true;
    codeZoneGroup.add(pillar);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.28, 0.8), buildMat);
    cap.position.set(x, 3.45, -2.7);
    codeZoneGroup.add(cap);
  }
  const constructionBar = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.22, 0.22), buildMat);
  constructionBar.position.set(0, 2.8, -2.7);
  constructionBar.rotation.z = -0.12;
  codeZoneGroup.add(constructionBar);
  const codeSign = createBillboard('🎟️ ZONA DE CÓDIGOS', 'ACÉRCATE PARA CANJEAR', '#facc15');
  codeSign.scale.set(9.3, 2.8, 1);
  codeSign.position.set(0, 5.2, 0);
  codeZoneGroup.add(codeSign);
  codeZoneGroup.traverse(child => {
    if (child.isMesh || child.isSprite) child.userData.codeZone = true;
  });
  world.add(codeZoneGroup);

  // ---------- ZONA DE LANZAMIENTO ----------
  launchZoneGroup = new THREE.Group();
  launchZoneGroup.position.set(0, 0, LAUNCH_ZONE_CENTER_Z);

  const zoneMat = new THREE.MeshStandardMaterial({
    color: 0x1e3a5f,
    emissive: 0x0b2e59,
    emissiveIntensity: 0.4,
    roughness: 0.5
  });
  const zoneFloor = new THREE.Mesh(new THREE.BoxGeometry(36, 0.32, 6), zoneMat);
  zoneFloor.position.set(0, 0.08, -1);
  zoneFloor.receiveShadow = true;
  launchZoneGroup.add(zoneFloor);

  const zoneBorder = new THREE.Group();
  function addZoneBar(x, z, w, d, rotY = 0) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.42, d), new THREE.MeshStandardMaterial({
      color: 0xffd700, emissive: 0xffb800, emissiveIntensity: 1.4
    }));
    m.position.set(x, 0.32, z);
    if (rotY) m.rotation.y = rotY;
    zoneBorder.add(m);
  }
  addZoneBar(0, -4, 36, 0.9);
  addZoneBar(0, +2, 36, 0.9);
  addZoneBar(-18, -1, 0.9, 6);
  addZoneBar(+18, -1, 0.9, 6);
  for (const [cx, cz] of [[-18,-4],[18,-4],[-18,2],[18,2]]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0, 0.85, 0.42, 8), new THREE.MeshStandardMaterial({
      color: 0xffd700, emissive: 0xffb800, emissiveIntensity: 1.4
    }));
    p.position.set(cx, 0.53, cz); zoneBorder.add(p);
  }
  const forceField = new THREE.Mesh(
    new THREE.BoxGeometry(35.8, 2.45, 0.18),
    new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      emissive: 0x06b6d4,
      emissiveIntensity: 1.65,
      transparent: true,
      opacity: 0.3,
      metalness: 0.28,
      roughness: 0.16,
      depthWrite: false
    })
  );
  forceField.position.set(0, 1.28, LAUNCH_BARRIER_LOCAL_Z);
  launchZoneGroup.add(forceField);
  const barrierGlowMaterial = new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.9 });
  for (const y of [0.12, 2.47]) {
    const glowRail = new THREE.Mesh(new THREE.BoxGeometry(36, 0.1, 0.28), barrierGlowMaterial);
    glowRail.position.set(0, y, LAUNCH_BARRIER_LOCAL_Z);
    launchZoneGroup.add(glowRail);
  }
  launchZoneGroup.add(zoneBorder);
  world.add(launchZoneGroup);

  const launchSign = createBillboard(
    '🎯 ZONA DE LANZAMIENTO',
    'Párate aquí para tirar',
    '#ffd700'
  );
  launchSign.scale.set(4.6, 1.5, 1);
  launchSign.position.set(0, 5.2, -1);
  launchZoneGroup.add(launchSign);

  // ---------- Decoración ----------
  const treeMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 1 });
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5d4037, roughness: 1 });
  const lampMat = new THREE.MeshStandardMaterial({ color: 0xffd700, emissive: 0xffecb3, emissiveIntensity: 0.8 });

  // Huellas reservadas de las 8 bases de 2 pisos (con margen de 2m incluido)
  const baseReservedRects = [
    { x: -76, z: 0, hx: 13.2, hz: 14 },
    { x: -76, z: 46, hx: 13.2, hz: 14 },
    { x: 76, z: 0, hx: 13.2, hz: 14 },
    { x: 76, z: 46, hx: 13.2, hz: 14 },
    { x: -50, z: 74, hx: 14, hz: 13.2 },
    { x: -17, z: 74, hx: 14, hz: 13.2 },
    { x: 17, z: 74, hx: 14, hz: 13.2 },
    { x: 50, z: 74, hx: 14, hz: 13.2 },
    { x: 0, z: -2, hx: 19, hz: 5 },
    { x: -15, z: 5, hx: 8.5, hz: 5.5 },
    { x: 15, z: 5, hx: 8.5, hz: 5.5 },
    { x: -21, z: 15, hx: 5, hz: 5 },
    { x: -22, z: 36, hx: 5, hz: 5 },
    { x: 13, z: 14, hx: 5, hz: 5 },
    { x: 48, z: -20, hx: 6.5, hz: 6.5 },
    ...GYM_POSITIONS.map(([gx, gz]) => ({ x: gx, z: gz, hx: 4.5, hz: 4.5 }))
  ];
  function isPlazaAreaFree(x, z, radius = 2) {
    for (const rect of baseReservedRects) {
      if (Math.abs(x - rect.x) <= rect.hx + radius && Math.abs(z - rect.z) <= rect.hz + radius) return false;
    }
    return true;
  }

  function addTree(x, z, scale = 1, rotY = 0) {
    if (!isPlazaAreaFree(x, z, 2.5)) return null;
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    if (rotY) group.rotation.y = rotY;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 2.4, 8), trunkMat);
    trunk.position.y = 1.35; trunk.castShadow = true; trunk.receiveShadow = true; group.add(trunk);
    for (let h = 0; h < 3; h++) {
      const foliage = new THREE.Mesh(new THREE.ConeGeometry(1.4 * scale, 2.6, 8), treeMat);
      foliage.position.y = 2.6 + h * 1.15;
      foliage.castShadow = true; group.add(foliage);
    }
    world.add(group);
    return group;
  }

  function addLamp(x, z, rotY = 0) {
    if (!isPlazaAreaFree(x, z, 2)) return null;
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    if (rotY) group.rotation.y = rotY;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 3.2, 8), new THREE.MeshStandardMaterial({ color: 0x6b7280 }));
    pole.position.y = 1.6; pole.castShadow = true; pole.receiveShadow = true; group.add(pole);
    const lamp = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.9, 8), lampMat);
    lamp.position.y = 3.4; lamp.rotation.x = Math.PI; lamp.castShadow = true; group.add(lamp);
    const light = new THREE.PointLight(0xfff2cc, 1.2, 14);
    light.position.set(0, 3.45, 0); group.add(light);
    world.add(group);
    return group;
  }

  addTree(-78, -20, 1.3); addTree(78, -20, 1.3);
  addTree(-100, 10, 1.2); addTree(100, 10, 1.2);
  addTree(-100, 44, 1.2); addTree(100, 44, 1.2);
  addTree(-72, 68, 1.3); addTree(72, 68, 1.3);
  addTree(-30, -20, 1.2); addTree(30, -20, 1.2);
  addTree(-58, -32, 1.4); addTree(58, -32, 1.4);
  addTree(-20, 54, 1.0); addTree(20, 54, 1.0);
  addTree(0, 76, 1.1);
  addLamp(-7.5, 20); addLamp(7.5, 20);
  addLamp(-7.5, 34); addLamp(7.5, 34);
  addLamp(-26, 10); addLamp(26, 10);
  addLamp(-46, 12); addLamp(46, 12);
  addLamp(-58, 56); addLamp(58, 56);
  addLamp(-60, -22); addLamp(60, -22);
  addLamp(0, 80);

  scene.add(world);
  setTimeout(buildRemainingStages, 0);
}

let launchZoneGroup = null;
let launchZoneActive = false;
let fusionAltarGroup = null;
let mutationMachineGroup = null;
let reincarnationStationGroup = null;
const leaderboardBoards = [];
let leaderboardRefreshTimer = 30;
let leaderboardRefreshing = false;
let codeZoneGroup = null;
let vipCrownMesh = null;
let hasVIP = false;
let suppressNextMouseThrow = false;

function buildFusionAltar(world) {
  const group = new THREE.Group();
  group.position.set(24, 0, -2);

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(2.4, 2.8, 1.0, 8),
    new THREE.MeshStandardMaterial({ color: 0x4c1d95, emissive: 0x7c3aed, emissiveIntensity: 0.5, roughness: 0.4 })
  );
  base.position.y = 0.5;
  base.castShadow = true; base.receiveShadow = true;
  group.add(base);

  const bowl = new THREE.Mesh(
    new THREE.TorusGeometry(1.4, 0.5, 12, 24),
    new THREE.MeshStandardMaterial({ color: 0xffd700, emissive: 0xffaa00, emissiveIntensity: 1.2, metalness: 0.85, roughness: 0.15 })
  );
  bowl.position.y = 1.6;
  bowl.rotation.x = Math.PI / 2;
  group.add(bowl);

  const glow = new THREE.PointLight(0xffd700, 2.2, 20);
  glow.position.set(0, 2.4, 0);
  group.add(glow);

  const sign = createBillboard('⚗️ ALTAR DE FUSIÓN', 'Fusiona 3 Brainrots', '#ffd700');
  sign.scale.set(7.0, 2.2, 1);
  sign.position.set(0, 4.6, 0);
  group.add(sign);

  world.add(group);
  fusionAltarGroup = group;
}

function buildMutationMachine(world) {
  const group = new THREE.Group();
  group.position.set(-21, 0, 15);
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(2.2, 2.8, 0.65, 12),
    new THREE.MeshStandardMaterial({ color: 0x164e63, emissive: 0x06b6d4, emissiveIntensity: 0.8, metalness: 0.6 })
  );
  base.position.y = 0.35;
  group.add(base);
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.65, 0.12, 12, 36),
    new THREE.MeshBasicMaterial({ color: 0x67e8f9 })
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 1.15;
  group.add(ring);
  const crystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.7),
    new THREE.MeshStandardMaterial({ color: 0xc084fc, emissive: 0x9333ea, emissiveIntensity: 1.6, metalness: 0.4 })
  );
  crystal.position.y = 1.8;
  group.add(crystal);
  const light = new THREE.PointLight(0x67e8f9, 2.4, 15);
  light.position.y = 2;
  group.add(light);
  const sign = createBillboard('🧬 MÁQUINA DE MUTACIONES', '60% MUTAR · ACÉRCATE Y HAZ CLIC', '#67e8f9');
  sign.scale.set(9.0, 2.5, 1);
  sign.position.y = 4;
  group.add(sign);
  group.traverse(object => { object.userData.mutationMachine = true; });
  world.add(group);
  mutationMachineGroup = group;
}

function buildReincarnationMonument(world) {
  const group = new THREE.Group();
  group.position.set(13, 0, 14);
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(2.4, 3.0, 0.7, 12),
    new THREE.MeshStandardMaterial({ color: 0x4a044e, emissive: 0xa21caf, emissiveIntensity: 0.55, metalness: 0.6, roughness: 0.3 })
  );
  base.position.y = 0.35;
  group.add(base);
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.8, 0.13, 12, 40),
    new THREE.MeshBasicMaterial({ color: 0xf0abfc })
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 1.25;
  group.add(ring);
  const gem = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.95),
    new THREE.MeshStandardMaterial({ color: 0xe879f9, emissive: 0xc026d3, emissiveIntensity: 1.7, metalness: 0.45, roughness: 0.15 })
  );
  gem.position.y = 2.15;
  group.add(gem);
  const light = new THREE.PointLight(0xe879f9, 2.6, 16);
  light.position.y = 2.4;
  group.add(light);
  const sign = createBillboard('💎 REENCARNACIÓN', 'Gana Gemas permanentes · Pulsa E', '#e879f9');
  sign.scale.set(9.0, 2.5, 1);
  sign.position.y = 4.4;
  group.add(sign);
  world.add(group);
  reincarnationStationGroup = group;
}

function drawLeaderboardBoard(boardIndex, title, columns) {
  const board = leaderboardBoards[boardIndex];
  if (!board) return;
  const { context: ctx, texture } = board;
  const width = board.canvas.width;
  const height = board.canvas.height;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#07111f';
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 46px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, width / 2, 58);
  const colWidth = width / columns.length;
  for (const [columnIndex, column] of columns.entries()) {
    const x = columnIndex * colWidth;
    ctx.fillStyle = '#0f2740';
    ctx.fillRect(x + 8, 82, colWidth - 16, height - 94);
    ctx.fillStyle = '#7dd3fc';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText(column.title, x + colWidth / 2, 122);
    ctx.textAlign = 'left';
    ctx.font = 'bold 22px sans-serif';
    for (let rank = 0; rank < 8; rank++) {
      const row = column.rows?.[rank];
      const y = 174 + rank * 60;
      ctx.fillStyle = rank < 3 ? '#fde68a' : '#e2e8f0';
      const name = row ? String(row.displayName || row.username || 'Jugador').slice(0, 18) : '—';
      const score = row ? Math.floor(Number(row.score) || 0).toLocaleString() : '—';
      ctx.fillText(`${rank + 1}. ${name}`, x + 24, y);
      ctx.fillStyle = '#4ade80';
      ctx.fillText(score, x + 24, y + 27);
    }
    ctx.textAlign = 'center';
  }
  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText(`🍀 Mejor tirada histórica: ${state.bestRollOdds > 0 ? `1 entre ${state.bestRollOdds.toLocaleString()}` : 'aún sin tiradas'}`, width / 2, height - 14);
  texture.needsUpdate = true;
}

function buildLocalValueColumn() {
  const value = calculateAccountValue();
  return {
    title: '💎 Valoración',
    rows: [{ displayName: `Tú · ${getAccountRank(value).name}`, score: value }]
  };
}

async function refreshLeaderboardBoard() {
  if (leaderboardRefreshing || !boxitySdk?.leaderboard?.getTop) return;
  leaderboardRefreshing = true;
  const boards = [
    { id: 'accumulated_coins', title: '💰 Monedas' },
    { id: 'strength_record', title: '💪 Fuerza' },
    { id: 'stage_record', title: '🚀 Etapa récord' }
  ];
  try {
    const columns = await Promise.all(boards.map(async board => ({
      ...board,
      rows: (await boxitySdk.leaderboard.getTop(board.id, { period: 'all', limit: 8 }))?.rows ?? []
    })));
    drawLeaderboardBoard(0, '🏆 TOP MONEDAS Y FUERZA', columns.slice(0, 2));
    drawLeaderboardBoard(1, '🏆 TOP ETAPA RÉCORD', [...columns.slice(2), buildLocalValueColumn()]);
  } catch (error) {
    console.warn('[Boxity] Could not refresh the 3D leaderboard:', error);
    const emptyBoards = boards.map(board => ({ ...board, rows: [] }));
    drawLeaderboardBoard(0, '🏆 TOP MONEDAS Y FUERZA', emptyBoards.slice(0, 2));
    drawLeaderboardBoard(1, '🏆 TOP ETAPA RÉCORD', [...emptyBoards.slice(2), buildLocalValueColumn()]);
  } finally {
    leaderboardRefreshing = false;
  }
}

function buildLeaderboardBoard(world) {
  const createBoard = ({ x, z, rotationY, title, columns }) => {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.rotation.y = rotationY;
    group.scale.setScalar(0.65);

    const plinth = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 0.65, 4.2),
      new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.55, roughness: 0.35 })
    );
    plinth.position.y = 0.325;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    group.add(plinth);

    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(13, 8.4, 0.55),
      new THREE.MeshStandardMaterial({ color: 0x7c2d12, emissive: 0xf59e0b, emissiveIntensity: 0.45, metalness: 0.55 })
    );
    frame.position.set(0, 5.0, 0);
    frame.castShadow = true;
    group.add(frame);

    const canvas = document.createElement('canvas');
    canvas.width = 1400;
    canvas.height = 900;
    const context = canvas.getContext('2d');
    const texture = new THREE.CanvasTexture(canvas);
    const panel = new THREE.Mesh(
      new THREE.PlaneGeometry(12.5, 7.9),
      new THREE.MeshBasicMaterial({ map: texture })
    );
    panel.position.set(0, 5.0, -0.29);
    group.add(panel);
    world.add(group);
    leaderboardBoards.push({ canvas, context, texture });
    drawLeaderboardBoard(leaderboardBoards.length - 1, title, columns);
  };

  createBoard({
    x: -15,
    z: 5,
    rotationY: Math.PI + 0.35,
    title: '🏆 TOP MONEDAS Y FUERZA',
    columns: [
      { title: '💰 Monedas', rows: [] },
      { title: '💪 Fuerza', rows: [] }
    ]
  });
  createBoard({
    x: 15,
    z: 5,
    rotationY: Math.PI - 0.35,
    title: '🏆 TOP ETAPA RÉCORD',
    columns: [
      { title: '🚀 Etapa récord', rows: [] },
      { title: '💎 Valoración', rows: [] }
    ]
  });
  void refreshLeaderboardBoard();
}

function createPlayerBase({ label, color, x, z, rotY, isMine }) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.rotation.y = rotY;
  group.scale.setScalar(BASE_SCALE);

  if (isMine) myBaseWalkable = { x, z, cos: Math.cos(rotY), sin: Math.sin(rotY) };
  {
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(19.2, 0.36, 17.8),
      new THREE.MeshPhysicalMaterial({
        color: 0x164e63,
        emissive: 0x0891b2,
        emissiveIntensity: 0.35,
        metalness: 0.35,
        roughness: 0.32,
        transparent: true,
        opacity: 0.82
      })
    );
    deck.position.y = BASE_SECOND_FLOOR_Y - 0.18;
    deck.receiveShadow = true;
    group.add(deck);

    const neonMaterial = new THREE.MeshStandardMaterial({
      color: 0x67e8f9,
      emissive: 0x06b6d4,
      emissiveIntensity: 0.9,
      metalness: 0.2,
      roughness: 0.25
    });
    const addRail = (width, height, depth, position, rotationZ = 0) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), neonMaterial);
      rail.position.set(...position);
      rail.rotation.z = rotationZ;
      rail.castShadow = true;
      group.add(rail);
    };
    const railHeight = BASE_SECOND_FLOOR_Y + 0.62;
    addRail(18.4, 0.12, 0.12, [0, railHeight, -8.76]);
    addRail(18.4, 0.12, 0.12, [0, railHeight, 8.76]);
    addRail(0.12, 0.12, 17.5, [-9.46, railHeight, 0]);
    addRail(0.12, 0.12, 17.5, [9.46, railHeight, 0]);
    for (const railX of [-9.39, 9.39]) {
      for (let railZ = -8.76; railZ <= 8.76; railZ += 3.29) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.0, 0.12), neonMaterial);
        post.position.set(railX, BASE_SECOND_FLOOR_Y + 0.5, railZ);
        group.add(post);
      }
    }
    for (const railZ of [-8.76, 8.76]) {
      for (let railX = -9.18; railX <= 9.18; railX += 3.36) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.0, 0.12), neonMaterial);
        post.position.set(railX, BASE_SECOND_FLOOR_Y + 0.5, railZ);
        group.add(post);
      }
    }

    const stairMaterial = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55 });
    const stairStartX = -8.4;
    const stairStepDepth = 1.12;
    const stairAngle = Math.atan2(BASE_SECOND_FLOOR_Y, 6.72);
    for (let stepIndex = 0; stepIndex < 6; stepIndex++) {
      const height = (stepIndex + 1) * 0.6;
      const step = new THREE.Mesh(
        new THREE.BoxGeometry(stairStepDepth, height, 1.89),
        stairMaterial
      );
      step.position.set(stairStartX + stepIndex * stairStepDepth + stairStepDepth / 2, height / 2, -7.21);
      step.castShadow = true;
      step.receiveShadow = true;
      group.add(step);
    }

    const ramp = new THREE.Mesh(
      new THREE.BoxGeometry(7.21, 0.16, 1.148),
      new THREE.MeshStandardMaterial({ color: 0x0e7490, emissive: 0x0891b2, emissiveIntensity: 0.22, roughness: 0.4 })
    );
    ramp.position.set(-5.04, BASE_SECOND_FLOOR_Y / 2, -5.32);
    ramp.rotation.z = stairAngle;
    ramp.receiveShadow = true;
    group.add(ramp);

    for (const railZ of [-8.288, -6.132, -5.992, -4.648]) {
      addRail(7.21, 0.12, 0.12, [-5.04, 1.9, railZ], stairAngle);
    }
  }

  const pad = new THREE.Mesh(
    new THREE.BoxGeometry(19.2, 0.35, 17.8),
    new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.6 })
  );
  pad.position.y = 0.17;
  pad.receiveShadow = true;
  group.add(pad);

  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(19.9, 0.25, 18.5),
    new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.45 })
  );
  frame.position.y = 0.08;
  group.add(frame);

  const hexStr = '#' + color.toString(16).padStart(6, '0');
  const sign = createBillboard(label, isMine ? 'Tus Brainrots' : 'Disponible · 12 pedestales', hexStr);
  sign.position.set(0, isMine ? 7.2 : 4.0, -7.0);
  group.add(sign);

  if (isMine) myBaseSignSprite = sign;

  const slotOffsets = [
    [-6.1, -3.2], [0, -3.2], [6.1, -3.2],
    [-6.1, 3.2],  [0, 3.2],  [6.1, 3.2]
  ];
  const addPedestal = (sx, sz, floorY, unlockRebirth) => {
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(1.75, 2.1, 1.1, 20),
      new THREE.MeshStandardMaterial({ color: 0x0f172a })
    );
    pedestal.position.set(sx, floorY + 1.1, sz);
    pedestal.castShadow = true;
    group.add(pedestal);

    if (!isMine) return;
    const localVec = new THREE.Vector3(sx, floorY + 3.07, sz);
    localVec.applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY).multiplyScalar(BASE_SCALE);
    myBaseSlots.push({
      worldPos: new THREE.Vector3(x + localVec.x, localVec.y, z + localVec.z),
      unlockRebirth,
      occupiedBy: null,
      mesh: null,
      tag: null,
      lockTag: null
    });
  };

  for (const [sx, sz] of slotOffsets) addPedestal(sx, sz, 0, 0);
  for (const [index, [sx, sz]] of slotOffsets.entries()) {
    addPedestal(sx, sz, BASE_SECOND_FLOOR_Y, index + 1);
  }

  return group;
}

function getGroundSurface(x, z, previousGroundY) {
  if (!myBaseWalkable) return { height: 0, type: 'ground' };
  const dx = x - myBaseWalkable.x;
  const dz = z - myBaseWalkable.z;
  const localX = (dx * myBaseWalkable.cos - dz * myBaseWalkable.sin) / BASE_SCALE;
  const localZ = (dx * myBaseWalkable.sin + dz * myBaseWalkable.cos) / BASE_SCALE;

  if (localX >= -8.4 && localX <= -1.68 && localZ >= -8.19 && localZ <= -6.23) {
    const stepIndex = Math.min(5, Math.floor((localX + 8.4) / 1.12));
    return { height: (stepIndex + 1) * 0.6 * BASE_SCALE, type: 'stairs' };
  }
  if (localX >= -8.4 && localX <= -1.68 && localZ >= -5.91 && localZ <= -4.73) {
    const height = THREE.MathUtils.clamp((localX + 8.4) / 6.72, 0, 1) * BASE_SECOND_FLOOR_Y * BASE_SCALE;
    return { height, type: 'ramp' };
  }
  if (previousGroundY >= BASE_SECOND_FLOOR_Y * BASE_SCALE - 0.4 && Math.abs(localX) <= 9.39 && Math.abs(localZ) <= 8.69) {
    return { height: BASE_SECOND_FLOOR_Y * BASE_SCALE, type: 'platform' };
  }
  return { height: 0, type: 'ground' };
}

// ============================================================
// JUGADOR + AVATAR BOXITY
// ============================================================
const player = new THREE.Group();
const bodyMesh = new THREE.Mesh(
  new THREE.CapsuleGeometry(0.6, 1.2, 8, 16),
  new THREE.MeshStandardMaterial({ color: 0x22c55e })
);
bodyMesh.position.y = 1.2;
bodyMesh.castShadow = true;
player.add(bodyMesh);

const leftArm = new THREE.Group();
leftArm.position.set(-0.75, 1.7, 0.1);
const leftArmMesh = new THREE.Mesh(
  new THREE.CapsuleGeometry(0.16, 0.7, 6, 12),
  new THREE.MeshStandardMaterial({ color: 0x38bdf8 })
);
leftArmMesh.position.set(0, -0.35, 0.15);
leftArm.add(leftArmMesh);
player.add(leftArm);

const legs = [-0.3, 0.3].map(x => {
  const leg = new THREE.Group();
  leg.position.set(x, 0.65, 0);
  const mesh = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.2, 0.65, 6, 10),
    new THREE.MeshStandardMaterial({ color: 0x1e293b })
  );
  mesh.position.y = -0.3;
  leg.add(mesh);
  player.add(leg);
  return leg;
});

const dumbbell = new THREE.Group();
const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.1), new THREE.MeshStandardMaterial({ color: 0x94a3b8 }));
bar.rotation.z = Math.PI / 2;
const weightL = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.2, 16), new THREE.MeshStandardMaterial({ color: 0xf59e0b }));
weightL.rotation.z = Math.PI / 2;
weightL.position.x = -0.45;
const weightR = weightL.clone();
weightR.position.x = 0.45;
dumbbell.add(bar, weightL, weightR);
dumbbell.position.set(0.95, 1.3, 0);
dumbbell.visible = false;
player.add(dumbbell);

function updateWeightAppearance() {
  const weight = WEIGHT_TIERS[state.weightTier - 1];
  dumbbell.scale.setScalar(weight.scale);
  for (const plate of [weightL, weightR]) {
    plate.material.color.setHex(weight.color);
    plate.material.emissive.setHex(weight.color);
    plate.material.emissiveIntensity = 0.18;
  }
  for (const pad of gymPads) {
    pad.dumbbell.scale.setScalar(weight.scale);
    for (const child of pad.dumbbell.children) {
      if (!child.userData.weightPlate) continue;
      child.material.color.setHex(weight.color);
      child.material.emissive.setHex(weight.color);
      child.material.emissiveIntensity = 0.18;
    }
  }
}

function createStrengthPopup(gain) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 96;
  const context = canvas.getContext('2d');
  context.font = 'bold 58px sans-serif';
  context.textAlign = 'center';
  context.lineWidth = 8;
  context.strokeStyle = '#064e3b';
  context.fillStyle = '#4ade80';
  context.strokeText(`+${gain} 💪`, 128, 68);
  context.fillText(`+${gain} 💪`, 128, 68);
  const texture = new THREE.CanvasTexture(canvas);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthWrite: false
  }));
  sprite.scale.set(2.4, 0.9, 1);
  sprite.position.set(player.position.x, player.position.y + 3.2, player.position.z);
  scene.add(sprite);
  floatingTexts.push({ sprite, life: 0.9, maxLife: 0.9 });
}

// --- Brazo de lanzamiento con orbe brillante ---
const throwArm = new THREE.Group();
throwArm.position.set(0.75, 1.7, 0.1);
const armMesh = new THREE.Mesh(
  new THREE.CapsuleGeometry(0.16, 0.7, 6, 12),
  new THREE.MeshStandardMaterial({ color: 0x38bdf8 })
);
armMesh.position.set(0, -0.35, 0.15);
armMesh.castShadow = true;
const heldOrb = new THREE.Mesh(
  new THREE.SphereGeometry(0.28, 16, 16),
  new THREE.MeshStandardMaterial({ color: 0x00f0ff, emissive: 0x0088ff, emissiveIntensity: 1.3 })
);
heldOrb.position.set(0, -0.75, 0.28);
heldOrb.visible = false;
throwArm.add(armMesh, heldOrb);
throwArm.rotation.x = 0;
player.add(throwArm);
let swingTime = 0;

let auraMesh = null;
let supremeAuraMesh = null;

player.position.set(...getBaseSpawnPosition());
player.rotation.y = 0;
let identityTag = createBillboard('Invitado', 'Boxity', '#38bdf8');
identityTag.position.set(0, 2.7, 0);
identityTag.scale.set(3.2, 1, 1);
player.add(identityTag);
scene.add(player);

const crownShape = new THREE.Shape();
crownShape.moveTo(-0.48, 0);
crownShape.lineTo(-0.55, 0.48);
crownShape.lineTo(-0.24, 0.25);
crownShape.lineTo(0, 0.62);
crownShape.lineTo(0.24, 0.25);
crownShape.lineTo(0.55, 0.48);
crownShape.lineTo(0.48, 0);
crownShape.closePath();
const crownMaterial = new THREE.MeshStandardMaterial({
  color: 0xffd700,
  emissive: 0xffaa00,
  emissiveIntensity: 0.65,
  metalness: 0.9,
  roughness: 0.18
});
vipCrownMesh = new THREE.Group();
const crownFront = new THREE.Mesh(new THREE.ExtrudeGeometry(crownShape, { depth: 0.12, bevelEnabled: true, bevelSize: 0.035, bevelThickness: 0.04, bevelSegments: 2 }), crownMaterial);
crownFront.position.set(-0.02, 0.04, -0.06);
vipCrownMesh.add(crownFront);
const crownBand = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.14, 0.22), crownMaterial);
crownBand.position.set(0, 0.05, 0.02);
vipCrownMesh.add(crownBand);
vipCrownMesh.position.set(0, 2.28, 0.14);
vipCrownMesh.visible = false;
player.add(vipCrownMesh);

let equippedPetMesh = null;
let avatarRoot = null;
let avatarKitHandle = null;
let avatarLoadVersion = 0;
let activeEmote = null;
const gltfLoader = new GLTFLoader();
const objLoader = new OBJLoader();
const textureLoader = new THREE.TextureLoader();
const boxitySdk = getBoxitySDK();

function isEquipped(id) {
  return id !== undefined && id !== null && id !== '' && id !== '-1' && id !== 'undefined';
}

function loadAccessory(urls, bone, localMatrix) {
  if (!urls?.mesh || !bone) return Promise.resolve();

  return Promise.all([
    objLoader.loadAsync(urls.mesh),
    urls.texture ? textureLoader.loadAsync(urls.texture) : Promise.resolve(null)
  ]).then(([object, texture]) => {
    object.traverse(child => {
      if (!child.isMesh) return;
      child.material = new THREE.MeshStandardMaterial({
        map: texture,
        roughness: 0.65,
        metalness: 0.05
      });
      child.castShadow = true;
    });
    object.matrixAutoUpdate = false;
    object.matrix.copy(localMatrix);
    bone.add(object);
  });
}

async function applyAvatarAccessories(root, equipped, customCharacter = null) {
  if (!boxitySdk) return;
  const avatar = boxitySdk.avatar;
  const accessories = [];
  const matrixFor = (boneName, origin = [0, 0, 0], mirrored = false) => {
    const bone = root.getObjectByName(boneName);
    if (!bone) return null;
    let matrix = new THREE.Matrix4();

    if (customCharacter) {
      const characterMatrix = avatar.characterAccessoryMatrix(customCharacter, boneName);
      if (characterMatrix) matrix.fromArray(characterMatrix);
    } else {
      root.updateMatrixWorld(true);
      const relativeRest = root.matrixWorld.clone().invert().multiply(bone.matrixWorld);
      matrix = relativeRest.invert();
    }

    if (mirrored) matrix.multiply(new THREE.Matrix4().makeScale(-1, 1, 1));
    matrix.multiply(new THREE.Matrix4().makeTranslation(...origin));
    return { bone, matrix };
  };

  for (const field of ['hatId', 'hairId', 'maskId', 'backId']) {
    if (!isEquipped(equipped[field])) continue;
    const urls = avatar.getAccessoryUrls(field, equipped[field]);
    const isBack = field === 'backId';
    const anchor = matrixFor(isBack ? 'Spine2' : 'Neck1', isBack ? [0, 4.2, 0] : [0, 0.8, 0]);
    if (anchor) accessories.push(loadAccessory(urls, anchor.bone, anchor.matrix));
  }

  for (const slot of avatar.getAccessorySlots()) {
    if (!isEquipped(equipped[slot.field])) continue;
    const urls = avatar.getAccessoryUrls(slot.field, equipped[slot.field]);
    if (!urls) continue;

    const anchor = matrixFor(slot.bone, slot.origin);
    if (anchor) accessories.push(loadAccessory(urls, anchor.bone, anchor.matrix));

    if (slot.mirrorBone) {
      const mirrorAnchor = matrixFor(slot.mirrorBone, slot.origin, true);
      if (mirrorAnchor) accessories.push(loadAccessory(urls, mirrorAnchor.bone, mirrorAnchor.matrix));
    }
  }

  await Promise.all(accessories);
}

async function applyManualAvatar(root, equipped, customCharacter = null) {
  if (!boxitySdk) return;
  const avatar = boxitySdk.avatar;
  const skinUrl = avatar.getSkinTextureUrlFor(equipped) ?? avatar.getSkinTextureUrl();
  if (!customCharacter && skinUrl) {
    try {
      const skinTexture = await textureLoader.loadAsync(skinUrl);
      root.traverse(child => {
        if (!child.isMesh) return;
        const materials = Array.isArray(child.material) ? child.material : [child.material];
        child.material = materials.map(material => {
          const updated = material.clone();
          updated.map = skinTexture;
          updated.needsUpdate = true;
          return updated;
        });
        if (!Array.isArray(child.material)) child.material = child.material[0];
      });
    } catch (error) {
      console.warn('[Boxity] Could not load the equipped skin texture:', error);
    }
  }
  await applyAvatarAccessories(root, equipped, customCharacter);
}

async function syncBoxityAvatar() {
  if (!boxitySdk) return;
  const environment = getBoxityEnvironment();
  if (!environment?.staticUrl) return;

  const loadVersion = ++avatarLoadVersion;
  const equipped = boxitySdk.avatar.getEquipped();
  let customCharacter = null;
  try {
    customCharacter = await boxitySdk.avatar.getCharacterFor(equipped) ??
      await boxitySdk.avatar.getCharacter();
  } catch (error) {
    console.warn('[Boxity] Could not load the equipped custom character:', error);
  }
  if (loadVersion !== avatarLoadVersion) return;

  const modelUrl = customCharacter?.glbUrl ?? `${environment.staticUrl}/avatars/player.glb`;
  let nextRoot;
  try {
    const gltf = await gltfLoader.loadAsync(modelUrl);
    nextRoot = gltf.scene;
  } catch (error) {
    if (customCharacter) {
      console.warn('[Boxity] Custom character could not be loaded; using the standard avatar:', error);
      customCharacter = null;
      try {
        const gltf = await gltfLoader.loadAsync(`${environment.staticUrl}/avatars/player.glb`);
        nextRoot = gltf.scene;
      } catch (fallbackError) {
        console.warn('[Boxity] Standard avatar model could not be loaded:', fallbackError);
        return;
      }
    } else {
      console.warn('[Boxity] Standard avatar model could not be loaded:', error);
      return;
    }
  }
  if (loadVersion !== avatarLoadVersion) return;

  if (avatarKitHandle) {
    avatarKitHandle.dispose();
    avatarKitHandle = null;
  }
  if (avatarRoot) {
    player.remove(avatarRoot);
    avatarRoot.traverse(child => {
      child.geometry?.dispose();
      if (Array.isArray(child.material)) child.material.forEach(material => material.dispose());
      else child.material?.dispose();
    });
  }

  avatarRoot = nextRoot;
  avatarRoot.scale.setScalar(0.3);
  avatarRoot.position.set(0, 0, 0);
  player.add(avatarRoot);
  bodyMesh.visible = false;
  leftArm.visible = false;
  legs.forEach(leg => { leg.visible = false; });

  const outfitKey = boxitySdk.avatar.getOutfitKey();
  if (customCharacter) {
    await applyManualAvatar(avatarRoot, equipped, customCharacter);
  } else if (boxitySdk.character?.canDress(outfitKey)) {
    try {
      avatarKitHandle = await boxitySdk.character.dress({
        THREE,
        GLTFLoader,
        root: avatarRoot,
        outfitKey
      });
    } catch (error) {
      console.warn('[Boxity] The platform avatar kit could not dress the character:', error);
    }
    if (!avatarKitHandle) await applyManualAvatar(avatarRoot, equipped);
  } else {
    await applyManualAvatar(avatarRoot, equipped);
  }
}

function updateIdentity(identity) {
  player.remove(identityTag);
  identityTag.material.map.dispose();
  identityTag.material.dispose();
  identityTag = createBillboard(identity.displayName || identity.username, 'Boxity', '#38bdf8');
  identityTag.position.set(0, 2.7, 0);
  identityTag.scale.set(3.2, 1, 1);
  devNetName = identity.displayName || identity.username || devNetName;
  player.add(identityTag);
}

// ===== MULTIJUGADOR DEV (relevo WebSocket /ws-dev para pruebas entre dispositivos) =====
var remotePlayers = new Map();
var devSocket = null;
var devReconnectTimer = null;
var devSendTimer = 0;
const myNetId = `p-${Math.random().toString(36).slice(2, 9)}`;
var devNetName = `Jugador-${myNetId.slice(-4)}`;
const DEV_ROOM_CAP = 8;
const DEV_RELAY_URL = (typeof location !== 'undefined' && location.host)
  ? `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws-dev`
  : null;
const DEV_PLAYER_COLORS = [0x38bdf8, 0xf472b6, 0xfacc15, 0x4ade80, 0xfb923c, 0xa78bfa, 0x2dd4bf, 0xf87171];

function devColorForId(id) {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  return DEV_PLAYER_COLORS[hash % DEV_PLAYER_COLORS.length];
}

function devCssColor(hex) { return `#${hex.toString(16).padStart(6, '0')}`; }

function spawnRemotePlayer(packet) {
  removeRemotePlayer(packet.id);
  const group = new THREE.Group();
  const color = devColorForId(packet.id);

  const remoteBody = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.6, 1.2, 6, 12),
    new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.1 })
  );
  remoteBody.position.y = 1.2;
  remoteBody.castShadow = true;
  group.add(remoteBody);

  const remoteArmGeo = new THREE.CapsuleGeometry(0.18, 0.7, 4, 8);
  const remoteArmMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.6 });
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.75, 1.7, 0.1);
  const leftArmMesh = new THREE.Mesh(remoteArmGeo, remoteArmMat);
  leftArmMesh.position.y = -0.45;
  leftArm.add(leftArmMesh);
  group.add(leftArm);
  const rightArm = new THREE.Group();
  rightArm.position.set(0.75, 1.7, 0.1);
  const rightArmMesh = new THREE.Mesh(remoteArmGeo, remoteArmMat);
  rightArmMesh.position.y = -0.45;
  rightArm.add(rightArmMesh);
  group.add(rightArm);

  const remoteLegGeo = new THREE.CapsuleGeometry(0.22, 0.75, 4, 8);
  const remoteLegMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });
  const legs = [];
  for (const side of [-1, 1]) {
    const leg = new THREE.Mesh(remoteLegGeo, remoteLegMat);
    leg.position.set(side * 0.3, 0.65, 0);
    leg.castShadow = true;
    legs.push(leg);
    group.add(leg);
  }

  const remoteName = String(packet.name || 'Jugador').slice(0, 18);
  const nametag = createBillboard(remoteName, 'Jugador', devCssColor(color));
  nametag.position.set(0, 2.65, 0);
  nametag.scale.set(3.2, 1, 1);
  nametag.renderOrder = 10;
  nametag.material.depthTest = false;
  nametag.material.transparent = true;
  group.add(nametag);

  group.position.set(packet.x ?? 0, packet.y ?? 0, packet.z ?? 0);
  group.rotation.y = packet.rotY ?? 0;
  scene.add(group);

  remotePlayers.set(packet.id, {
    group,
    name: remoteName,
    coins: packet.coins ?? 0,
    force: packet.force ?? 0,
    equippedOrb: packet.equippedOrb ?? null,
    target: { x: group.position.x, y: group.position.y, z: group.position.z, rotY: group.rotation.y },
    speed: 0,
    leftArm,
    rightArm,
    legs
  });
}

function removeRemotePlayer(id) {
  const entry = remotePlayers.get(id);
  if (!entry) return;
  scene.remove(entry.group);
  entry.group.traverse(child => {
    if (child.geometry) child.geometry.dispose();
    if (child.material) {
      child.material.map?.dispose();
      child.material.dispose();
    }
  });
  remotePlayers.delete(id);
}

function handleDevPacket(packet) {
  if (!packet || typeof packet !== 'object' || !packet.type) return;
  if (packet.id === myNetId) return;
  if (packet.type === 'join') {
    spawnRemotePlayer(packet);
  } else if (packet.type === 'state') {
    const entry = remotePlayers.get(packet.id);
    if (!entry) { spawnRemotePlayer(packet); return; }
    entry.name = String(packet.name || entry.name).slice(0, 18);
    entry.coins = packet.coins ?? entry.coins;
    entry.force = packet.force ?? entry.force;
    entry.equippedOrb = packet.equippedOrb ?? entry.equippedOrb;
    entry.target.x = packet.x ?? entry.target.x;
    entry.target.y = packet.y ?? entry.target.y;
    entry.target.z = packet.z ?? entry.target.z;
    entry.target.rotY = packet.rotY ?? entry.target.rotY;
  } else if (packet.type === 'leave') {
    removeRemotePlayer(packet.id);
  }
}

function connectDevRelay() {
  if (devSocket || typeof WebSocket === 'undefined' || !DEV_RELAY_URL) return;
  try {
    devSocket = new WebSocket(DEV_RELAY_URL);
  } catch {
    devSocket = null;
    scheduleDevReconnect();
    return;
  }
  devSocket.onopen = () => {
    sendDevPacket({ type: 'join', id: myNetId, name: devNetName });
    devSendTimer = 1;
  };
  devSocket.onmessage = event => {
    try {
      handleDevPacket(JSON.parse(typeof event.data === 'string' ? event.data : ''));
    } catch {}
  };
  devSocket.onclose = () => {
    devSocket = null;
    for (const id of [...remotePlayers.keys()]) removeRemotePlayer(id);
    scheduleDevReconnect();
  };
  devSocket.onerror = () => {
    try { devSocket?.close(); } catch {}
  };
}

function scheduleDevReconnect() {
  if (devReconnectTimer || devSocket) return;
  devReconnectTimer = setTimeout(() => {
    devReconnectTimer = null;
    connectDevRelay();
  }, 3000);
}

function sendDevPacket(packet) {
  if (!devSocket || devSocket.readyState !== WebSocket.OPEN) return;
  try { devSocket.send(JSON.stringify(packet)); } catch {}
}

function sendDevState(dt) {
  devSendTimer -= dt;
  if (devSendTimer > 0) return;
  devSendTimer = 0.1;
  if (!devSocket || devSocket.readyState !== WebSocket.OPEN) return;
  sendDevPacket({
    type: 'state',
    id: myNetId,
    name: devNetName,
    x: +player.position.x.toFixed(2),
    y: +player.position.y.toFixed(2),
    z: +player.position.z.toFixed(2),
    rotY: +player.rotation.y.toFixed(3),
    coins: Math.floor(state.coins),
    force: Math.floor(state.strength),
    equippedOrb: getOrbTier()?.name ?? null
  });
}

function updateRemotePlayers(dt) {
  const now = performance.now();
  for (const entry of remotePlayers.values()) {
    const t = entry.target;
    const prevX = entry.group.position.x;
    const prevZ = entry.group.position.z;
    const lerpK = Math.min(1, dt * 12);
    entry.group.position.x += (t.x - entry.group.position.x) * lerpK;
    entry.group.position.y += (t.y - entry.group.position.y) * lerpK;
    entry.group.position.z += (t.z - entry.group.position.z) * lerpK;
    let diff = t.rotY - entry.group.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    entry.group.rotation.y += diff * Math.min(1, dt * 14);

    const moved = Math.hypot(entry.group.position.x - prevX, entry.group.position.z - prevZ);
    entry.speed = entry.speed * 0.8 + (moved / Math.max(dt, 0.001)) * 0.2;
    if (entry.speed > 0.6) {
      const swing = Math.sin(now * 0.05);
      entry.leftArm.rotation.y = swing * 0.15;
      entry.rightArm.rotation.y = -swing * 0.15;
      for (const leg of entry.legs) leg.rotation.y = swing * 0.15;
    } else {
      entry.leftArm.rotation.y *= 0.8;
      entry.rightArm.rotation.y *= 0.8;
      for (const leg of entry.legs) leg.rotation.y *= 0.8;
    }
  }
}

function devRelayLeave() {
  sendDevPacket({ type: 'leave', id: myNetId });
}

const DEV_RELAY_ACTIVE = Boolean(import.meta.env?.DEV)
  && !boxitySdk?.room
  && typeof WebSocket !== 'undefined'
  && Boolean(DEV_RELAY_URL);
if (DEV_RELAY_ACTIVE) {
  console.info('[Relé Dev] Multijugador local activo en /ws-dev');
  connectDevRelay();
  window.addEventListener('beforeunload', devRelayLeave);
  window.addEventListener('pagehide', devRelayLeave);
}

function handleReservedAreas(areas) {
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;
  const reserved = areas ?? [];
  const topEdge = reserved
    .filter(area => area.top < viewportHeight * 0.4 && area.left < viewportWidth * 0.8)
    .reduce((bottom, area) => Math.max(bottom, area.top + area.height), 0);
  document.documentElement.style.setProperty('--boxity-safe-top', `${topEdge}px`);

  const fixedPositions = [
    [document.querySelector('.top-bar'), { position: 'fixed', top: 'calc(max(var(--boxity-safe-top, 0px), 0px) + 12px)', right: '12px', bottom: 'auto' }],
    [document.querySelector('.bottom-controls'), { position: 'fixed', left: '12px', top: 'calc(max(var(--boxity-safe-top, 0px), 0px) + 12px)', bottom: 'auto', transform: 'none' }],
    [document.querySelector('#btn-dev-toggle'), { position: 'fixed', top: 'calc(max(var(--boxity-safe-top, 0px), 55px) + 150px)', right: '12px', bottom: 'auto' }]
  ];
  for (const [element, styles] of fixedPositions) {
    if (!element) continue;
    for (const [property, value] of Object.entries(styles)) {
      element.style.setProperty(property, value, 'important');
    }
  }
}

function beginEmote(clip) {
  const tracks = clip?.tracks;
  if (!tracks || !avatarRoot) return;
  const bases = new Map();
  for (const boneName of Object.keys(tracks)) {
    const bone = avatarRoot.getObjectByName(boneName);
    if (bone) bases.set(boneName, bone.quaternion.clone());
  }
  if (bases.size) activeEmote = { clip, elapsed: 0, bases };
}

function updateEmote(delta, isMoving) {
  if (!activeEmote) return;
  if (isMoving) {
    for (const [boneName, base] of activeEmote.bases) {
      const bone = avatarRoot.getObjectByName(boneName);
      if (bone) bone.quaternion.copy(base);
    }
    activeEmote = null;
    return;
  }

  const { clip, bases } = activeEmote;
  const duration = Number(clip.len);
  if (!Number.isFinite(duration) || duration <= 0) {
    activeEmote = null;
    return;
  }
  activeEmote.elapsed += delta;
  if (!clip.loop && activeEmote.elapsed >= duration) {
    for (const [boneName, base] of bases) {
      const bone = avatarRoot.getObjectByName(boneName);
      if (bone) bone.quaternion.copy(base);
    }
    activeEmote = null;
    return;
  }

  const time = clip.loop ? activeEmote.elapsed % duration : Math.min(activeEmote.elapsed, duration);
  const blend = Math.min(1, activeEmote.elapsed / 0.1);
  for (const [boneName, keyframes] of Object.entries(clip.tracks)) {
    const bone = avatarRoot.getObjectByName(boneName);
    const base = bases.get(boneName);
    if (!bone || !base || !keyframes.length) continue;

    let before = keyframes[0];
    let after = keyframes[keyframes.length - 1];
    for (let index = 1; index < keyframes.length; index++) {
      if (keyframes[index][0] >= time) {
        before = keyframes[index - 1];
        after = keyframes[index];
        break;
      }
    }
    const span = after[0] - before[0];
    const amount = span > 0 ? THREE.MathUtils.clamp((time - before[0]) / span, 0, 1) : 0;
    const eased = amount * amount * (3 - 2 * amount);
    const degrees = [1, 2, 3].map(axis => THREE.MathUtils.lerp(before[axis], after[axis], eased));
    const rotation = new THREE.Quaternion().setFromEuler(new THREE.Euler(
      THREE.MathUtils.degToRad(degrees[0]),
      THREE.MathUtils.degToRad(degrees[1]),
      THREE.MathUtils.degToRad(degrees[2]),
      'XYZ'
    ));
    bone.quaternion.copy(base).multiply(new THREE.Quaternion().slerp(rotation, blend));
  }
}

// ============================================================
// INPUT
// ============================================================
const keys = Object.create(null);

const activeOrbs = [];
const spawnedBrainrots = [];
const activeParticles = [];
const floatingTexts = [];
const particleSphereGeometry = new THREE.SphereGeometry(1, 8, 8);
const particleBoxGeometry = new THREE.BoxGeometry(1, 1, 1);
let isRollBusy = false;
let charging = false;
let chargePower = 0;
let chargeDir = 1;
let shakeTime = 0;
let simulationPaused = false;
let musicVolume = getBoxitySettings().musicVolume;
let cameraSensitivity = getBoxitySettings().cameraSensitivity;
let autoTimer = 0;
let hudRefreshTimer = 0;
let autosaveTimer = 0;
let playerVelY = 0;
let groundY = 0;
let criticalSpinTimer = 0;
let criticalSpinStartY = 0;

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
const effectsGain = audioCtx.createGain();
const musicGain = audioCtx.createGain();
const masterGain = audioCtx.createGain();
effectsGain.connect(masterGain);
musicGain.connect(masterGain);
masterGain.connect(audioCtx.destination);
function playTone(freq, type = 'sine', duration = 0.2) {
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
  osc.connect(gain);
  gain.connect(effectsGain);
  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

// ============================================================
// HELPERS VISUALES
// ============================================================
function formatCompact(value) {
  const n = Math.floor(Number(value) || 0);
  const abs = Math.abs(n);
  if (abs >= 1e12) return `${+(n / 1e12).toFixed(2)}T`;
  if (abs >= 1e9) return `${+(n / 1e9).toFixed(2)}B`;
  if (abs >= 1e6) return `${+(n / 1e6).toFixed(2)}M`;
  if (abs >= 1e3) return `${+(n / 1e3).toFixed(2)}K`;
  return String(n);
}

function fitBillboardFont(ctx, text, maxSize, maxWidth, family = 'sans-serif') {
  let size = maxSize;
  ctx.font = `bold ${size}px ${family}`;
  while (size > 14 && ctx.measureText(text).width > maxWidth) {
    size -= 2;
    ctx.font = `bold ${size}px ${family}`;
  }
  return size;
}

function createBillboard(text, subtext, color) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'rgba(10, 15, 30, 0.88)';
  ctx.roundRect(10, 10, 492, 140, 24);
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = color;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  fitBillboardFont(ctx, text, 34, 472);
  ctx.textAlign = 'center';
  ctx.fillText(text, 256, 68);

  ctx.fillStyle = color;
  fitBillboardFont(ctx, subtext, 26, 472, 'monospace');
  ctx.fillText(subtext, 256, 120);

  const tex = new THREE.CanvasTexture(canvas);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex }));
  sprite.scale.set(5.0, 1.6, 1);
  return sprite;
}

function createBrainrotMesh(brainrot, golden = false, mutation = null) {
  return buildBrainrotModel(brainrot, golden, mutation);
   /* case 'octa': geo = new THREE.OctahedronGeometry(0.84); break;
    case 'torus': geo = new THREE.TorusGeometry(0.58, 0.24, 14, 28); break;
    case 'dodeca': geo = new THREE.DodecahedronGeometry(0.82); break;
    case 'torusKnot': geo = new THREE.TorusKnotGeometry(0.55, 0.18, 64, 12); break;
    default: geo = new THREE.BoxGeometry(1.05, 1.05, 1.05);
  }

  const tierMaterial = {
    'Común':    { emissiveIntensity: 0.3,  metalness: 0.35, roughness: 0.35 },
    'No Común': { emissiveIntensity: 0.4,  metalness: 0.45, roughness: 0.3 },
    'Raro':     { emissiveIntensity: 0.6,  metalness: 0.6,  roughness: 0.22 },
    'Épico':    { emissiveIntensity: 0.85, metalness: 0.75, roughness: 0.15 },
    'Mítico':   { emissiveIntensity: 1.05, metalness: 0.85, roughness: 0.12 },
    'Secreto':  { emissiveIntensity: 1.25, metalness: 0.9,  roughness: 0.08 }
  }[brainrot.tier] ?? { emissiveIntensity: 0.3, metalness: 0.35, roughness: 0.35 };

  const mat = golden
    ? new THREE.MeshStandardMaterial({ color: 0xffd700, emissive: 0xffaa00, emissiveIntensity: 0.9, metalness: 0.9, roughness: 0.12 })
    : new THREE.MeshStandardMaterial({
        color: brainrot.color,
        emissive: brainrot.color,
        emissiveIntensity: tierMaterial.emissiveIntensity,
        roughness: tierMaterial.roughness,
        metalness: tierMaterial.metalness
      });

  const body = new THREE.Mesh(geo, mat);
  body.castShadow = true;
  group.add(body);

  if (mutation) {
    const mutationColor = mutation === 'cosmic' ? 0xa855f7 : 0xf97316;
    body.material.emissive.setHex(mutationColor);
    body.material.emissiveIntensity = 1.15;
    const mutationRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.94, 0.045, 8, 28),
      new THREE.MeshBasicMaterial({ color: mutationColor })
    );
    mutationRing.rotation.x = Math.PI / 2;
    mutationRing.position.y = -0.3;
    group.add(mutationRing);
  }

  // Base/patitas estilizadas para que no parezca flotar raro
  const footMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
  const acc = brainrot.accessory || 'eyes';

  // Ojos expresivos estilo Roblox (salvo si usa gafas o visor)
  if (!acc.includes('shades') && !acc.includes('visor')) {
    const eyeWhite = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const pupilMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    const isFrog = acc === 'frog_eyes';
    const eyeY = isFrog ? 0.65 : 0.18;
    const eyeScale = isFrog ? 1.45 : 1.0;

    [-0.24, 0.24].forEach(x => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.15 * eyeScale, 12, 12), eyeWhite);
      eye.position.set(x, eyeY, 0.62);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.08 * eyeScale, 10, 10), pupilMat);
      pupil.position.set(x, eyeY, 0.73);
      group.add(eye, pupil);
    });
  }

  // Gafas de sol negras ("Sigma / Mewing / Tostada / Banana")
  if (acc.includes('shades')) {
    const shadeMat = new THREE.MeshStandardMaterial({ color: 0x090d16, metalness: 0.8, roughness: 0.1 });
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.08, 0.1), shadeMat);
    bridge.position.set(0, 0.2, 0.68);
    const lensL = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.22, 0.12), shadeMat);
    lensL.position.set(-0.22, 0.18, 0.7);
    const lensR = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.22, 0.12), shadeMat);
    lensR.position.set(0.22, 0.18, 0.7);
    group.add(bridge, lensL, lensR);
  }

  // Visor neón ("Ajolote Hacker")
  if (acc.includes('visor')) {
    const visorMat = new THREE.MeshStandardMaterial({ color: 0x00f0ff, emissive: 0x00f0ff, emissiveIntensity: 0.9 });
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.24, 0.16), visorMat);
    visor.position.set(0, 0.18, 0.68);
    group.add(visor);
  }

  // Orejas (Gato, Rata, Capibara, Doge)
  if (acc.includes('cat_ears') || acc.includes('ears')) {
    const earMat = new THREE.MeshStandardMaterial({ color: golden ? 0xfacc15 : brainrot.color, roughness: 0.3 });
    const isRound = acc === 'ears_orange';
    const earGeo = isRound ? new THREE.SphereGeometry(0.2, 10, 10) : new THREE.ConeGeometry(0.2, 0.42, 6);
    [-0.38, 0.38].forEach((x, idx) => {
      const ear = new THREE.Mesh(earGeo, earMat);
      ear.position.set(x, 0.78, 0.05);
      if (!isRound) ear.rotation.z = idx === 0 ? 0.28 : -0.28;
      group.add(ear);
    });
  }

  if (acc.includes('tail')) {
    const tailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.25, -0.55),
      new THREE.Vector3(0, -0.35, -0.9),
      new THREE.Vector3(0.18, -0.15, -1.08)
    ]);
    const tail = new THREE.Mesh(
      new THREE.TubeGeometry(tailCurve, 10, 0.08, 6, false),
      new THREE.MeshStandardMaterial({ color: golden ? 0xffd700 : brainrot.color, metalness: golden ? 0.85 : 0.2, roughness: 0.35 })
    );
    group.add(tail);
  }

  if (acc.includes('helmet')) {
    const helmetMat = new THREE.MeshStandardMaterial({ color: golden ? 0xffd700 : 0x475569, metalness: 0.55, roughness: 0.3 });
    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.53, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), helmetMat);
    helmet.position.set(0, 0.38, 0);
    const brim = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.1, 0.28), helmetMat);
    brim.position.set(0, 0.22, 0.28);
    group.add(helmet, brim);
  }

  if (brainrot.id === 'ninja_raccoon') {
    const earMat = new THREE.MeshStandardMaterial({ color: golden ? 0xffd700 : 0x475569, roughness: 0.6 });
    const maskMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.7 });
    [-0.38, 0.38].forEach(x => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.42, 7), earMat);
      ear.position.set(x, 0.72, 0.05);
      group.add(ear);
    });
    const mask = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.25, 0.12), maskMat);
    mask.position.set(0, 0.08, 0.67);
    group.add(mask);
  }

  if (brainrot.id === 'turboturtle') {
    const shellMat = new THREE.MeshStandardMaterial({ color: golden ? 0xffd700 : 0x047857, roughness: 0.45, metalness: 0.15 });
    const shell = new THREE.Mesh(new THREE.SphereGeometry(0.66, 14, 10), shellMat);
    shell.scale.set(1, 0.58, 0.82);
    shell.position.set(0, 0.02, -0.5);
    const shellRidge = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.045, 6, 16), shellMat);
    shellRidge.position.copy(shell.position);
    shellRidge.scale.set(1, 0.58, 0.82);
    shellRidge.rotation.x = Math.PI / 2;
    group.add(shell, shellRidge);
  }

  // Mandarina en la cabeza del Capibara
  if (acc === 'ears_orange') {
    const orange = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.35 })
    );
    orange.position.set(0, 0.88, 0.05);
    const leaf = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.05, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x22c55e })
    );
    leaf.position.set(0.06, 1.08, 0.05);
    group.add(orange, leaf);
  }

  // Pico de pato / pingüino
  if (acc.includes('beak')) {
    const beak = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.14, 0.32),
      new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.3 })
    );
    beak.position.set(0, -0.02, 0.78);
    group.add(beak);
  }

  // Alas (Paloma, Pingüino, Dragón, Capybara Celestial)
  if (acc.includes('wings')) {
    const wingColor = acc.includes('horns') ? 0xf43f5e : 0xffffff;
    const wingMat = new THREE.MeshStandardMaterial({
      color: wingColor,
      emissive: wingColor,
      emissiveIntensity: acc.includes('horns') ? 0.4 : 0.15
    });
    [-0.85, 0.85].forEach((x, idx) => {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.12, 0.42), wingMat);
      wing.position.set(x, 0.15, -0.1);
      wing.rotation.z = idx === 0 ? 0.35 : -0.35;
      group.add(wing);
    });
  }

  // Corona real (Rey Rata Dorada, Slime Cósmico, Capybara Celestial)
  if (acc.includes('crown')) {
    const crownMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 0.5, metalness: 0.8 });
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.3, 0.28, 8), crownMat);
    crown.position.set(0, 0.88, 0);
    group.add(crown);
  }

  // Sombrero de Mago ("Mago del Rizz")
  if (acc === 'wizard_hat') {
    const hatMat = new THREE.MeshStandardMaterial({ color: 0x6d28d9, emissive: 0x4c1d95, emissiveIntensity: 0.4 });
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.06, 16), hatMat);
    brim.position.set(0, 0.72, 0);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.85, 16), hatMat);
    cone.position.set(0, 1.12, 0);
    group.add(brim, cone);
  }

  // Aureola brillante ("Doge, Banana Glitch, Slime, Celestial")
  if (acc.includes('halo')) {
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.42, 0.05, 10, 24),
      new THREE.MeshBasicMaterial({ color: 0xfef08a })
    );
    halo.rotation.x = Math.PI / 2;
    halo.position.set(0, 1.05, 0);
    group.add(halo);
  }

  // Cinta Ninja roja ("Hamster Ninja")
  if (acc === 'headband') {
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.76, 0.76, 0.16, 18),
      new THREE.MeshStandardMaterial({ color: 0xef4444 })
    );
    band.position.set(0, 0.36, 0);
    group.add(band);
  }

  // Antena ("Tostadora Skibidi")
  if (acc === 'antenna') {
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 8), footMat);
    stick.position.set(0, 0.75, 0);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 10), new THREE.MeshBasicMaterial({ color: 0x22d3ee }));
    ball.position.set(0, 1.02, 0);
    group.add(stick, ball);
  }

  // Tenis azules + aleta ("Tiburón con Tenis")
  if (acc === 'fin_sneakers') {
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.55, 6), mat);
    fin.position.set(0, 0.75, -0.15);
    fin.rotation.x = -0.35;
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3 });
    const soleMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    [-0.3, 0.3].forEach(x => {
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.52), shoeMat);
      shoe.position.set(x, -0.72, 0.12);
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.07, 0.54), soleMat);
      sole.position.set(x, -0.82, 0.12);
      group.add(shoe, sole);
    });
    group.add(fin);
  }

  // Cuernos ("Dragón de Neón")
  if (acc.includes('horns')) {
    const hornMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.6 });
    [-0.32, 0.32].forEach((x, idx) => {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.55, 8), hornMat);
      horn.position.set(x, 0.85, 0.1);
      horn.rotation.z = idx === 0 ? 0.35 : -0.35;
      group.add(horn);
    });
  }

  return group;
*/}


// ============================================================
// MODELO DE ITEMS / BASE / INVENTARIO
// ============================================================
const brainrotById = Object.fromEntries(BRAINROTS.map(b => [b.id, b]));
let myBaseSignSprite = null;
const ACHIEVEMENTS = [
  { id: 'first_throw', title: 'Primer lanzamiento', description: 'Lanza tu primer orbe', completed: () => state.totalThrows >= 1 },
  { id: 'collector_10', title: 'Coleccionista', description: 'Descubre 10 Brainrots', completed: () => state.unlocked.size >= 10 },
  { id: 'full_collection', title: 'Colección completa', description: `Descubre los ${BRAINROTS.length} Brainrots`, completed: () => state.unlocked.size >= BRAINROTS.length },
  { id: 'first_rebirth', title: 'Nuevo comienzo', description: 'Completa tu primer renacimiento', completed: () => state.rebirth >= 1 }
];

function collectionLuckMultiplier() {
  const tierSizes = new Map();
  for (const brainrot of BRAINROTS) {
    tierSizes.set(brainrot.tier, (tierSizes.get(brainrot.tier) ?? 0) + 1);
  }
  const completed = [...tierSizes].filter(([tier, size]) =>
    BRAINROTS.filter(brainrot => brainrot.tier === tier && state.unlocked.has(brainrot.id)).length === size
  ).length;
  return 1 + completed * 0.1;
}

let achievementToastTimer = 0;
function showAchievementToast(achievement) {
  const toast = document.getElementById('achievement-toast');
  if (!toast) {
    showAnnouncement(`🏆 Logro desbloqueado: ${achievement.title} (+5% ganancias)`);
    return;
  }
  const titleEl = toast.querySelector('.toast-title');
  const descEl = toast.querySelector('.toast-description');
  if (titleEl) titleEl.textContent = `🏆 ¡Logro desbloqueado! ${achievement.title}`;
  if (descEl) descEl.textContent = `${achievement.description} · +5% ganancias permanentes`;
  toast.classList.remove('show');
  void toast.offsetWidth;
  toast.classList.add('show');
  clearTimeout(achievementToastTimer);
  achievementToastTimer = setTimeout(() => toast.classList.remove('show'), 5000);
}

function checkAchievements() {
  const previousCount = state.achievements.size;
  for (const achievement of ACHIEVEMENTS) {
    if (!state.achievements.has(achievement.id) && achievement.completed()) {
      state.achievements.add(achievement.id);
      showAchievementToast(achievement);
    }
  }
  if (state.achievements.size !== previousCount) updatePassiveIncome();
  renderAchievements();
}

function renderAchievements() {
  const container = document.getElementById('achievements-list');
  if (!container) return;
  container.innerHTML = '';
  for (const achievement of ACHIEVEMENTS) {
    const complete = state.achievements.has(achievement.id);
    const entry = document.createElement('div');
    entry.className = `achievement-entry${complete ? ' complete' : ''}`;
    entry.innerHTML = `<span>${complete ? '✅' : '🔒'} ${achievement.title}<small> — ${achievement.description}</small></span><strong>+5%</strong>`;
    container.appendChild(entry);
  }
}

function achievementEarningsMultiplier() {
  return 1 + state.achievements.size * 0.05;
}

function saveProgress() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      coins: state.coins,
      gems: state.gems,
      gemUpgrades: state.gemUpgrades,
      strength: state.strength,
      weightTier: state.weightTier,
      maxWeightTier: state.maxWeightTier,
      luck: state.luck,
      luckCost: state.luckCost,
      inventoryCost: state.inventoryCost,
      maxInventory: state.maxInventory,
      inventory: state.inventory,
      baseItems: myBaseSlots.map(slot => slot.occupiedBy),
      unlocked: [...state.unlocked],
      bestChance: state.bestChance,
      rebirth: state.rebirth,
      quests: state.quests,
      achievements: [...state.achievements],
      playtimeRewards: [...state.playtimeRewards],
      playSeconds: state.playSeconds,
      totalThrows: state.totalThrows,
      bestRollOdds: state.bestRollOdds,
      redeemedCodes: [...state.redeemedCodes],
      tutorialDone: state.tutorialDone,
      passiveIncome: state.passiveIncome,
      lastSavedAt: Date.now()
    }));
  } catch (error) {
    console.warn('[Save] Could not save progress:', error);
  }
}

function itemBase(item) {
  return brainrotById[item.id] ?? null;
}
const roomPlayerCount = 1;
const hasRealTradePartner = false;
function roomBonusMultiplier() {
  return 1 + roomPlayerCount * 0.15;
}

function itemIncome(item) {
  const b = itemBase(item);
  if (!b) return 0;
  const mutationMultiplier = mutationIncomeMultiplier(item);
  if (item.fused && Number.isFinite(item.fusedIncome)) return item.fusedIncome * mutationMultiplier;
  const climateMultiplier = state.climate === 'solar' ? 2 : 1;
  return b.income * (item.golden ? 3 : 1) * mutationMultiplier * permMult() *
    achievementEarningsMultiplier() * climateMultiplier * liveEventCoinMult() * roomBonusMultiplier();
}
function itemLabel(item) {
  const b = itemBase(item);
  if (!b) return '???';
  if (item.fused) return `🔮 [FUSIONADO] ${b.name}`;
  const list = itemMutations(item);
  const mutationPrefix = list.length
    ? [...new Set(list)].slice(0, 3).map(m => MUTATION_TYPES[m]?.emoji ?? '').join('') + ' '
    : '';
  return `${mutationPrefix}${item.golden ? `✨ ${b.name} Dorado` : b.name}`;
}
function itemTagSub(item) {
  return `+${Math.round(itemIncome(item)).toLocaleString()} 💰/s`;
}

function freeBaseSlot() {
  return myBaseSlots.find(slot => state.rebirth >= slot.unlockRebirth && !slot.occupiedBy) ?? null;
}

function getUnlockedBaseSlots() {
  return myBaseSlots.filter(slot => state.rebirth >= slot.unlockRebirth);
}

function refreshBaseSlotLocks() {
  for (const slot of myBaseSlots) {
    const unlocked = state.rebirth >= slot.unlockRebirth;
    if (unlocked && slot.lockTag) {
      scene.remove(slot.lockTag);
      slot.lockTag.material?.map?.dispose();
      slot.lockTag.material?.dispose();
      slot.lockTag = null;
    } else if (!unlocked && !slot.lockTag) {
      const tag = createBillboard(`🔒 Renacimiento ${slot.unlockRebirth}`, 'Pedestal bloqueado', '#fca5a5');
      tag.scale.set(2.5, 0.75, 1);
      tag.position.set(slot.worldPos.x, slot.worldPos.y + 1.35, slot.worldPos.z);
      slot.lockTag = tag;
      scene.add(tag);
    }
  }
  const equipBestButton = document.getElementById('btn-equip-best');
  if (equipBestButton) equipBestButton.textContent = `⚡ Equipar Mejores (${getUnlockedBaseSlots().length})`;
}

function setSlotItem(slot, item) {
  if (!slot || (item && state.rebirth < slot.unlockRebirth)) return;
  if (slot.mesh) {
    scene.remove(slot.mesh);
    slot.mesh.geometry?.dispose();
    slot.mesh.material?.dispose();
    slot.mesh = null;
  }
  if (slot.tag) {
    scene.remove(slot.tag);
    slot.tag.material?.map?.dispose();
    slot.tag.material?.dispose();
    slot.tag = null;
  }
  slot.occupiedBy = item;
  if (item) {
    const b = itemBase(item);
    if (!b) return;
    const mesh = createBrainrotMesh(b, item.golden, item.mutation, itemMutations(item));
    mesh.position.copy(slot.worldPos);
    mesh.scale.setScalar(1.15);
    const tag = createBillboard(itemLabel(item), itemTagSub(item), item.golden ? '#ffd700' : b.color);
    tag.scale.set(3.4, 1.1, 1);
    tag.position.set(slot.worldPos.x, slot.worldPos.y + 1.75, slot.worldPos.z);
    scene.add(mesh, tag);
    slot.mesh = mesh;
    slot.tag = tag;
  }
}

// ============================================================
// VALORACIÓN DE CUENTA / RANGO / GEMAS / REENCARNACIÓN DESDE CERO
// ============================================================
const ACCOUNT_RANKS = [
  { min: 0, name: 'Novato de Orbes' },
  { min: 2000000, name: 'Coleccionista Sigma' },
  { min: 30000000, name: 'Magnate Brainrot' },
  { min: 400000000, name: 'Señor del Vacío' },
  { min: 5000000000, name: 'Arquitecto Omniversal 👑' }
];
const REINCARNATION_SECRET_REQ = 4;
const REINCARNATION_COINS_REQ = 1000000000;

function getAllBrainrotItems() {
  return [
    ...state.inventory,
    ...myBaseSlots.filter(slot => slot.occupiedBy).map(slot => slot.occupiedBy)
  ];
}

function countSecretBrainrots() {
  return getAllBrainrotItems().filter(item => itemBase(item)?.tier === 'Secreto').length;
}

function calculateAccountValue() {
  let value = state.coins;
  for (const item of getAllBrainrotItems()) {
    const b = itemBase(item);
    if (!b) continue;
    let itemValue = b.reward ?? b.chance ?? 0;
    if (b.tier === 'Secreto') itemValue *= 3;
    if (item.mutation === 'golden') itemValue *= 2;
    else if (itemMutations(item).length > 0) itemValue *= 3;
    if (item.fused && item.fusedIncome) itemValue += item.fusedIncome * 120;
    value += itemValue;
  }
  for (let tier = 0; tier < state.weightTier; tier++) value += WEIGHT_TIERS[tier]?.cost ?? 0;
  value += Math.floor(getMaxStageReach()) * 20000;
  value += state.rebirth * 500000;
  return Math.floor(value);
}

function getAccountRank(value = calculateAccountValue()) {
  return [...ACCOUNT_RANKS].reverse().find(rank => value >= rank.min) ?? ACCOUNT_RANKS[0];
}

function hasGemUpgrade(id) {
  return Boolean(state.gemUpgrades?.[id]);
}

function gemLuckMultiplier() {
  return hasGemUpgrade('luck') ? 1.25 : 1;
}

function gemIncomeMultiplier() {
  return hasGemUpgrade('income') ? 1.5 : 1;
}

function gemCriticalThreshold() {
  const base = hasGemUpgrade('critical') ? 0.90 : 0.95;
  return Math.max(0.5, base - liveEventCriticalBonus());
}

function reincarnationGemsReward() {
  if (!canReincarnateFromZero()) return 0;
  const coinsProgress = THREE.MathUtils.clamp(Math.log10(Math.max(1, state.coins) / REINCARNATION_COINS_REQ) / 6, 0, 1);
  const strengthProgress = THREE.MathUtils.clamp(Math.log10(Math.max(1, state.strength) / 100000) / 7, 0, 1);
  const mythics = getAllBrainrotItems().filter(item => itemBase(item)?.tier === 'Mítico').length;
  const rareProgress = THREE.MathUtils.clamp((countSecretBrainrots() - REINCARNATION_SECRET_REQ + mythics) / 24, 0, 1);
  const rebirthProgress = THREE.MathUtils.clamp(state.rebirth / 25, 0, 1);
  const progress = coinsProgress * 0.4 + strengthProgress * 0.25 + rareProgress * 0.2 + rebirthProgress * 0.15;
  return 1 + Math.round(progress * 99);
}

function canReincarnateFromZero() {
  return countSecretBrainrots() >= REINCARNATION_SECRET_REQ && state.coins >= REINCARNATION_COINS_REQ;
}

function doZeroReincarnation() {
  if (!canReincarnateFromZero()) return;
  const reward = reincarnationGemsReward();
  state.gems += reward;
  state.coins = Math.floor(state.coins * 0.05);
  state.inventory = [];
  for (const slot of myBaseSlots) setSlotItem(slot, null);
  state.strength = 1;
  state.weightTier = 1;
  state.maxWeightTier = 1;
  state.rebirth = 0;
  applyAura();
  applySupremeAura();
  updatePassiveIncome();
  updateHUD();
  saveProgress();
  playTone(220, 'sawtooth', 0.7);
  shakeTime = 1.2;
  showAnnouncement(`🌑 ¡REENCARNACIÓN DESDE CERO! +${reward} 💎 Gemas obtenidas`);
  renderRebirth();
}

function updatePowerCriticalBand() {
  const band = document.getElementById('power-critical-band');
  if (!band) return;
  const start = gemCriticalThreshold();
  band.style.left = `${start * 100}%`;
  band.style.width = `${(1 - start) * 100}%`;
}

function applySupremeAura() {
  if (supremeAuraMesh) {
    player.remove(supremeAuraMesh);
    supremeAuraMesh.traverse?.(child => {
      child.geometry?.dispose();
      child.material?.dispose();
    });
    supremeAuraMesh = null;
  }
  if (!hasGemUpgrade('aura')) return;
  supremeAuraMesh = new THREE.Group();
  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(1.05, 0.1, 12, 36),
    new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 1.8 })
  );
  halo.rotation.x = Math.PI / 2;
  halo.position.y = 0.9;
  const orb = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 14, 14),
    new THREE.MeshStandardMaterial({ color: 0xfff7c2, emissive: 0xffd700, emissiveIntensity: 2.2 })
  );
  orb.position.set(1.05, 0.9, 0);
  const light = new THREE.PointLight(0xffd700, 1.6, 9);
  light.position.y = 1.2;
  supremeAuraMesh.add(halo, orb, light);
  player.add(supremeAuraMesh);
}

function renderGemShop(container) {
  const section = document.createElement('div');
  section.className = 'gem-shop-section';
  const title = document.createElement('h3');
  title.className = 'gem-section-title';
  title.textContent = '💎 Tienda Permanente de Gemas';
  const balance = document.createElement('p');
  balance.className = 'gem-balance';
  balance.innerHTML = `Tus Gemas: <b>${state.gems.toLocaleString()} 💎</b> · Estas mejoras <b>NUNCA</b> se pierden al reencarnar.`;
  section.append(title, balance);

  for (const upgrade of GEM_UPGRADES) {
    const owned = hasGemUpgrade(upgrade.id);
    const row = document.createElement('div');
    row.className = `gem-upgrade-row${owned ? ' owned' : ''}`;
    const info = document.createElement('div');
    const name = document.createElement('strong');
    name.textContent = `${upgrade.icon} ${upgrade.name}`;
    const description = document.createElement('p');
    description.textContent = upgrade.description;
    info.append(name, description);
    const button = document.createElement('button');
    button.className = 'buy-btn gem-buy-btn';
    button.type = 'button';
    if (owned) {
      button.textContent = '✔ Adquirida';
      button.disabled = true;
    } else {
      button.textContent = `${upgrade.cost} 💎`;
      button.disabled = state.gems < upgrade.cost;
      button.onclick = () => {
        if (hasGemUpgrade(upgrade.id) || state.gems < upgrade.cost) return;
        state.gems -= upgrade.cost;
        state.gemUpgrades[upgrade.id] = true;
        if (upgrade.id === 'aura') applySupremeAura();
        if (upgrade.id === 'critical') updatePowerCriticalBand();
        updatePassiveIncome();
        updateHUD();
        saveProgress();
        playTone(660, 'triangle', 0.4);
        showAnnouncement(`💎 Mejora permanente adquirida: ${upgrade.name}`);
        renderGemShop(document.getElementById('gem-shop-container'));
      };
    }
    row.append(info, button);
    section.appendChild(row);
  }
  container.appendChild(section);
}

function renderGemReincarnation(container) {
  const section = document.createElement('div');
  section.className = 'gem-rebirth-section';
  const title = document.createElement('h3');
  title.className = 'gem-section-title';
  title.textContent = '🌑 Reencarnar desde Cero';
  const description = document.createElement('p');
  description.className = 'gem-balance';
  description.innerHTML = 'Reinicia Brainrots (base e inventario), Fuerza, Pesa y Renacimientos. Conservas el <b>5%</b> de tus monedas y ganas Gemas 💎 permanentes según tu Valoración de Cuenta.';
  section.append(title, description);

  const secrets = countSecretBrainrots();
  const coinsOk = state.coins >= REINCARNATION_COINS_REQ;
  const ready = canReincarnateFromZero();
  const progress = document.createElement('div');
  progress.className = 'gem-rebirth-progress';
  progress.innerHTML = `
    <div class="gem-req ${secrets >= REINCARNATION_SECRET_REQ ? 'ok' : 'bad'}"><span>🧠 Secretos (base + inventario)</span><span>${secrets >= REINCARNATION_SECRET_REQ ? '✅' : '❌'} ${secrets}/${REINCARNATION_SECRET_REQ}</span></div>
    <div class="gem-req ${coinsOk ? 'ok' : 'bad'}"><span>💰 Monedas</span><span>${coinsOk ? '✅' : '❌'} ${formatCompact(Math.min(state.coins, REINCARNATION_COINS_REQ))} / ${formatCompact(REINCARNATION_COINS_REQ)}</span></div>
  `;
  section.appendChild(progress);

  const reward = reincarnationGemsReward();
  const rewardLabel = document.createElement('div');
  rewardLabel.className = 'gem-reward-label';
  rewardLabel.textContent = ready
    ? `Recompensa garantizada: ${reward} 💎`
    : '0.0000001 💎';
  section.appendChild(rewardLabel);

  const button = document.createElement('button');
  button.type = 'button';
  if (ready) {
    button.className = 'buy-btn gem-rebirth-btn';
    button.textContent = `🌑 REENCARNAR DESDE CERO (+${reward} 💎)`;
    button.onclick = doZeroReincarnation;
  } else {
    button.className = 'buy-btn gem-rebirth-btn';
    button.disabled = true;
    button.textContent = '🔒 Bloqueado: requiere 4 Secretos y 1B de monedas';
  }
  section.appendChild(button);
  container.appendChild(section);
}

function updatePassiveIncome() {
  let total = 0;
  for (const s of myBaseSlots) {
    if (s.occupiedBy) total += itemIncome(s.occupiedBy);
  }
  total *= gemIncomeMultiplier();
  state.passiveIncome = total;
  const hudEl = document.getElementById('passive-income');
  if (hudEl) hudEl.textContent = Math.round(total * adminIncomeMultiplier).toLocaleString();
  if (myBaseSignSprite) {
    myBaseSignSprite.material.map.dispose();
    const newSign = createBillboard('⭐ TU BASE (1)', `💸 +${Math.round(total * adminIncomeMultiplier).toLocaleString()} Monedas/seg`, '#22c55e');
    myBaseSignSprite.material.map = newSign.material.map;
    myBaseSignSprite.material.needsUpdate = true;
    newSign.material.dispose();
  }
}

function countBrainrot(id) {
  let n = 0;
  for (const item of state.inventory) if (item.id === id) n++;
  for (const s of myBaseSlots) if (s.occupiedBy && s.occupiedBy.id === id) n++;
  return n;
}

function removeOneBrainrot(id) {
  const invIdx = state.inventory.findIndex(it => it.id === id);
  if (invIdx >= 0) {
    state.inventory.splice(invIdx, 1);
    return true;
  }
  const slot = myBaseSlots.find(s => s.occupiedBy && s.occupiedBy.id === id);
  if (slot) {
    setSlotItem(slot, null);
    return true;
  }
  return false;
}

function removeCopies(id, n) {
  let removed = 0;
  for (let i = state.inventory.length - 1; i >= 0 && removed < n; i--) {
    if (state.inventory[i].id === id && !state.inventory[i].golden) {
      state.inventory.splice(i, 1);
      removed++;
    }
  }
  if (removed < n) {
    for (const slot of myBaseSlots) {
      if (removed >= n) break;
      if (slot.occupiedBy && slot.occupiedBy.id === id && !slot.occupiedBy.golden) {
        setSlotItem(slot, null);
        removed++;
      }
    }
  }
  return removed;
}

// Coloca un brainrot nuevo: base -> inventario -> alerta roja
function obtainBrainrot(baseBrainrot, mutation = null, golden = false) {
  const mutations = mutation ? [mutation] : [];
  const item = { id: baseBrainrot.id, golden, mutation, mutations };
  const slot = freeBaseSlot();
  if (slot) {
    setSlotItem(slot, item);
    updatePassiveIncome();
    return true;
  }
  if (state.inventory.length < state.maxInventory) {
    state.inventory.push(item);
    return true;
  }
  showFullAlert();
  return false;
}

let fullAlertTimer = null;
function showFullAlert() {
  const el = document.getElementById('full-alert');
  if (!el) return;
  const announcement = document.getElementById('announcement');
  if (announcement) {
    announcement.classList.add('hidden');
    clearTimeout(announcement._timer);
  }
  el.classList.remove('hidden');
  clearTimeout(fullAlertTimer);
  fullAlertTimer = setTimeout(() => el.classList.add('hidden'), 3000);
  playTone(150, 'sawtooth', 0.45);
}

function showLaunchZoneWarning() {
  const alert = document.getElementById('full-alert');
  if (alert) {
    alert.classList.add('hidden');
    clearTimeout(fullAlertTimer);
  }
  showAnnouncement('⚠️ ¡Párate en la Zona de Lanzamiento para tirar!');
}

// ============================================================
// TIENDA
// ============================================================
function getMaxStageReach() {
  return getExactStageForStrength();
}

function isInLaunchZone() {
  const pos = player.position;
  return pos.x >= -18 && pos.x <= 18 && pos.z >= -6 && pos.z <= 0;
}

function showCodeZoneNotice() {
  suppressNextMouseThrow = true;
  setTimeout(() => { suppressNextMouseThrow = false; }, 120);
  openModal('modal-codes');
}

// ---- Interaccion con estaciones de la plaza (tecla E) ----
const INTERACT_DISTANCE = 11;
const interactStations = [
  { name: '🧬 Máquina de Mutaciones', getGroup: () => mutationMachineGroup, action: () => { renderMutationInventory(); openModal('modal-mutation'); } },
  { name: '🎫 Zona de Códigos', getGroup: () => codeZoneGroup, action: showCodeZoneNotice },
  { name: '⚗️ Altar de Fusión', getGroup: () => fusionAltarGroup, action: () => { openModal('modal-fusion'); } },
  { name: '💎 Reencarnación', getGroup: () => reincarnationStationGroup, action: () => { renderRebirth(); openModal('modal-rebirth'); } }
];
let nearInteractStation = null;

function setInteractHint(station) {
  const hint = document.getElementById('interact-hint');
  if (!hint) return;
  if (!station) {
    hint.classList.add('hidden');
    return;
  }
  hint.textContent = `[E] Interactuar · ${station.name}`;
  hint.classList.remove('hidden');
  hint.style.left = '';
  hint.style.top = '';
  hint.style.opacity = '';
}

function updateInteractHint() {
  let best = null;
  let bestDistance = Infinity;
  const modalOpen = document.querySelector('.modal:not(.hidden)');
  for (const station of interactStations) {
    const group = station.getGroup();
    if (!group) continue;
    const distance = Math.hypot(player.position.x - group.position.x, player.position.z - group.position.z);
    if (distance <= INTERACT_DISTANCE && distance < bestDistance) {
      best = station;
      bestDistance = distance;
    }
  }
  nearInteractStation = modalOpen ? null : best;
  setInteractHint(nearInteractStation);
}

function applyVipState() {
  hasVIP = isVipUnlockedLocal();
  if (vipCrownMesh) vipCrownMesh.visible = hasVIP;
  updateVIPUi();
}

function updateVIPUi() {
  for (const btn of document.querySelectorAll('.vip-soon-btn')) {
    btn.textContent = hasVIP ? '👑 VIP ACTIVO' : '👑 VIP (Próximamente)';
    btn.classList.toggle('vip-active', hasVIP);
    btn.disabled = hasVIP;
  }
  const devBtn = document.getElementById('dev-vip-free');
  if (devBtn) devBtn.textContent = hasVIP ? '👑 VIP Activo ✓' : '👑 Activar/Probar VIP Gratis';
}

function showVIPComingSoon() {
  showAnnouncement('🚀 ¡VIP llegará muy pronto en la próxima actualización!');
}

function updateLaunchZoneVisual() {
  const active = isInLaunchZone();
  const powerContainer = document.querySelector('.power-bar-container');
  const rngBanner = document.getElementById('rng-roll-banner');
  if (powerContainer) powerContainer.classList.toggle('hidden', !active);
  if (rngBanner) rngBanner.classList.toggle('hidden', !active);
  if (launchZoneGroup && launchZoneActive !== active) {
    launchZoneActive = active;
    const borderGroup = launchZoneGroup.children.find(c => c.children && c.children.length > 0);
    if (borderGroup) {
      borderGroup.traverse(child => {
        if (child.isMesh && child.material.emissive) {
          child.material.emissiveIntensity = active ? 2.2 : 1.4;
          child.material.emissive.setHex(active ? 0x00ff88 : 0xffb800);
          child.material.color.setHex(active ? 0x00ff88 : 0xffd700);
          child.material.needsUpdate = true;
        }
      });
    }
  }
}

function getChargeZone(charge) {
  const p = THREE.MathUtils.clamp(charge, 0, 1);
  const criticalStart = gemCriticalThreshold();
  if (p < 0.50) return { zone: 'bad', p, pct: Math.round(p * 100), label: '🔴 TIRO MALO', color: '#ef4444', luckMultiplier: 1 };
  if (p < criticalStart) return { zone: 'normal', p, pct: Math.round(p * 100), label: '🟡 TIRO NORMAL', color: '#facc15', luckMultiplier: 1 };
  return { zone: 'critical', p, pct: Math.round(p * 100), label: '⚡ TIRO CRÍTICO', color: '#facc15', luckMultiplier: 1.5 };
}

function computeThrowTarget(charge, maxStage) {
  const { p, zone, luckMultiplier } = getChargeZone(charge);
  let targetStage;
  if (zone === 'bad') {
    // 🔴 TIRO MALO (0%–49%): el orbe llega al 45%–65% de maxStageByStrength
    const fraction = 0.45 + (p / 0.49) * 0.20;
    targetStage = Math.max(1, Math.floor(maxStage * fraction));
  } else if (zone === 'normal') {
    // 🟡 TIRO NORMAL (50%–94%): el orbe llega al 75%–95% de maxStageByStrength
    const fraction = 0.75 + ((p - 0.50) / (gemCriticalThreshold() - 0.50)) * 0.20;
    targetStage = Math.max(1, Math.floor(maxStage * fraction));
  } else {
    // ⚡ TIRO CRÍTICO (95%–100%): 100% de maxStageByStrength + 1 etapa extra de impulso
    targetStage = Math.min(STAGE_COUNT, maxStage + 1);
  }
  return { zone, p, targetStage, luckMultiplier };
}

function updateChargeUI(charge) {
  const zone = getChargeZone(charge);
  const fill = document.getElementById('power-fill');
  const label = document.getElementById('power-label');
  const orbName = getOrbTier().name;
  fill.style.width = `${zone.pct}%`;
  fill.style.backgroundColor = zone.color;
  fill.style.transition = 'none';
  if (label) {
    label.textContent = charging
      ? `${zone.label} ${zone.pct}% · ${orbName}`
      : `Mantén clic o Lanzar · ${orbName}`;
  }
}

function isStorageCompletelyFull() {
  return !freeBaseSlot() && state.inventory.length >= state.maxInventory;
}

function blockThrowIfStorageFull() {
  if (!isStorageCompletelyFull()) return false;
  charging = false;
  if (state.autoThrow) state.autoThrow = false;
  showFullAlert();
  updateHUD();
  return true;
}

// ============================================================
// LANZAMIENTO
// ============================================================
function throwOrbs(charge, { adminFree = false, targetStageOverride = null } = {}) {
  if (!adminFree && !isInLaunchZone()) {
    showLaunchZoneWarning();
    return;
  }
  if (adminFree ? isStorageCompletelyFull() : blockThrowIfStorageFull()) return;
  if ((isRollBusy || activeOrbs.length > 0) && !adminFree) {
    return;
  }

  if (!adminFree) isRollBusy = true;
  let targetStage, luckMultiplier, zone, pct;
  if (targetStageOverride !== null) {
    targetStage = THREE.MathUtils.clamp(Math.floor(targetStageOverride), 1, STAGE_COUNT);
    luckMultiplier = 1;
    zone = 'admin';
    pct = 100;
  } else if (adminFree) {
    const maxStage = maxStageByStrength();
    const result = computeThrowTarget(1, maxStage);
    targetStage = result.targetStage;
    luckMultiplier = result.luckMultiplier;
    zone = result.zone;
    pct = 100;
  } else {
    const maxStage = maxStageByStrength();
    const result = computeThrowTarget(charge, maxStage);
    targetStage = result.targetStage;
    luckMultiplier = result.luckMultiplier;
    zone = result.zone;
    pct = result.pct;
  }

  const start = player.position.clone().add(new THREE.Vector3(0, 1.5, -0.8));
  const targetZ = LANE_START_Z - (targetStage - 0.5) * STAGE_LENGTH;
  const distance = start.z - targetZ;
  const flightTime = Math.max(1.5, Math.sqrt(Math.abs(distance) / 25));
  const initialVelocityY = (0.45 - start.y + 14 * flightTime * flightTime) / flightTime;
  const critical = zone === 'critical';

  playTone(critical ? 760 : 320 + charge * 300, 'triangle', critical ? 0.35 : 0.15);
  swingTime = 0.28;
  if (critical) {
    criticalSpinTimer = 0.35;
    criticalSpinStartY = player.rotation.y;
    showAnnouncement(`⚡ ¡TIRO CRÍTICO (${pct}%)!`);
  }

  const orbTier = getOrbTier();
  const orbMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.38, 16, 16),
    new THREE.MeshStandardMaterial({
      color: critical ? 0xffd700 : orbTier.color,
      emissive: critical ? 0xffa500 : orbTier.emissive,
      emissiveIntensity: critical ? 1.8 : 1.1
    })
  );
  orbMesh.scale.setScalar((critical ? 1.35 : 1) * orbTier.scale);
  orbMesh.position.copy(start);
  scene.add(orbMesh);

  activeOrbs.push({
    mesh: orbMesh,
    start,
    targetZ,
    elapsed: 0,
    flightTime,
    velocity: new THREE.Vector3(0, initialVelocityY, -distance / flightTime),
    luckMultiplier,
    adminFree,
    orbTrailColor: orbTier.trail,
    supremeTrail: critical || hasGemUpgrade('aura'),
    trailTimer: 0
  });

  if (!adminFree) {
    state.totalThrows++;
    checkAchievements();
    incrementThrowsQuest();
    updateHUD();
    saveProgress();
  }
}

function createRevealExplosion(pos, brainrot, isNew) {
  const enhanced = isNew || ['Épico', 'Mítico', 'Secreto'].includes(brainrot.tier);
  const count = enhanced ? 48 : 30;
  const tierColor = new THREE.Color(brainrot.color);

  for (let i = 0; i < count; i++) {
    const isGold = enhanced && i >= Math.ceil(count * 0.62);
    const material = new THREE.MeshBasicMaterial({
      color: isGold ? 0xffd700 : tierColor,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const geometry = i % 2 === 0 ? particleSphereGeometry : particleBoxGeometry;
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.copy(pos);
    mesh.scale.setScalar((isGold ? 0.11 : 0.07) + Math.random() * 0.06);
    scene.add(mesh);

    const angle = Math.random() * Math.PI * 2;
    const horizontalSpeed = 2 + Math.random() * 6;
    const life = 0.65 + Math.random() * 0.5;
    activeParticles.push({
      mesh,
      velocity: new THREE.Vector3(Math.cos(angle) * horizontalSpeed, 2 + Math.random() * 7, Math.sin(angle) * horizontalSpeed),
      life,
      maxLife: life,
      isWave: false
    });
  }

  if (enhanced) {
    const wave = new THREE.Mesh(
      new THREE.RingGeometry(0.65, 0.85, 32),
      new THREE.MeshBasicMaterial({
        color: isNew ? 0xffd700 : tierColor,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );
    wave.rotation.x = -Math.PI / 2;
    wave.position.set(pos.x, 0.08, pos.z);
    wave.scale.setScalar(0.15);
    scene.add(wave);
    activeParticles.push({
      mesh: wave,
      velocity: new THREE.Vector3(),
      life: 0.6,
      maxLife: 0.6,
      isWave: true
    });
  }
}

function flashStageTile(stage, color = 0xffd700) {
  const tile = stageTiles[stage - 1];
  if (!tile) return;
  const token = (stageFlashTimers.get(stage) ?? 0) + 1;
  stageFlashTimers.set(stage, token);
  tile.material.emissive.setHex(color);
  tile.material.emissiveIntensity = 2.4;
  setTimeout(() => {
    if (stageFlashTimers.get(stage) !== token) return;
    tile.material.emissive.setHex(0x000000);
    tile.material.emissiveIntensity = 1;
    stageFlashTimers.delete(stage);
  }, 900);
}

function getAccountLuck() {
  const boost = state.luckBoostUntil > performance.now() ? 2 : 1;
  const climateLuck = state.climate === 'cosmic' ? 2 : 1;
  const devLuck = developerLuckUntil > performance.now() ? developerLuckMultiplier : 1;
  return state.luck * permMult() * boost * climateLuck * liveEventLuckMult() * collectionLuckMultiplier() * devLuck * adminEventLuckMultiplier * roomBonusMultiplier() * gemLuckMultiplier() * (hasVIP ? 1.25 : 1);
}

function revealBrainrot(pos, luckMultiplier = 1, adminFree = false) {
  if (adminFree ? isStorageCompletelyFull() : blockThrowIfStorageFull()) {
    isRollBusy = false;
    return;
  }
  const stageReached = getStageAtZ(pos.z);
  const stageLuck = 1 + (stageReached - 1) * 9 / (STAGE_COUNT - 1);
  const totalLuck = getAccountLuck() * stageLuck * luckMultiplier;
  const b = rollBrainrot(totalLuck, { secretLuckMult: liveEventSecretLuckMult() });
  const isNew = !state.unlocked.has(b.id);
  flashStageTile(stageReached, ['Épico', 'Mítico', 'Secreto'].includes(b.tier) ? 0xffffff : 0xffd700);
  createRevealExplosion(pos, b, isNew);
  const activeEvent = getActiveLiveEvent();
  const mutation = activeEvent?.mutation ?? (state.climate === 'cosmic' ? 'cosmic' : state.climate === 'solar' ? 'solar' : null);
  if (adminFree) {
    const stageRewardBonus = Math.round(b.reward * (1 + (stageReached - 1) * 0.25) * permMult() * achievementEarningsMultiplier());
    state.coins += stageRewardBonus;
    if (obtainBrainrot(b, mutation)) {
      state.unlocked.add(b.id);
      state.bestChance = Math.max(state.bestChance, b.chance);
      state.bestRollOdds = Math.max(state.bestRollOdds, b.chance);
      if (b.tier === 'No Común' || b.tier === 'Raro') incrementCollectionQuest();
      createRevealExplosion(pos, b, isNew);
      updatePassiveIncome();
      checkAchievements();
      const stageQuest = getQuest('stage');
      if (stageQuest && stageReached >= stageQuest.goal) stageQuest.progress = 1;
      checkQuestCompletionNotices();
      if (!document.getElementById('modal-index').classList.contains('hidden')) renderIndex();
      renderInventory();
      updateHUD();
      renderFusionIfOpen();
      saveProgress();
    }
    return;
  }
  const cinematic = ['Épico', 'Mítico', 'Secreto'].includes(b.tier) || Boolean(mutation);
  const isEnhanced = cinematic;
  const badge = mutation ? `${MUTATION_TYPES[mutation]?.emoji ?? '🧬'} ${(MUTATION_TYPES[mutation]?.label ?? 'MUTADO').toUpperCase()}` :
    b.tier === 'Secreto' ? '👁️ SECRETO' :
      b.tier === 'Mítico' ? '🔥 MÍTICO' : '✨ ÉPICO';
  void finishReveal({ pos, stageReached, brainrot: b, isNew, mutation, isEnhanced, badge }).catch(error => {
    console.error('[Reveal] Could not finish the Brainrot reveal:', error);
    document.getElementById('rng-cinematic').classList.add('hidden');
    isRollBusy = false;
  });
}

// ============================================================
// CONTADOR RNG
// ============================================================
let rngAnim = null;
function animateRNG(targetChance, isNew, name, color, duration = 900) {
  const banner = document.getElementById('rng-roll-banner');
  const numEl = document.getElementById('rng-roll-number');
  const nameEl = document.getElementById('rng-roll-name');
  const statusEl = document.getElementById('rng-roll-status');
  if (!banner || !numEl) return Promise.resolve();

  if (isNew) {
    banner.classList.add('new-rng');
    statusEl.textContent = '✨ ¡NUEVO! ✨';
  } else {
    banner.classList.remove('new-rng');
    statusEl.textContent = 'ÚLTIMO ORBE';
  }
  nameEl.textContent = name;
  nameEl.style.color = color || '#cbd5e1';

  if (rngAnim) cancelAnimationFrame(rngAnim.raf);
  return new Promise(resolve => {
    const start = performance.now();
    let lastToneStep = -1;
    const step = t => {
      const k = Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - k, 3);
      const val = Math.max(1, Math.round(1 + (targetChance - 1) * eased));
      numEl.textContent = `1 entre ${val.toLocaleString()}`;
      const toneStep = Math.floor(k * 5);
      if (toneStep > lastToneStep) {
        lastToneStep = toneStep;
        playTone(340 + toneStep * 110, 'sine', 0.07);
      }
      if (k < 1) {
        rngAnim = { raf: requestAnimationFrame(step) };
      } else {
        numEl.textContent = isNew
          ? `✨ 1 entre ${targetChance.toLocaleString()} ✨`
          : `1 entre ${targetChance.toLocaleString()}`;
        rngAnim = null;
        resolve();
      }
    };
    rngAnim = { raf: requestAnimationFrame(step) };
  });
}

function playCinematicFanfare() {
  [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => {
    setTimeout(() => playTone(frequency, 'triangle', 0.42), index * 260);
  });
}

function runEpicCinematic(brainrot, badge) {
  const overlay = document.getElementById('rng-cinematic');
  const number = document.getElementById('cinematic-number');
  const name = document.getElementById('cinematic-name');
  const badgeEl = document.getElementById('cinematic-badge');
  const bannerNumber = document.getElementById('rng-roll-number');
  const bannerName = document.getElementById('rng-roll-name');
  overlay.style.setProperty('--cinematic-color', brainrot.color);
  number.textContent = '1 entre 1';
  name.textContent = brainrot.name;
  badgeEl.textContent = badge;
  if (bannerNumber) bannerNumber.textContent = `1 entre ${brainrot.chance.toLocaleString()}`;
  if (bannerName) bannerName.textContent = brainrot.name;
  overlay.classList.remove('hidden');
  playCinematicFanfare();
  shakeTime = 3.4;

  return new Promise(resolve => {
    const start = performance.now();
    const duration = 3400;
    const step = now => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      number.textContent = `1 entre ${Math.max(1, Math.round(1 + (brainrot.chance - 1) * eased)).toLocaleString()}`;
      if (progress < 1) requestAnimationFrame(step);
      else {
        number.textContent = `1 entre ${brainrot.chance.toLocaleString()}`;
        overlay.classList.add('hidden');
        resolve();
      }
    };
    requestAnimationFrame(step);
  });
}

function playTensionSound() {
  [110, 98, 82].forEach((freq, index) => {
    setTimeout(() => playTone(freq, 'sawtooth', 0.5), index * 220);
  });
}

function spawnRareParticles(container, color) {
  if (!container) return;
  container.innerHTML = '';
  const count = 46;
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'rare-particle';
    const angle = Math.random() * Math.PI * 2;
    const dist = 120 + Math.random() * 320;
    p.style.setProperty('--pdx', `${Math.cos(angle) * dist}px`);
    p.style.setProperty('--pdy', `${Math.sin(angle) * dist}px`);
    p.style.setProperty('--pcolor', i % 4 === 0 ? '#fde047' : color);
    p.style.animationDelay = `${Math.random() * 0.12}s`;
    container.appendChild(p);
  }
}

function runRareReveal(brainrot, badge) {
  return new Promise(resolve => {
    const overlay = document.getElementById('rare-reveal-overlay');
    if (!overlay) { resolve(); return; }
    const tierEl = document.getElementById('rare-tier');
    const nameEl = document.getElementById('rare-name');
    const chanceEl = document.getElementById('rare-chance');
    const incomeEl = document.getElementById('rare-income');
    const brainrotIcon = document.getElementById('rare-brainrot-icon');
    const particles = document.getElementById('rare-particles');
    overlay.style.setProperty('--rare-color', brainrot.color);
    overlay.classList.remove('hidden', 'revealed');
    if (particles) particles.innerHTML = '';
    if (brainrotIcon) brainrotIcon.textContent = brainrot.emoji ?? '❔';
    if (tierEl) tierEl.textContent = badge;
    if (nameEl) nameEl.textContent = '';
    if (chanceEl) chanceEl.textContent = '';
    if (incomeEl) incomeEl.textContent = '';
    playTensionSound();
    shakeTime = 1.3;
    setTimeout(() => {
      overlay.classList.add('revealed');
      if (nameEl) nameEl.textContent = brainrot.name;
      if (chanceEl) chanceEl.textContent = `1 entre ${brainrot.chance.toLocaleString()}`;
      if (incomeEl) incomeEl.textContent = `+${Math.round(brainrot.income * permMult() * achievementEarningsMultiplier()).toLocaleString()} 💰/s`;
      spawnRareParticles(particles, brainrot.color);
      playCinematicFanfare();
      shakeTime = 0.6;
      setTimeout(() => {
        overlay.classList.add('hidden');
        resolve();
      }, 2200);
    }, 1200);
  });
}

function showBrainrotPreview(position, brainrot, mutation = null, golden = false) {
  const group = new THREE.Group();
  group.position.set(position.x, 1.3, position.z);
  const mesh = createBrainrotMesh(brainrot, golden, mutation);
  const title = `${mutationPrefixText(mutation)}${golden ? '✨ ' : ''}${brainrot.name}`;
  const label = createBillboard(title, `[1 entre ${brainrot.chance.toLocaleString()}] • ${brainrot.tier}`, mutation ? '#c084fc' : golden ? '#ffd700' : brainrot.color);
  label.position.y = 1.9;
  group.add(mesh, label);
  scene.add(group);
  spawnedBrainrots.push({ group, mesh, life: 6.5 });
}

async function finishReveal({ pos, stageReached, brainrot, isNew, mutation, isEnhanced, badge }) {
  if (isEnhanced) await runRareReveal(brainrot, badge);
  else await animateRNG(brainrot.chance, isNew, brainrot.name, brainrot.color);

  const stageRewardBonus = Math.round(brainrot.reward * (1 + (stageReached - 1) * 0.25) * permMult() * achievementEarningsMultiplier());
  state.coins += stageRewardBonus;
  submitBoxityScore('highest_rarity', brainrot.chance);
  submitBoxityScore('accumulated_coins', stageRewardBonus);
  const added = obtainBrainrot(brainrot, mutation);
  if (added) {
    state.unlocked.add(brainrot.id);
    if (brainrot.tier === 'No Común' || brainrot.tier === 'Raro') incrementCollectionQuest();
    if (!document.getElementById('modal-index').classList.contains('hidden')) renderIndex();
  }
  const stageQuest = getQuest('stage');
  if (stageQuest && stageReached >= stageQuest.goal) stageQuest.progress = 1;
  if (brainrot.chance > state.bestChance) state.bestChance = brainrot.chance;
  state.bestRollOdds = Math.max(state.bestRollOdds, brainrot.chance);

  const rarityMessage = `${mutationPrefixText(mutation)}${brainrot.name} [1 entre ${brainrot.chance.toLocaleString()}]`;
  if (['Raro', 'Épico', 'Mítico', 'Secreto'].includes(brainrot.tier)) {
    if (added) showAnnouncement(`✨ ¡${brainrot.tier.toUpperCase()} EN ETAPA ${stageReached}! ${rarityMessage}`);
    playTone(brainrot.tier === 'Raro' ? 620 : 880, 'sawtooth', 0.45);
  } else {
    playTone(480, 'sine', 0.25);
  }

  showBrainrotPreview(pos, brainrot, mutation);

  checkAchievements();
  checkQuestCompletionNotices();
  updateHUD();
  renderFusionIfOpen();
  saveProgress();
  isRollBusy = false;
}

// ============================================================
// ANUNCIOS
// ============================================================
function showAnnouncement(text) {
  const el = document.getElementById('announcement');
  if (!el) return;
  el.textContent = text;
  el.classList.remove('hidden');
  clearTimeout(el._timer);
  el._timer = setTimeout(() => el.classList.add('hidden'), 3000);
}

let climateCycleTimer = 0;
function applyClimateVisual() {
  const palettes = {
    clear: { sky: SKY_COLOR, fog: FOG_COLOR, sun: 0xfff6c8, glow: 0xfff1b0 },
    cosmic: { sky: 0x080b2b, fog: 0x21164d, sun: 0xc4b5fd, glow: 0xa855f7 },
    solar: { sky: 0xfbbf64, fog: 0xf97316, sun: 0xfff0aa, glow: 0xfacc15 }
  };
  const activeEvent = getActiveLiveEvent();
  const palette = activeEvent?.palette ?? palettes[state.climate] ?? palettes.clear;
  scene.background.setHex(palette.sky);
  scene.fog.color.setHex(palette.fog);
  sunDisc.material.color.setHex(palette.sun);
  sunGlow.material.color.setHex(palette.glow);
  climateStars.visible = state.climate === 'cosmic' || activeEvent?.fx === 'aurora';
}

function updateShootingStars(dt) {
  if (state.climate !== 'cosmic') {
    shootingStars.forEach(star => { star.visible = false; });
    return;
  }
  shootingStarTimer -= dt;
  if (shootingStarTimer <= 0) {
    const star = shootingStars.find(candidate => !candidate.visible);
    if (star) {
      star.visible = true;
      star.userData.life = 1.4;
      star.position.set(
        player.position.x + (Math.random() - 0.5) * 90,
        45 + Math.random() * 50,
        player.position.z - 80 - Math.random() * 240
      );
    }
    shootingStarTimer = 1.7;
  }
  for (const star of shootingStars) {
    if (!star.visible) continue;
    star.position.x += 30 * dt;
    star.position.y -= 16 * dt;
    star.userData.life -= dt;
    if (star.userData.life <= 0) star.visible = false;
  }
}

function updateClimate(dt) {
  climateCycleTimer += dt;
  let incomeChanged = false;
  if (state.climateRemaining > 0) {
    state.climateRemaining = Math.max(0, state.climateRemaining - dt);
    if (state.climateRemaining === 0) {
      state.climate = 'clear';
      applyClimateVisual();
      incomeChanged = true;
      showAnnouncement('☀️ El evento climático ha terminado');
    }
  }
  if (climateCycleTimer >= 1800) {
    climateCycleTimer -= 1800;
    state.climateCycle++;
    state.climate = state.climateCycle % 2 === 1 ? 'cosmic' : 'solar';
    state.climateRemaining = 180;
    applyClimateVisual();
    incomeChanged = true;
    showAnnouncement(state.climate === 'cosmic'
      ? '🌠 ¡Lluvia de Estrellas! Suerte x2 y mutación Cósmica'
      : '🌅 ¡Hora Dorada! Ganancias x2 y mutación Solar');
    playCinematicFanfare();
  }

  updateHourlyAdminEvent();

  if (state.liveEvent && state.liveEventRemaining > 0) {
    state.liveEventRemaining -= dt;
    if (state.liveEventRemaining <= 0) endLiveEvent();
  } else if (!state.liveEvent) {
    liveEventNextTimer -= dt;
    if (liveEventNextTimer <= 0) {
      const event = LIVE_EVENTS[Math.floor(Math.random() * LIVE_EVENTS.length)];
      startLiveEvent(event.id);
    }
  }

  const status = document.getElementById('climate-status');
  if (status) {
    const activeEvent = getActiveLiveEvent();
    if (activeEvent) {
      status.textContent = activeEvent.emoji;
    } else {
      const emoji = state.climate === 'cosmic' ? '☄️' : state.climate === 'solar' ? '🌟' : '☀️';
      status.textContent = state.climateRemaining > 0 ? emoji : `${emoji} ...`;
    }
  }
  if (incomeChanged) {
    updatePassiveIncome();
    updateHUD();
    saveProgress();
  }
}

function getUtcHourKey(date) {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}-${String(date.getUTCDate()).padStart(2, '0')}T${String(date.getUTCHours()).padStart(2, '0')}`;
}

function updateHourlyAdminEvent() {
  const now = new Date();
  if (now.getUTCMinutes() > 4) return;
  const hourKey = getUtcHourKey(now);
  if (hourKey === lastHourlyEventKey) return;
  lastHourlyEventKey = hourKey;
  startLiveEvent(LIVE_EVENTS[now.getUTCHours() % LIVE_EVENTS.length].id);
}

// ============================================================
// EVENTOS EN VIVO: ciclo de vida y efectos 3D
// ============================================================
let liveEventFXGroup = null;
let liveEventParticles = [];
let liveEventBolts = [];
let liveEventBoltTimer = 0;

function startLiveEvent(id, options = {}) {
  const event = LIVE_EVENTS.find(candidate => candidate.id === id);
  if (!event) return false;
  const duration = Number.isFinite(options.duration) && options.duration > 0 ? options.duration : event.duration;
  state.liveEvent = event.id;
  state.liveEventRemaining = duration;
  spawnLiveEventFX(event);
  applyClimateVisual();
  updatePassiveIncome();
  updateHUD();
  showAnnouncement(`${event.emoji} ¡${event.name}! ${describeLiveEventEffects(event)} · ${Math.ceil(duration)}s`);
  if (!options.silent) playCinematicFanfare();
  saveProgress();
  return true;
}

function endLiveEvent(showMessage = true) {
  if (!state.liveEvent) return;
  state.liveEvent = null;
  state.liveEventRemaining = 0;
  clearLiveEventFX();
  liveEventNextTimer = 150 + Math.random() * 120;
  applyClimateVisual();
  updatePassiveIncome();
  updateHUD();
  saveProgress();
  if (showMessage) showAnnouncement('☀️ El evento en vivo ha terminado');
}

function disposeLiveEventObject(object) {
  object.traverse(child => {
    child.geometry?.dispose();
    const material = child.material;
    if (Array.isArray(material)) material.forEach(entry => entry.dispose?.());
    else material?.dispose?.();
  });
}

function clearLiveEventFX() {
  if (liveEventFXGroup) {
    scene.remove(liveEventFXGroup);
    disposeLiveEventObject(liveEventFXGroup);
    liveEventFXGroup = null;
  }
  liveEventParticles = [];
  liveEventBolts = [];
}

function liveEventParticleBounds(fx) {
  if (fx === 'diamonds') return { minX: -24, maxX: 24, minZ: -14, maxZ: 6 };
  return { minX: -140, maxX: 140, minZ: -740, maxZ: 96 };
}

function spawnLiveEventFX(event) {
  clearLiveEventFX();
  liveEventFXGroup = new THREE.Group();
  liveEventParticles = [];
  liveEventBolts = [];
  const bounds = liveEventParticleBounds(event.fx);
  const spawnParticle = (mesh, speed, spin) => {
    mesh.position.set(
      bounds.minX + Math.random() * (bounds.maxX - bounds.minX),
      18 + Math.random() * 34,
      bounds.minZ + Math.random() * (bounds.maxZ - bounds.minZ)
    );
    mesh.userData.speed = speed;
    mesh.userData.spin = spin ?? (Math.random() - 0.5) * 2.4;
    mesh.userData.bounds = bounds;
    liveEventParticles.push(mesh);
    liveEventFXGroup.add(mesh);
  };
  if (event.fx === 'tacos') {
    for (let i = 0; i < 34; i++) {
      const taco = new THREE.Group();
      const shell = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.22, 8, 14, Math.PI), new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.6 }));
      const filling = new THREE.Mesh(new THREE.SphereGeometry(0.34, 8, 8), new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.7 }));
      filling.scale.set(1, 0.55, 0.7);
      filling.position.y = 0.12;
      taco.add(shell, filling);
      taco.rotation.z = Math.PI;
      spawnParticle(taco, 6 + Math.random() * 7);
    }
  } else if (event.fx === 'golden') {
    for (let i = 0; i < 44; i++) {
      const spark = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.28 + Math.random() * 0.3, 0),
        new THREE.MeshBasicMaterial({ color: i % 3 ? 0xffd700 : 0xfef08a, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      spawnParticle(spark, 4 + Math.random() * 6);
    }
  } else if (event.fx === 'storm') {
    for (let i = 0; i < 16; i++) {
      const bolt = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.5, 30, 6, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xbfdbfe, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      bolt.position.set(bounds.minX + Math.random() * (bounds.maxX - bounds.minX), 15, bounds.minZ + Math.random() * (bounds.maxZ - bounds.minZ));
      bolt.userData.bounds = bounds;
      bolt.visible = false;
      liveEventBolts.push(bolt);
      liveEventFXGroup.add(bolt);
    }
    liveEventBoltTimer = 0.2;
  } else if (event.fx === 'meteors') {
    for (let i = 0; i < 26; i++) {
      const meteor = new THREE.Group();
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.6 + Math.random() * 0.7, 0), new THREE.MeshStandardMaterial({ color: 0xea580c, emissive: 0xf97316, emissiveIntensity: 1.4, roughness: 0.5 }));
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.35, 2.4, 8), new THREE.MeshBasicMaterial({ color: 0xfdba74, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false }));
      tail.rotation.x = Math.PI;
      tail.position.y = 1.6;
      meteor.add(rock, tail);
      spawnParticle(meteor, 16 + Math.random() * 12);
    }
  } else if (event.fx === 'aurora') {
    for (let i = 0; i < 5; i++) {
      const ribbon = new THREE.Mesh(
        new THREE.TorusGeometry(60 + i * 26, 4.5 + i, 8, 60, Math.PI),
        new THREE.MeshBasicMaterial({ color: [0xa855f7, 0x22d3ee, 0x34d399, 0xc084fc, 0x818cf8][i], transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
      );
      ribbon.position.set(0, 24 + i * 8, -240);
      ribbon.userData.spin = (i % 2 ? 1 : -1) * (0.02 + i * 0.008);
      liveEventParticles.push(ribbon);
      liveEventFXGroup.add(ribbon);
    }
  } else if (event.fx === 'diamonds') {
    for (let i = 0; i < 46; i++) {
      const gem = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.3 + Math.random() * 0.35, 0),
        new THREE.MeshStandardMaterial({ color: 0x67e8f9, emissive: 0x22d3ee, emissiveIntensity: 1.3, roughness: 0.1, metalness: 0.6 })
      );
      spawnParticle(gem, 2.4 + Math.random() * 3.4);
    }
  } else if (event.fx === 'rainbow') {
    const rainbowColors = [0xef4444, 0xf97316, 0xfacc15, 0x22c55e, 0x38bdf8, 0x6366f1, 0xa855f7];
    rainbowColors.forEach((color, i) => {
      const arc = new THREE.Mesh(
        new THREE.TorusGeometry(34 + i * 3.4, 1.5, 8, 80, Math.PI),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
      );
      arc.position.set(0, 2, -60);
      liveEventFXGroup.add(arc);
    });
  } else if (event.fx === 'glitch') {
    for (let i = 0; i < 30; i++) {
      const cube = new THREE.Mesh(
        new THREE.BoxGeometry(0.7 + Math.random() * 1.1, 0.7 + Math.random() * 1.1, 0.7 + Math.random() * 1.1),
        new THREE.MeshBasicMaterial({ color: i % 2 ? 0x22c55e : 0xec4899, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      spawnParticle(cube, 3 + Math.random() * 5);
      cube.userData.flicker = true;
    }
  } else if (event.fx === 'eclipse') {
    const disc = new THREE.Mesh(new THREE.CircleGeometry(26, 40), new THREE.MeshBasicMaterial({ color: 0x020617 }));
    disc.position.set(sunDisc.position.x * 0.94, sunDisc.position.y * 0.94, sunDisc.position.z * 0.94);
    disc.lookAt(0, 0, 0);
    liveEventFXGroup.add(disc);
    const corona = new THREE.Mesh(new THREE.TorusGeometry(27.5, 1.6, 10, 48), new THREE.MeshBasicMaterial({ color: 0x7c3aed, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false }));
    corona.position.copy(disc.position);
    corona.lookAt(0, 0, 0);
    liveEventFXGroup.add(corona);
  } else if (event.fx === 'pizza') {
    for (let i = 0; i < 34; i++) {
      const slice = new THREE.Group();
      const base = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.1, 3), new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.6 }));
      const pepperoni = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 }));
      pepperoni.position.set(0.05, 0.25, 0.1);
      slice.add(base, pepperoni);
      spawnParticle(slice, 5 + Math.random() * 6);
    }
  }
  scene.add(liveEventFXGroup);
}

function updateLiveEventFX(dt) {
  if (!state.liveEvent || !liveEventFXGroup) return;
  for (const particle of liveEventParticles) {
    if (particle.userData.spin) particle.rotation.z += particle.userData.spin * dt;
    if (particle.userData.speed) {
      particle.position.y -= particle.userData.speed * dt;
      if (particle.position.y < 0.6) {
        const bounds = particle.userData.bounds;
        particle.position.y = 52 + Math.random() * 14;
        if (bounds) {
          particle.position.x = bounds.minX + Math.random() * (bounds.maxX - bounds.minX);
          particle.position.z = bounds.minZ + Math.random() * (bounds.maxZ - bounds.minZ);
        }
      }
    }
    if (particle.userData.flicker) particle.visible = Math.random() > 0.25;
  }
  if (liveEventBolts.length) {
    liveEventBoltTimer -= dt;
    if (liveEventBoltTimer <= 0) {
      liveEventBoltTimer = 0.35 + Math.random() * 0.5;
      for (const bolt of liveEventBolts) bolt.visible = false;
      const bolt = liveEventBolts[Math.floor(Math.random() * liveEventBolts.length)];
      if (bolt) {
        const bounds = bolt.userData.bounds;
        if (bounds) {
          bolt.position.x = bounds.minX + Math.random() * (bounds.maxX - bounds.minX);
          bolt.position.z = bounds.minZ + Math.random() * (bounds.maxZ - bounds.minZ);
        }
        bolt.visible = true;
        setTimeout(() => { bolt.visible = false; }, 140);
      }
    }
  }
}

// ============================================================
// AURA DE RENACIMIENTO
// ============================================================
function applyAura() {
  if (auraMesh) {
    player.remove(auraMesh);
    auraMesh.geometry.dispose();
    auraMesh.material.dispose();
    auraMesh = null;
  }
  if (state.rebirth > 0) {
    const color = REBIRTH_LEVELS[state.rebirth - 1].aura;
    auraMesh = new THREE.Mesh(
      new THREE.TorusGeometry(0.9, 0.12, 12, 32),
      new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1.5 })
    );
    auraMesh.rotation.x = Math.PI / 2;
    auraMesh.position.y = 0.12;
    player.add(auraMesh);
  }
}

// ============================================================
// MISIONES
// ============================================================
function makeQuest(type) {
  if (type === 'throws') return { type, level: 0, progress: 0, goal: 20, reward: 300, notified: false };
  if (type === 'stage') return { type, level: 0, progress: 0, goal: 5, reward: 500, notified: false };
  return { type, level: 0, progress: 0, goal: 2, reward: 800, notified: false };
}

function initQuests() {
  state.quests = [makeQuest('throws'), makeQuest('stage'), makeQuest('collection')];
}

function getQuest(type) {
  return state.quests.find(q => q.type === type) ?? null;
}

function questTitle(q) {
  if (q.type === 'throws') return '🎯 Lanzamientos';
  if (q.type === 'stage') return '🚀 Alcance en Pista';
  return '🧠 Colección';
}

function questDesc(q) {
  if (q.type === 'throws') return `Lanza ${q.goal} orbes en la Zona de Lanzamiento`;
  if (q.type === 'stage') return `Haz que un orbe caiga en la Etapa ${q.goal} o superior`;
  return `Consigue ${q.goal} Brainrots No Comunes o Raros`;
}

function questProgressText(q) {
  if (q.type === 'stage') return `${q.progress} / 1`;
  return `${q.progress} / ${q.goal}`;
}

function questReady(q) {
  return q.type === 'stage' ? q.progress >= 1 : q.progress >= q.goal;
}

function questRewardText(q) {
  if (q.type === 'stage') return `💰 ${q.reward.toLocaleString()} monedas + 🍀 Suerte x2 (60s)`;
  return `💰 ${q.reward.toLocaleString()} monedas`;
}

function incrementThrowsQuest() {
  const q = getQuest('throws');
  if (q && !questReady(q)) q.progress = Math.min(q.goal, q.progress + 1);
  checkQuestCompletionNotices();
}

function incrementCollectionQuest() {
  const q = getQuest('collection');
  if (q && !questReady(q)) q.progress = Math.min(q.goal, q.progress + 1);
  checkQuestCompletionNotices();
}

function checkQuestCompletionNotices() {
  let anyReady = false;
  for (const q of state.quests) {
    if (questReady(q)) {
      anyReady = true;
      if (!q.notified) {
        q.notified = true;
        showAnnouncement('📜 ¡Misión completada! Abre Misiones para reclamar');
      }
    }
  }
  const dot = document.getElementById('quest-notify');
  if (dot) dot.classList.toggle('hidden', !anyReady);
  const btn = document.getElementById('btn-quests');
  if (btn) btn.classList.toggle('active', anyReady);
}

function claimQuest(type) {
  const q = getQuest(type);
  if (!q || !questReady(q)) return;
  state.coins += q.reward;
  if (q.type === 'stage') {
    state.luckBoostUntil = performance.now() + 60000;
    showAnnouncement('🍀⚡ ¡Suerte x2 activada durante 60 segundos!');
  } else {
    showAnnouncement(`🎁 ¡Recompensa reclamada! +${q.reward.toLocaleString()} monedas`);
  }
  playTone(720, 'sine', 0.3);
  // Renovar misión con objetivo mayor
  q.level += 1;
  q.progress = 0;
  q.notified = false;
  if (q.type === 'throws') q.goal = 20 + q.level * 10;
  else if (q.type === 'stage') q.goal = 5 + q.level * 3;
  else q.goal = 2 + q.level;
  q.reward = Math.round(q.reward * 1.5);
  checkQuestCompletionNotices();
  renderQuests();
  updateHUD();
  saveProgress();
}

function renderQuests() {
  renderPlaytimeRewards();
  const list = document.getElementById('quests-list');
  if (!list) return;
  list.innerHTML = '';
  for (const q of state.quests) {
    const ready = questReady(q);
    const pct = q.type === 'stage' ? (q.progress >= 1 ? 100 : 0) : Math.min(100, (q.progress / q.goal) * 100);
    const card = document.createElement('div');
    card.className = `quest${ready ? ' ready' : ''}`;
    card.innerHTML = `
      <div class="quest-title">${questTitle(q)}</div>
      <div class="quest-desc">${questDesc(q)}</div>
      <div class="quest-progress-bg"><div class="quest-progress-fill" style="width:${pct}%"></div></div>
      <div class="quest-reward">Recompensa: ${questRewardText(q)} • Progreso ${questProgressText(q)}</div>
      <button class="claim-btn" ${ready ? '' : 'disabled'}>${ready ? '🎁 Reclamar Recompensa' : 'En progreso...'}</button>
    `;
    if (ready) card.querySelector('.claim-btn').onclick = () => claimQuest(q.type);
    list.appendChild(card);
  }
}

// ============================================================
// RENACIMIENTO
// ============================================================
const PLAYTIME_REWARDS = [
  { seconds: 120, coins: 250, label: '+250 💰' },
  { seconds: 300, coins: 1000, label: '+1,000 💰' },
  { seconds: 600, coins: 5000, label: '+5,000 💰 + 🍀 Suerte x2 (60s)', luck: true },
  { seconds: 1200, coins: 25000, label: '+25,000 💰' }
];

function renderPlaytimeRewards() {
  const container = document.getElementById('playtime-rewards');
  if (!container) return;
  container.innerHTML = '';
  for (const reward of PLAYTIME_REWARDS) {
    const claimed = state.playtimeRewards.has(reward.seconds);
    const entry = document.createElement('div');
    entry.className = `playtime-entry${claimed ? ' claimed' : ''}`;
    const remaining = Math.max(0, reward.seconds - state.playSeconds);
    const timeLabel = `${Math.floor(reward.seconds / 60)} min`;
    entry.innerHTML = `<span>${claimed ? '✅' : remaining === 0 ? '🎁' : '⏳'} ${timeLabel} — ${reward.label}</span><strong>${claimed ? 'Reclamada' : remaining === 0 ? 'Lista' : `${Math.ceil(remaining)}s`}</strong>`;
    container.appendChild(entry);
  }
}

function updatePlaytime(dt) {
  const previousSecond = Math.floor(state.playSeconds);
  state.playSeconds += dt;
  let changed = false;
  for (const reward of PLAYTIME_REWARDS) {
    if (state.playSeconds < reward.seconds || state.playtimeRewards.has(reward.seconds)) continue;
    state.playtimeRewards.add(reward.seconds);
    state.coins += reward.coins;
    if (reward.luck) state.luckBoostUntil = performance.now() + 60000;
    showAnnouncement(`⏱️ Recompensa de ${reward.seconds / 60} min: ${reward.label}`);
    playTone(740, 'sine', 0.35);
    changed = true;
  }
  if (changed) {
    updateHUD();
    saveProgress();
  }
  if (previousSecond !== Math.floor(state.playSeconds) &&
      !document.getElementById('modal-quests').classList.contains('hidden')) renderPlaytimeRewards();
}

function rebirthReqForNext() {
  if (state.rebirth >= MAX_REBIRTH) return null;
  return REBIRTH_LEVELS[state.rebirth];
}

function canAffordRebirth(req) {
  return state.coins >= req.cost && countBrainrot(req.brainrotId) >= 1;
}

function doRebirth() {
  const req = rebirthReqForNext();
  if (!req || !canAffordRebirth(req)) return;
  state.coins -= req.cost;
  removeOneBrainrot(req.brainrotId);
  state.rebirth += 1;
  applyAura();
  updatePassiveIncome();
  checkAchievements();
  playTone(880, 'sawtooth', 0.6);
  shakeTime = 0.6;
  showAnnouncement(`⚡ ¡RENACIMIENTO #${state.rebirth} COMPLETADO! Multiplicador Permanente x${req.mult} ⚡`);
  renderRebirth();
  updateHUD();
  saveProgress();
}

function renderRebirth() {
  const body = document.getElementById('rebirth-body');
  if (!body) return;
  body.innerHTML = '';

  const currentMult = permMult();
  const next = rebirthReqForNext();

  const summary = document.createElement('div');
  summary.className = 'rb-level current';
  const nextMultText = next ? ` → x${next.mult}` : '';
  summary.innerHTML = `
    <div class="rb-title">Renacimiento ${state.rebirth} / ${MAX_REBIRTH}</div>
    <div class="rb-mult">Multiplicador actual: <b>x${currentMult.toFixed(1)}</b>${nextMultText}</div>
  `;
  body.appendChild(summary);

  if (!next) {
    const maxBtn = document.createElement('button');
    maxBtn.className = 'rb-btn rb-max';
    maxBtn.disabled = true;
    maxBtn.textContent = `👑 RENACIMIENTO MÁXIMO (${MAX_REBIRTH}/${MAX_REBIRTH})`;
    body.appendChild(maxBtn);
    renderGemReincarnation(body);
    return;
  }

  const coinsOk = state.coins >= next.cost;
  const haveBrainrot = countBrainrot(next.brainrotId);
  const brainrotOk = haveBrainrot >= 1;

  const block = document.createElement('div');
  block.className = 'rb-level';
  block.innerHTML = `
    <div class="rb-title">Renacimiento ${next.level} → Multiplicador x${next.mult}</div>
    <div class="rb-req ${coinsOk ? 'ok' : 'bad'}">
      <span>💰 Dinero requerido</span>
      <span>${coinsOk ? '✅' : '❌'} ${Math.min(state.coins, next.cost).toLocaleString()} / ${next.cost.toLocaleString()}</span>
    </div>
    <div class="rb-req ${brainrotOk ? 'ok' : 'bad'}">
      <span>🧠 Brainrot: 1x ${next.name}</span>
      <span>${brainrotOk ? '✅' : '❌'} Tienes: ${haveBrainrot}</span>
    </div>
  `;

  const btn = document.createElement('button');
  const ready = coinsOk && brainrotOk;
  btn.className = 'rb-btn';
  btn.disabled = !ready;
  if (ready) {
    btn.textContent = '🔄 ¡RENACER AHORA!';
    btn.onclick = doRebirth;
  } else {
    const missing = [];
    if (!coinsOk) missing.push('monedas');
    if (!brainrotOk) missing.push(next.name);
    btn.textContent = `🔒 Bloqueado — falta: ${missing.join(' y ')}`;
  }
  block.appendChild(btn);
  body.appendChild(block);

  renderGemReincarnation(body);
}

// ============================================================
// FUSIÓN 3 EN 1
// ============================================================
const fusionSelection = new Set();

function getFusionCandidates() {
  const inventoryItems = state.inventory.map((item, index) => ({ key: `inventory:${index}`, item, source: 'inventory', index }));
  const baseItems = myBaseSlots
    .map((slot, index) => slot.occupiedBy ? { key: `base:${index}`, item: slot.occupiedBy, source: 'base', index } : null)
    .filter(Boolean);
  return [...inventoryItems, ...baseItems];
}

function doFuseSelected() {
  const candidates = getFusionCandidates().filter(candidate => fusionSelection.has(candidate.key));
  if (candidates.length !== 3) return;
  const ingredients = candidates.map(candidate => candidate.item);
  const rarest = ingredients
    .map(item => itemBase(item))
    .filter(Boolean)
    .sort((a, b) => b.chance - a.chance)[0];
  if (!rarest) return;

  const fusedIncome = Math.floor(ingredients.reduce((sum, item) => sum + itemIncome(item), 0) * 0.90);
  const inventoryIndexes = candidates.filter(candidate => candidate.source === 'inventory').map(candidate => candidate.index);
  const baseIndexes = candidates.filter(candidate => candidate.source === 'base').map(candidate => candidate.index);
  for (const index of inventoryIndexes.sort((a, b) => b - a)) state.inventory.splice(index, 1);
  for (const index of baseIndexes) setSlotItem(myBaseSlots[index], null);
  const fusedItem = { id: rarest.id, fused: true, fusedIncome, golden: false, mutation: null };
  if (baseIndexes.length) setSlotItem(myBaseSlots[baseIndexes[0]], fusedItem);
  else state.inventory.push(fusedItem);
  fusionSelection.clear();
  updatePassiveIncome();
  playTone(760, 'sawtooth', 0.5);
  shakeTime = 0.4;
  showAnnouncement(`🔮 ¡FUSIÓN! ${rarest.name} genera ${fusedIncome.toLocaleString()} 💰/s`);
  renderFusion();
  renderInventory();
  updateHUD();
  saveProgress();
}

function renderFusion() {
  const grid = document.getElementById('fusion-grid');
  if (!grid) return;
  grid.replaceChildren();
  const candidates = getFusionCandidates();
  for (const key of [...fusionSelection]) {
    if (!candidates.some(candidate => candidate.key === key)) fusionSelection.delete(key);
  }
  if (candidates.length === 0) {
    grid.innerHTML = '<p class="modal-sub">No tienes Brainrots disponibles en el inventario o la Base.</p>';
  }
  candidates.forEach(candidate => {
    const { item } = candidate;
    const b = itemBase(item);
    if (!b) return;
    const card = document.createElement('label');
    card.className = `fusion-card${fusionSelection.has(candidate.key) ? ' selected' : ''}`;
    card.innerHTML = `
      <input type="checkbox" data-fusion-key="${candidate.key}" ${fusionSelection.has(candidate.key) ? 'checked' : ''}>
      <span style="color:${b.color};font-weight:900;">${b.tier}</span>
      <span style="font-weight:900;">${itemLabel(item)}</span>
      <span>${candidate.source === 'base' ? `Base · Pedestal ${candidate.index + 1}` : 'Inventario'}</span>
      <span>${itemTagSub(item)}</span>
      ${mutationBadge(item)}
    `;
    grid.appendChild(card);
  });
  const button = document.getElementById('btn-fuse-selected');
  if (button) {
    button.disabled = fusionSelection.size !== 3;
    button.textContent = fusionSelection.size === 3
      ? 'Fusionar 3 Brainrots → 1 [FUSIONADO]'
      : `Selecciona ${3 - fusionSelection.size} Brainrot${fusionSelection.size === 2 ? '' : 's'}`;
  }
}

document.getElementById('fusion-grid').addEventListener('change', event => {
  const input = event.target.closest('[data-fusion-key]');
  if (!input) return;
  const key = input.dataset.fusionKey;
  if (input.checked && fusionSelection.size < 3) fusionSelection.add(key);
  else fusionSelection.delete(key);
  renderFusion();
});
document.getElementById('btn-fuse-selected').addEventListener('click', doFuseSelected);

const mutationCosts = {
  'Común': 100,
  'No Común': 500,
  'Raro': 2500,
  'Épico': 10000,
  'Mítico': 40000,
  'Secreto': 150000
};

function renderMutationInventory() {
  const grid = document.getElementById('mutation-inventory');
  const status = document.getElementById('mutation-status');
  if (!grid) return;
  grid.replaceChildren();
  if (status) status.textContent = '';
  if (state.inventory.length === 0) {
    grid.innerHTML = '<p class="modal-sub">Necesitas un Brainrot en el inventario.</p>';
    return;
  }
  state.inventory.forEach((item, index) => {
    const b = itemBase(item);
    if (!b) return;
    const cost = mutationCosts[b.tier] ?? 100;
    const card = document.createElement('article');
    card.className = 'fusion-card';
    card.innerHTML = `
      <strong style="color:${b.color};">${itemLabel(item)}</strong>
      <span>${b.tier} · ${itemMutations(item).length ? `Mutaciones apiladas: ${itemMutations(item).length}` : 'Sin mutaciones'}</span>
      ${mutationBadge(item)}
      <button class="buy-btn" type="button" data-mutate-index="${index}" ${state.coins < cost ? 'disabled' : ''}>
        Probar ruleta · ${cost.toLocaleString()} 💰
      </button>
    `;
    grid.appendChild(card);
  });
}

document.getElementById('mutation-inventory').addEventListener('click', event => {
  const button = event.target.closest('[data-mutate-index]');
  if (!button) return;
  const index = Number(button.dataset.mutateIndex);
  const item = state.inventory[index];
  const b = item && itemBase(item);
  if (!item || !b) return;
  const cost = mutationCosts[b.tier] ?? 100;
  if (state.coins < cost) return;
  state.coins -= cost;
  let resultMessage;
  if (Math.random() < 0.6) {
    const pool = Object.keys(MUTATION_TYPES);
    const mutation = pool[Math.floor(Math.random() * pool.length)];
    const before = itemMutations(item);
    const updated = { ...item, mutations: [...before, mutation], mutation: before[0] ?? mutation };
    state.inventory[index] = updated;
    const type = MUTATION_TYPES[mutation];
    resultMessage = `✨ ¡Mutación #${before.length + 1} agregada: ${type.label} ${type.emoji}! (ingresos x${mutationIncomeMultiplier(updated).toFixed(2)})`;
  } else {
    resultMessage = '😞 La ruleta falló, pero conservas todas tus mutaciones.';
  }
  updateHUD();
  renderMutationInventory();
  document.getElementById('mutation-status').textContent = resultMessage;
  saveProgress();
});

function renderFusionIfOpen() {
  const modal = document.getElementById('modal-fusion');
  if (modal && !modal.classList.contains('hidden')) renderFusion();
}

// ============================================================
// INVENTARIO
// ============================================================
function sellItem(inventoryIndex) {
  const item = state.inventory[inventoryIndex];
  if (!item) return;
  const b = itemBase(item);
  const value = Math.round((b?.reward ?? 10) * (item.golden ? 3 : 1) * permMult() * achievementEarningsMultiplier());
  state.coins += value;
  state.inventory.splice(inventoryIndex, 1);
  playTone(520, 'sine', 0.15);
  renderInventory();
  updateHUD();
  saveProgress();
}

function placeFromInventory(inventoryIndex) {
  const item = state.inventory[inventoryIndex];
  if (!item) return;
  const slot = freeBaseSlot();
  if (!slot) {
    showAnnouncement('⚠️ Tu Base está llena (6/6). Libera un pedestal primero.');
    return;
  }
  state.inventory.splice(inventoryIndex, 1);
  setSlotItem(slot, item);
  updatePassiveIncome();
  renderInventory();
  updateHUD();
  saveProgress();
}

function sellFromBase(slotIndex) {
  const slot = myBaseSlots[slotIndex];
  if (!slot || !slot.occupiedBy) return;
  const item = slot.occupiedBy;
  const b = itemBase(item);
  state.coins += Math.round((b?.reward ?? 10) * (item.golden ? 3 : 1) * permMult() * achievementEarningsMultiplier());
  setSlotItem(slot, null);
  updatePassiveIncome();
  playTone(520, 'sine', 0.15);
  renderInventory();
  updateHUD();
  saveProgress();
}

function renderInventory() {
  const grid = document.getElementById('inventory-grid');
  if (!grid) return;
  refreshBaseSlotLocks();
  grid.innerHTML = '';

  const capLabel = document.getElementById('inv-cap-label');
  if (capLabel) capLabel.textContent = `(${state.inventory.length}/${state.maxInventory})`;

  // Brainrots en Base (vendibles)
  myBaseSlots.forEach((slot, idx) => {
    if (!slot.occupiedBy) return;
    const item = slot.occupiedBy;
    const b = itemBase(item);
    const card = document.createElement('div');
    card.className = `card unlocked${item.golden ? ' golden' : ''}`;
    card.innerHTML = `
      <div style="color:${b.color};font-weight:bold;">${b.tier} • Base</div>
      <div style="margin:6px 0;font-weight:900;">${itemLabel(item)}</div>
      <div style="font-size:0.85rem;color:#94a3b8;">+${Math.round(itemIncome(item)).toLocaleString()} 💰/s</div>
      ${item.golden ? '<span class="golden-badge">✨ DORADO</span>' : ''}
      ${mutationBadge(item)}
      <div class="card-actions"><button class="sell-btn">Vender</button></div>
    `;
    card.querySelector('.sell-btn').onclick = () => sellFromBase(idx);
    grid.appendChild(card);
  });

  // Brainrots en Inventario
  state.inventory.forEach((item, idx) => {
    const b = itemBase(item);
    const card = document.createElement('div');
    card.className = `card unlocked${item.golden ? ' golden' : ''}`;
    card.innerHTML = `
      <div style="color:${b.color};font-weight:bold;">${b.tier} • Mochila</div>
      <div style="margin:6px 0;font-weight:900;">${itemLabel(item)}</div>
      <div style="font-size:0.85rem;color:#94a3b8;">+${Math.round(itemIncome(item)).toLocaleString()} 💰/s</div>
      ${item.golden ? '<span class="golden-badge">✨ DORADO</span>' : ''}
      ${mutationBadge(item)}
      <div class="card-actions">
        <button class="sell-btn">Vender</button>
        <button class="place-btn">A Base</button>
      </div>
    `;
    card.querySelector('.sell-btn').onclick = () => sellItem(idx);
    card.querySelector('.place-btn').onclick = () => placeFromInventory(idx);
    grid.appendChild(card);
  });

  if (!grid.children.length) {
    grid.innerHTML = '<p class="modal-sub">Tu inventario está vacío.</p>';
  }

  const btn = document.getElementById('btn-inventory');
  const label = document.getElementById('inv-btn-text');
  if (label) label.textContent = `Inv (${state.inventory.length}/${state.maxInventory})`;
  else if (btn) btn.textContent = `🎒 Inv (${state.inventory.length}/${state.maxInventory})`;
}

function equipBestBrainrots() {
  const unlockedSlots = getUnlockedBaseSlots();
  const owned = [
    ...unlockedSlots.map(slot => slot.occupiedBy).filter(Boolean),
    ...state.inventory
  ].sort((a, b) => itemIncome(b) - itemIncome(a));
  const equipped = owned.slice(0, unlockedSlots.length);
  state.inventory = owned.slice(unlockedSlots.length);

  for (const slot of unlockedSlots) setSlotItem(slot, null);
  equipped.forEach((item, index) => setSlotItem(unlockedSlots[index], item));

  updatePassiveIncome();
  renderInventory();
  updateHUD();
  showAnnouncement(`⚡ ¡Tus ${unlockedSlots.length} mejores Brainrots han sido equipados en Tu Base!`);
  saveProgress();
}

// ============================================================
// HUD
// ============================================================
function updateDevStatus() {
  const status = document.getElementById('dev-active-status');
  if (!status) return;
  const now = performance.now();
  const active = [`🍀 Suerte total calculada: x${getAccountLuck().toFixed(1)}`];
  if (adminEventUntil > now) {
    const remaining = Math.ceil((adminEventUntil - now) / 1000);
    if (adminEventLuckMultiplier > 1) active.push(`Suerte x${adminEventLuckMultiplier} (${remaining}s)`);
    if (adminIncomeMultiplier > 1) active.push(`Hora Millonaria x${adminIncomeMultiplier} (${remaining}s)`);
    if (adminStrengthMultiplier > 1) active.push(`Fuerza x${adminStrengthMultiplier} (${remaining}s)`);
  }
  if (adminOrbRainUntil > now) active.push(`Lluvia de Orbes (${Math.ceil((adminOrbRainUntil - now) / 1000)}s)`);
  if (developerLuckUntil > now) active.push(`Suerte x${developerLuckMultiplier} (${Math.ceil((developerLuckUntil - now) / 1000)}s)`);
  if (state.luckBoostUntil > now) active.push(`Suerte x2 (${Math.ceil((state.luckBoostUntil - now) / 1000)}s)`);
  if (state.climateRemaining > 0) active.push(state.climate === 'cosmic' ? 'Lluvia de Estrellas' : state.climate === 'solar' ? 'Hora Dorada' : 'Evento climático');
  const liveEventActive = getActiveLiveEvent();
  if (liveEventActive) active.push(`${liveEventActive.emoji} ${liveEventActive.name} (${Math.ceil(state.liveEventRemaining)}s)`);
  const speed = adminSpeedMultiplier * (state.movementSpeedBoost ? 2 : 1);
  if (speed > 1) active.push(`Velocidad x${speed}`);
  if (adminLunarGravity) active.push('Gravedad Lunar');
  if (creatorAuraActive) active.push('Aura Arcoíris');
  if (adminAerialCamera) active.push('Cámara Aérea');
  status.textContent = active.length ? active.join(' · ') : 'Sin eventos ni poderes activos.';
}

function updateHourlyEventCountdown() {
  const countdown = document.getElementById('hourly-event-countdown');
  if (!countdown) return;
  const now = new Date();
  const hourStart = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), now.getUTCHours());
  const currentHourKey = getUtcHourKey(now);
  const eventTime = now.getUTCMinutes() <= 4 && currentHourKey !== lastHourlyEventKey
    ? hourStart
    : hourStart + 60 * 60 * 1000;
  const secondsRemaining = Math.max(0, Math.ceil((eventTime - now.getTime()) / 1000));
  const hours = Math.floor(secondsRemaining / 3600);
  const minutes = Math.floor((secondsRemaining % 3600) / 60);
  const seconds = secondsRemaining % 60;
  countdown.textContent = `🕒 Evento UTC: ${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function updateHUD() {
  refreshBaseSlotLocks();
  const coinsEl = document.getElementById('coins');
  if (coinsEl) coinsEl.textContent = Math.floor(state.coins).toLocaleString();
  const coinsCounter = document.getElementById('coins-counter');
  if (coinsCounter) coinsCounter.textContent = formatCompact(state.coins);
  const strengthCounter = document.getElementById('strength-counter');
  if (strengthCounter) strengthCounter.textContent = Math.floor(state.strength).toLocaleString();
  const gemsCounter = document.getElementById('gems-counter');
  if (gemsCounter) gemsCounter.textContent = Math.floor(state.gems).toLocaleString();
  const roomStatus = document.getElementById('room-status');
  if (roomStatus) {
    const roomCount = Math.min(DEV_ROOM_CAP, 1 + remotePlayers.size);
    roomStatus.textContent = remotePlayers.size > 0
      ? `👥 Sala: ${roomCount}/${DEV_ROOM_CAP} · en línea`
      : `👥 Sala: 1/${DEV_ROOM_CAP} · solo jugador local`;
    roomStatus.title = remotePlayers.size > 0
      ? 'Relevo multijugador dev activo (/ws-dev).'
      : 'Sin jugadores remotos conectados por el relevo dev (/ws-dev).';
  }
  updateHourlyEventCountdown();

  const shopCap = document.getElementById('shop-inv-cap');
  if (shopCap) shopCap.textContent = String(state.maxInventory);
  const buyInvBtn = document.getElementById('buy-inventory');
  if (buyInvBtn) {
    if (state.maxInventory >= MAX_INVENTORY_CAP) {
      buyInvBtn.textContent = 'MÁX';
      buyInvBtn.disabled = true;
    } else {
      buyInvBtn.textContent = `${state.inventoryCost.toLocaleString()} 💰`;
      buyInvBtn.disabled = state.coins < state.inventoryCost;
    }
  }

  if (!document.getElementById('modal-weights')?.classList.contains('hidden')) renderWeightsShop();
  const buyLuckBtn = document.getElementById('buy-luck');
  if (buyLuckBtn) {
    buyLuckBtn.textContent = `${state.luckCost.toLocaleString()} 💰 (+0.5x)`;
    buyLuckBtn.disabled = state.coins < state.luckCost;
  }

  const btn = document.getElementById('btn-inventory');
  const invLabel = document.getElementById('inv-btn-text');
  if (invLabel) invLabel.textContent = `Inv (${state.inventory.length}/${state.maxInventory})`;
  else if (btn) btn.textContent = `🎒 Inv (${state.inventory.length}/${state.maxInventory})`;
  const autoLabel = document.getElementById('auto-btn-text');
  if (autoLabel) autoLabel.textContent = `Auto: ${state.autoThrow ? 'ON' : 'OFF'}`;
  document.getElementById('btn-auto')?.classList.toggle('active', state.autoThrow);

  updateStatsHUD();
  updateLuckBoostPill();
  if (!document.getElementById('modal-stats')?.classList.contains('hidden')) renderAchievements();
  updateDevStatus();
}

function updateStatsHUD() {
  const powerLevel = document.getElementById('stats-power-level');
  if (!powerLevel) return;
  powerLevel.textContent = `Fuerza ${Math.floor(state.strength).toLocaleString()} • Pesa Nv. ${state.weightTier}`;

  const progress = document.getElementById('stats-power-progress');
  const progressLabel = document.getElementById('stats-power-progress-label');
  const progressPercent = Math.round((gymTrainTimer ?? 0) * 100);
  if (progress) progress.style.width = `${progressPercent}%`;
  if (progressLabel) {
    const weight = WEIGHT_TIERS[state.weightTier - 1];
    progressLabel.textContent = isTraining
      ? `+${weight.gain} Fuerza/s • Entrenando: ${progressPercent}%`
      : 'Párate en una zona de pesa para entrenar';
  }

  const maxStage = document.getElementById('stats-max-stage');
  if (maxStage) maxStage.textContent = `Etapa ${getMaxStageReach().toFixed(2)} / ${STAGE_COUNT}`;
  const totalLuck = document.getElementById('stats-total-luck');
  if (totalLuck) totalLuck.textContent = `${getAccountLuck().toFixed(1)}x`;
  const rebirth = document.getElementById('stats-rebirth');
  if (rebirth) rebirth.textContent = `${state.rebirth} / ${MAX_REBIRTH}`;
  const rebirthMult = document.getElementById('stats-rebirth-mult');
  if (rebirthMult) rebirthMult.textContent = `Multiplicador Permanente x${permMult().toFixed(1)}`;
  const income = document.getElementById('stats-passive-income');
  if (income) income.textContent = `+${Math.round(state.passiveIncome * adminIncomeMultiplier).toLocaleString()} 💰/s`;
  const collection = document.getElementById('stats-collection');
  if (collection) collection.textContent = `${state.unlocked.size} / ${BRAINROTS.length}`;
  const best = document.getElementById('best-rarity');
  if (best) {
    const bestBrainrot = BRAINROTS.find(brainrot => brainrot.chance === state.bestChance);
    best.textContent = bestBrainrot ? `${bestBrainrot.name} — 1 entre ${bestBrainrot.chance.toLocaleString()}` : 'Ninguno';
  }
  const indexCount = document.getElementById('index-count');
  if (indexCount) indexCount.textContent = `${state.unlocked.size} / ${BRAINROTS.length}`;
  const bestRoll = document.getElementById('stats-best-roll');
  if (bestRoll) bestRoll.textContent = state.bestRollOdds > 0 ? `1 entre ${state.bestRollOdds.toLocaleString()}` : 'Sin tiradas aún';
  const accountValue = calculateAccountValue();
  const accountValueEl = document.getElementById('stats-account-value');
  if (accountValueEl) accountValueEl.textContent = `${formatCompact(accountValue)} 💰`;
  const accountRankEl = document.getElementById('stats-account-rank');
  if (accountRankEl) accountRankEl.textContent = `Rango: ${getAccountRank(accountValue).name}`;
}

function updateLuckBoostPill() {
  const pill = document.getElementById('luck-boost-pill');
  const timeEl = document.getElementById('luck-boost-time');
  const remain = state.luckBoostUntil - performance.now();
  if (remain > 0 && pill && timeEl) {
    pill.classList.remove('hidden');
    timeEl.textContent = `${Math.ceil(remain / 1000)}s`;
  } else if (pill) {
    pill.classList.add('hidden');
  }
}

function renderWeightsShop() {
  const list = document.getElementById('weights-list');
  if (!list) return;
  list.replaceChildren(...WEIGHT_TIERS.map(weight => {
    const row = document.createElement('div');
    const unlocked = weight.tier <= state.maxWeightTier;
    const equipped = weight.tier === state.weightTier;
    row.className = `shop-item weight-tier-row${equipped ? ' equipped' : ''}`;
    const detail = document.createElement('div');
    const name = document.createElement('strong');
    name.textContent = `${weight.name}${equipped ? ' · EQUIPADA' : ''}`;
    const description = document.createElement('p');
    description.textContent = `+${weight.gain} Fuerza/seg${weight.tier === 1 ? ' · Gratis' : ` · ${weight.cost.toLocaleString()} Monedas`}`;
    detail.append(name, description);
    const button = document.createElement('button');
    button.className = 'buy-btn';
    button.dataset.weightTier = String(weight.tier);
    button.textContent = equipped ? 'Equipado' : unlocked ? 'Equipar' : weight.tier === state.maxWeightTier + 1 ? `Comprar · ${weight.cost.toLocaleString()} 💰` : 'Bloqueada';
    button.disabled = equipped || (!unlocked && (weight.tier !== state.maxWeightTier + 1 || state.coins < weight.cost));
    row.append(detail, button);
    return row;
  }));
}

// ============================================================
// MODALES / BOTONES
// ============================================================
function closeModal(modal) {
  modal.classList.add('hidden');
  if (modal.id === 'modal-tutorial' && !state.tutorialDone) {
    state.tutorialDone = true;
    saveProgress();
  }
  showBoxityScreen('gameplay');
}

function openModal(id) {
  if (id === 'modal-trade' && !hasRealTradePartner) return;
  exitMouseLook();
  document.querySelectorAll('.modal').forEach(modal => modal.classList.add('hidden'));
  document.getElementById(id)?.classList.remove('hidden');
  if (id === 'modal-shop') renderGemShop(document.getElementById('gem-shop-container'));
  showBoxityScreen('panel');
}

function toggleModalById(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  const shouldOpen = modal.classList.contains('hidden');
  document.querySelectorAll('.modal').forEach(item => item.classList.add('hidden'));
  if (!shouldOpen) {
    showBoxityScreen('gameplay');
    return;
  }

  openModal(id);
  if (id === 'modal-inventory') renderInventory();
  else if (id === 'modal-index') renderIndex();
  else if (id === 'modal-fusion') renderFusion();
  else if (id === 'modal-rebirth') renderRebirth();
  else if (id === 'modal-quests') renderQuests();
  else if (id === 'modal-stats' || id === 'modal-shop') updateHUD();
  else if (id === 'modal-weights') renderWeightsShop();
}

function renderIndex() {
  const grid = document.getElementById('index-grid');
  const count = document.getElementById('index-count');
  if (count) count.textContent = `${state.unlocked.size} / ${BRAINROTS.length}`;
  const tierList = document.getElementById('tier-bonus-list');
  if (tierList) {
    const tierLabels = {
      'Común': 'Comunes', 'No Común': 'No Comunes', 'Raro': 'Raros',
      'Épico': 'Épicos', 'Mítico': 'Míticos', 'Secreto': 'Secretos'
    };
    const tiers = [...new Set(BRAINROTS.map(brainrot => brainrot.tier))].map(tier => [
      tier,
      BRAINROTS.filter(brainrot => brainrot.tier === tier).length,
      tierLabels[tier] ?? tier
    ]);
    tierList.innerHTML = '';
    for (const [tier, total, label] of tiers) {
      const collected = BRAINROTS.filter(brainrot => brainrot.tier === tier && state.unlocked.has(brainrot.id)).length;
      const completed = collected === total;
      const row = document.createElement('div');
      row.className = `tier-progress${completed ? ' complete' : ''}`;
      row.innerHTML = `<span>${label} ${collected}/${total}</span><strong>${completed ? '✅ +10% Suerte permanente' : '🍀 +10% al completar'}</strong>`;
      tierList.appendChild(row);
    }
  }
  grid.innerHTML = '';
  for (const b of BRAINROTS) {
    const isUnlocked = state.unlocked.has(b.id);
    const card = document.createElement('div');
    card.className = `card ${isUnlocked ? 'unlocked' : 'locked'}`;
    card.innerHTML = `
      <div style="color:${b.color};font-weight:bold;">${b.tier}</div>
      <div style="margin:6px 0;font-weight:900;">${isUnlocked ? b.name : '???'}</div>
      <div style="font-size:0.85rem;color:#94a3b8;">1 entre ${b.chance.toLocaleString()}</div>
      ${isUnlocked ? '<button class="equip-btn">Equipar</button>' : ''}
    `;
    if (isUnlocked) card.querySelector('.equip-btn').onclick = () => equipBrainrot(b);
    grid.appendChild(card);
  }
}

function equipBrainrot(b) {
  if (equippedPetMesh) player.remove(equippedPetMesh);
  equippedPetMesh = createBrainrotMesh(b);
  equippedPetMesh.scale.set(0.55, 0.55, 0.55);
  equippedPetMesh.position.set(-1.1, 2.0, 0.8);
  player.add(equippedPetMesh);
  document.getElementById('modal-index').classList.add('hidden');
  showBoxityScreen('gameplay');
}

// ============================================================
// EVENTOS DE UI
// ============================================================
function beginThrowCharge() {
  if (!isInLaunchZone()) {
    showLaunchZoneWarning();
    return;
  }
  if (blockThrowIfStorageFull() || isRollBusy || activeOrbs.length > 0) return;
  if (charging) return;
  charging = true;
  chargePower = 0;
  chargeDir = 1;
  updateChargeUI(chargePower);
}

window.addEventListener('mousedown', e => {
  if (suppressNextMouseThrow) {
    e.preventDefault();
    return;
  }
  if (e.button !== 0 || !(e.target instanceof Element) || e.target.closest('button, .modal')) return;
  beginThrowCharge();
});

window.addEventListener('mouseup', e => {
  if (e.button !== 0 || !charging) return;
  charging = false;
  throwOrbs(chargePower);
  updateChargeUI(0);
});

window.addEventListener('contextmenu', e => e.preventDefault());

const touchDirections = {
  up: 'KeyW',
  left: 'KeyA',
  down: 'KeyS',
  right: 'KeyD'
};
document.querySelectorAll('.touch-direction').forEach(button => {
  const code = touchDirections[button.dataset.direction];
  button.addEventListener('pointerdown', event => {
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    keys[code] = true;
  });
  const stop = event => {
    event.preventDefault();
    keys[code] = false;
  };
  button.addEventListener('pointerup', stop);
  button.addEventListener('pointercancel', stop);
  button.addEventListener('lostpointercapture', () => { keys[code] = false; });
});

const touchThrow = document.getElementById('touch-throw');
touchThrow.addEventListener('pointerdown', event => {
  event.preventDefault();
  touchThrow.setPointerCapture(event.pointerId);
  beginThrowCharge();
});
function releaseTouchThrow(event) {
  if (!charging) return;
  event.preventDefault();
  charging = false;
  throwOrbs(chargePower);
  updateChargeUI(0);
}
touchThrow.addEventListener('pointerup', releaseTouchThrow);
touchThrow.addEventListener('pointercancel', releaseTouchThrow);

document.getElementById('btn-auto').onclick = () => {
  state.autoThrow = !state.autoThrow;
  updateHUD();
};

document.getElementById('btn-index').onclick = () => {
  renderIndex();
  openModal('modal-index');
};

document.getElementById('btn-shop').onclick = () => {
  updateHUD();
  openModal('modal-shop');
};

document.getElementById('btn-weights').onclick = () => {
  renderWeightsShop();
  openModal('modal-weights');
};

document.getElementById('btn-inventory').onclick = () => {
  renderInventory();
  openModal('modal-inventory');
};

document.getElementById('btn-rebirth').onclick = () => {
  renderRebirth();
  openModal('modal-rebirth');
};

document.getElementById('btn-fusion').onclick = () => {
  renderFusion();
  openModal('modal-fusion');
};

document.getElementById('btn-quests').onclick = () => {
  renderQuests();
  openModal('modal-quests');
};

document.getElementById('btn-stats').onclick = () => {
  updateHUD();
  openModal('modal-stats');
};

document.getElementById('btn-equip-best').onclick = equipBestBrainrots;
document.getElementById('btn-reset-progress').onclick = () => {
  if (!window.confirm('¿Reiniciar todo el progreso guardado? Esta acción no se puede deshacer.')) return;
  try {
    localStorage.removeItem(SAVE_KEY);
    window.location.reload();
  } catch (error) {
    console.error('[Save] Could not reset saved progress:', error);
    window.alert('No se pudo borrar el progreso guardado. Revisa la configuración del navegador.');
  }
};
document.getElementById('btn-dev-toggle').addEventListener('click', () => {
  if (!developerAuthenticated) return;
  const modal = document.getElementById('modal-dev');
  if (modal.classList.contains('hidden')) {
    renderDevBrainrotOptions();
    openModal('modal-dev');
  } else {
    closeModal(modal);
  }
});

const DEV_PASSWORD_SALT = 'lanza-orbes-dev-v1';
const DEV_PASSWORD_SHA256 = 'e667a9950b0b2c2398860ae185c0898b3678e07db4b90313f95b5bbb4bba7472';
let developerAuthenticated = false;
let devTypingBuffer = '';
let devTypingTimer = null;

async function sha256Hex(value) {
  if (!globalThis.crypto?.subtle) throw new Error('Web Crypto SHA-256 is unavailable in this browser context.');
  const digest = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, '0')).join('');
}

let adminStrengthMultiplier = 1;
let adminEventLuckMultiplier = 1;
let adminEventUntil = 0;
let adminOrbRainUntil = 0;
let adminOrbRainTimer = 0;
let adminSpeedMultiplier = 1;
let adminLunarGravity = false;
let adminTeleportOverride = false;
let adminAerialCamera = false;
let creatorAuraActive = false;
let creatorAuraMesh = null;
let broadcastTimer = null;
const ACTIVE_CODES_KEY = 'lanza-orbes-active-codes-v1';
let activeCodes = [];
try {
  const savedCodes = JSON.parse(localStorage.getItem(ACTIVE_CODES_KEY) || '[]');
  if (Array.isArray(savedCodes)) activeCodes = savedCodes.filter(code => typeof code.code === 'string' && Number.isFinite(code.maxUses) && Number.isFinite(code.used));
} catch (error) {
  console.warn('[Codes] Could not load active codes:', error);
}

function showAdminBroadcast(text, isGlobalAdminAbuse = false) {
  const banner = document.getElementById('admin-broadcast-banner');
  if (!banner) return;
  banner.textContent = text;
  banner.classList.toggle('global-admin-abuse', isGlobalAdminAbuse);
  banner.classList.remove('hidden');
  clearTimeout(broadcastTimer);
  broadcastTimer = setTimeout(() => banner.classList.add('hidden'), 6000);
  playTone(740, 'triangle', 0.3);
}

async function pollRemoteAdminAbuse() {
  try {
    const response = await fetch(`https://raw.githubusercontent.com/10027089-byte/lanza-orbes-para-brainrots/main/admin_abuse.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!response.ok) return;
    const data = await response.json();
    const event = LIVE_EVENTS.find(candidate => candidate.id === data.eventId);
    if (data.active !== true || !Number.isSafeInteger(data.id) || data.id === lastRemoteAdminAbuseId
      || typeof data.author !== 'string' || typeof data.message !== 'string' || !event) return;
    lastRemoteAdminAbuseId = data.id;
    showAdminBroadcast(`👑 [ADMIN ABUSE GLOBAL] ${data.author}: ${data.message}`, true);
    startLiveEvent(data.eventId, { duration: data.duration });
  } catch {}
}

function persistActiveCodes() {
  localStorage.setItem(ACTIVE_CODES_KEY, JSON.stringify(activeCodes));
}

function renderAdminCodes() {
  const list = document.getElementById('admin-code-list');
  if (!list) return;
  const labels = { coins100k: '+100,000 monedas', coins10m: '+10,000,000 monedas', luck10: 'Suerte x10 (60s)', secret: 'Brainrot Secreto Aleatorio' };
  list.replaceChildren(...activeCodes.map(code => {
    const row = document.createElement('div');
    row.className = 'admin-code-row';
    const text = document.createElement('span');
    const title = document.createElement('strong');
    title.textContent = code.code;
    const detail = document.createElement('small');
    detail.textContent = `${labels[code.reward] ?? 'Premio'} · ${code.used}/${code.maxUses} usos`;
    text.append(title, detail);
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'admin-code-delete';
    remove.dataset.deleteCode = code.code;
    remove.textContent = '🗑️';
    remove.setAttribute('aria-label', `Eliminar código ${code.code}`);
    row.append(text, remove);
    return row;
  }));
}

function createAdminCode() {
  const nameInput = document.getElementById('admin-code-name');
  const reward = document.getElementById('admin-code-reward')?.value;
  const uses = Number(document.getElementById('admin-code-uses')?.value);
  const code = (nameInput?.value || '').trim().toUpperCase().replace(/\s+/g, '');
  if (!code || !Number.isInteger(uses) || uses < 1 || uses > 100000 || activeCodes.some(item => item.code === code)) {
    showAnnouncement('⚠️ Código inválido, repetido o con usos fuera de rango.');
    return;
  }
  activeCodes.push({ code, reward, maxUses: uses, used: 0 });
  persistActiveCodes();
  renderAdminCodes();
  nameInput.value = '';
  showAnnouncement(`🎟️ Código ${code} activo y listo para canjear`);
}

function renderGiftCodes() {
  const container = document.getElementById('gift-codes-list');
  if (!container) return;
  container.replaceChildren(...GIFT_CODES.map(giftCode => {
    const redeemed = state.redeemedCodes.has(giftCode.id);
    const entry = document.createElement('div');
    entry.className = `gift-code-entry${redeemed ? ' redeemed' : ''}`;
    const label = document.createElement('span');
    label.textContent = `${redeemed ? '✅' : '🎁'} ${giftCode.icon} ${giftCode.id}`;
    const detail = document.createElement('small');
    detail.textContent = redeemed ? `Ya canjeado — ${giftCode.description}` : `${giftCode.description} · Escribe ${giftCode.id} arriba y pulsa Canjear`;
    entry.append(label, detail);
    return entry;
  }));
}

function redeemAdminCode() {
  const input = document.getElementById('redeem-code-input');
  const status = document.getElementById('redeem-code-status');
  const code = (input?.value || '').trim().toUpperCase().replace(/\s+/g, '');
  const entry = activeCodes.find(item => item.code === code);
  const setStatus = message => { if (status) status.textContent = message; };
  const giftCode = GIFT_CODES.find(item => item.id === code);
  if (giftCode) {
    if (state.redeemedCodes.has(giftCode.id)) {
      setStatus(`❌ Ya canjeaste el código ${giftCode.id}. No se puede canjear de nuevo.`);
      playTone(170, 'sawtooth', 0.2);
      return;
    }
    if (giftCode.rewards.coins) state.coins += giftCode.rewards.coins;
    if (giftCode.rewards.gems) state.gems += giftCode.rewards.gems;
    if (giftCode.rewards.luckBoostMinutes) {
      developerLuckMultiplier = 10;
      developerLuckUntil = performance.now() + giftCode.rewards.luckBoostMinutes * 60000;
    }
    state.redeemedCodes.add(giftCode.id);
    renderGiftCodes();
    updateHUD();
    checkAchievements();
    saveProgress();
    input.value = '';
    setStatus(`✅ Código ${giftCode.id} canjeado: ${giftCode.description}`);
    showAnnouncement(`🎁 Código ${giftCode.id} canjeado: ${giftCode.description}`);
    playTone(880, 'sine', 0.25);
    return;
  }
  if (!entry || entry.used >= entry.maxUses) {
    setStatus('Código inválido o sin usos disponibles.');
    playTone(170, 'sawtooth', 0.2);
    return;
  }
  if (entry.reward === 'secret' && !freeBaseSlot() && state.inventory.length >= state.maxInventory) {
    setStatus('Libera espacio en tu Base o Inventario antes de canjear.');
    return;
  }
  if (entry.reward === 'coins100k') state.coins += 100000;
  else if (entry.reward === 'coins10m') state.coins += 10000000;
  else if (entry.reward === 'luck10') {
    developerLuckMultiplier = 10;
    developerLuckUntil = performance.now() + 60000;
  } else if (entry.reward === 'secret') {
    const secret = BRAINROTS.filter(brainrot => brainrot.tier === 'Secreto');
    const brainrot = secret[Math.floor(Math.random() * secret.length)];
    obtainBrainrot(brainrot, null, false);
    state.unlocked.add(brainrot.id);
    state.bestChance = Math.max(state.bestChance, brainrot.chance);
    state.bestRollOdds = Math.max(state.bestRollOdds, brainrot.chance);
    updatePassiveIncome();
  }
  entry.used++;
  persistActiveCodes();
  renderAdminCodes();
  renderInventory();
  updateHUD();
  checkAchievements();
  saveProgress();
  input.value = '';
  setStatus(`Premio de ${entry.code} canjeado.`);
  showAnnouncement(`🎉 Código ${entry.code} canjeado`);
  playTone(880, 'sine', 0.25);
}

function wireAdminAbuse() {
  const tokenInput = document.getElementById('admin-abuse-gh-token');
  const messageInput = document.getElementById('admin-abuse-message');
  const eventSelect = document.getElementById('admin-abuse-event');
  const sendButton = document.getElementById('admin-abuse-global-send');
  const globalStatus = document.getElementById('admin-abuse-global-status');
  const setGlobalStatus = message => {
    if (globalStatus) globalStatus.textContent = message;
  };
  if (tokenInput) {
    try {
      tokenInput.value = localStorage.getItem('devGhToken') || '';
    } catch {
      setGlobalStatus('No se pudo leer el token guardado en este navegador.');
    }
    tokenInput.addEventListener('change', () => {
      try {
        const token = tokenInput.value.trim();
        if (token) localStorage.setItem('devGhToken', token);
        else localStorage.removeItem('devGhToken');
        setGlobalStatus('Token guardado en este navegador.');
      } catch {
        setGlobalStatus('No se pudo guardar el token en este navegador.');
      }
    });
  }
  sendButton?.addEventListener('click', async () => {
    if (!developerAuthenticated || !tokenInput || !messageInput || !eventSelect) return;
    const token = tokenInput.value.trim();
    const message = messageInput.value.trim();
    const eventId = eventSelect.value;
    if (!/^(ghp_[A-Za-z0-9]+|github_pat_[A-Za-z0-9_]+)$/.test(token)) {
      setGlobalStatus('Introduce un token GitHub ghp_... o github_pat_....');
      return;
    }
    if (!message) {
      setGlobalStatus('Escribe un mensaje para el Admin Abuse global.');
      return;
    }
    if (!LIVE_EVENTS.some(event => event.id === eventId)) {
      setGlobalStatus('Selecciona un evento global válido.');
      return;
    }
    sendButton.disabled = true;
    setGlobalStatus('⏳ Publicando el evento en main y v3…');
    try {
      localStorage.setItem('devGhToken', token);
      const apiUrl = 'https://api.github.com/repos/10027089-byte/lanza-orbes-para-brainrots/contents/admin_abuse.json';
      const branches = ['main', 'v3'];
      const headers = {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${token}`,
        'X-GitHub-Api-Version': '2022-11-28'
      };
      const branchStates = await Promise.all(branches.map(async branch => {
        const response = await fetch(`${apiUrl}?ref=${branch}`, { headers });
        if (response.status === 404) return { branch, sha: null, id: 0 };
        if (!response.ok) throw new Error(`${branch}: GitHub respondió HTTP ${response.status}.`);
        const file = await response.json();
        const binary = atob(file.content.replace(/\s/g, ''));
        const bytes = Uint8Array.from(binary, character => character.charCodeAt(0));
        const currentData = JSON.parse(new TextDecoder().decode(bytes));
        if (!Number.isSafeInteger(currentData.id)) throw new Error(`${branch}: admin_abuse.json tiene un id no válido.`);
        return { branch, sha: file.sha, id: currentData.id };
      }));
      const nextId = Math.max(0, ...branchStates.map(branch => branch.id)) + 1;
      if (!Number.isSafeInteger(nextId)) throw new Error('El id del evento global excedió el límite permitido.');
      const data = { id: nextId, active: true, author: 'Frosty55', message, eventId, duration: 120 };
      const encodedContent = btoa(Array.from(new TextEncoder().encode(`${JSON.stringify(data, null, 2)}\n`), byte => String.fromCharCode(byte)).join(''));
      const results = await Promise.allSettled(branchStates.map(async branchState => {
        const payload = {
          message: `🚀 Admin Abuse global #${nextId}`,
          content: encodedContent,
          branch: branchState.branch
        };
        if (branchState.sha) payload.sha = branchState.sha;
        const response = await fetch(apiUrl, {
          method: 'PUT',
          headers: { ...headers, 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (!response.ok) throw new Error(`${branchState.branch}: GitHub respondió HTTP ${response.status}.`);
      }));
      const failures = results.flatMap((result, index) => result.status === 'rejected'
        ? [`${branches[index]}: ${result.reason.message}`]
        : []);
      if (failures.length) throw new Error(failures.join(' '));
      setGlobalStatus('✅ ¡Admin Abuse enviado a todos los servers!');
      messageInput.value = '';
    } catch (error) {
      setGlobalStatus(`❌ No se pudo enviar el Admin Abuse global: ${error.message}`);
    } finally {
      sendButton.disabled = false;
    }
  });

  document.getElementById('admin-send-global')?.addEventListener('click', () => {
    const text = document.getElementById('admin-global-msg')?.value.trim() || '📢 Anuncio global';
    showAdminBroadcast(text);
  });
  document.querySelectorAll('[data-quick-broadcast]').forEach(button => button.addEventListener('click', () => showAdminBroadcast(button.dataset.quickBroadcast)));
  document.getElementById('admin-create-code')?.addEventListener('click', createAdminCode);
  document.getElementById('admin-code-list')?.addEventListener('click', event => {
    const button = event.target.closest('[data-delete-code]');
    if (!button) return;
    activeCodes = activeCodes.filter(code => code.code !== button.dataset.deleteCode);
    persistActiveCodes();
    renderAdminCodes();
  });
  document.getElementById('redeem-code-button')?.addEventListener('click', redeemAdminCode);
  document.getElementById('redeem-code-input')?.addEventListener('keydown', event => {
    if (event.key === 'Enter') redeemAdminCode();
  });

  const mutateAll = mode => {
    const mutateItem = item => {
      if (mode === 'random') {
        const variant = ['golden', ...Object.keys(MUTATION_TYPES)][Math.floor(Math.random() * (Object.keys(MUTATION_TYPES).length + 1))];
        if (variant === 'golden') return { ...item, golden: true, mutation: null, mutations: [] };
        return { ...item, golden: false, mutation: variant, mutations: [variant] };
      }
      if (mode === 'golden') return { ...item, golden: true, mutation: null, mutations: [] };
      return { ...item, golden: false, mutation: mode, mutations: [mode] };
    };
    for (const slot of myBaseSlots) if (slot.occupiedBy) setSlotItem(slot, mutateItem(slot.occupiedBy));
    state.inventory = state.inventory.map(mutateItem);
    renderInventory(); updatePassiveIncome(); updateHUD(); saveProgress();
  };
  document.getElementById('admin-mutate-golden')?.addEventListener('click', () => mutateAll('golden'));
  document.getElementById('admin-mutate-cosmic')?.addEventListener('click', () => mutateAll('cosmic'));
  document.getElementById('admin-mutate-solar')?.addEventListener('click', () => mutateAll('solar'));
  document.getElementById('admin-mutate-random')?.addEventListener('click', () => mutateAll('random'));
  renderAdminCodes();
}
wireAdminAbuse();
window.setInterval(() => { void pollRemoteAdminAbuse(); }, 8000);
function renderDevBrainrotOptions() {
  const select = document.getElementById('dev-brainrot-select');
  if (!select) return;
  select.replaceChildren(...BRAINROTS.map(brainrot => {
    const option = document.createElement('option');
    option.value = brainrot.id;
    option.textContent = `${brainrot.tier} — ${brainrot.name} (1 entre ${brainrot.chance.toLocaleString()})`;
    return option;
  }));
}

async function requestDeveloperAccess() {
  if (developerAuthenticated) {
    renderDevBrainrotOptions();
    openModal('modal-dev');
    return;
  }
  const password = window.prompt('Contraseña de desarrollador:');
  if (password === null) return;
  let digest;
  try {
    digest = await sha256Hex(`${password}:${DEV_PASSWORD_SALT}`);
  } catch (error) {
    console.error('[Dev panel] Could not verify the password hash:', error);
    window.alert('Este navegador no permite verificar la clave de desarrollador.');
    return;
  }
  if (digest !== DEV_PASSWORD_SHA256) {
    window.alert('Contraseña incorrecta.');
    return;
  }
  developerAuthenticated = true;
  document.getElementById('btn-dev-toggle').classList.remove('hidden');
  renderDevBrainrotOptions();
  openModal('modal-dev');
}

function setDeveloperClimate(climate) {
  endLiveEvent(false);
  state.climate = climate;
  state.climateRemaining = climate === 'clear' ? 0 : 180;
  applyClimateVisual();
  updatePassiveIncome();
  updateHUD();
  showAnnouncement(climate === 'cosmic'
    ? '🌠 Evento Cósmico activado: Suerte x2'
    : climate === 'solar'
      ? '🌅 Evento Solar activado: Ganancias x2'
      : '☀️ Día Despejado activado');
  saveProgress();
}

document.querySelectorAll('[data-dev-climate]').forEach(button => button.addEventListener('click', () => setDeveloperClimate(button.dataset.devClimate)));
document.querySelectorAll('[data-dev-live-event]').forEach(button => button.addEventListener('click', () => startLiveEvent(button.dataset.devLiveEvent)));
document.getElementById('dev-live-clear')?.addEventListener('click', () => {
  endLiveEvent(false);
  showAnnouncement('☀️ Despejado: eventos en vivo apagados.');
  updateHUD();
  saveProgress();
});
document.querySelectorAll('[data-dev-filter]').forEach(button => button.addEventListener('click', () => {
  const filter = button.dataset.devFilter;
  document.querySelectorAll('[data-dev-filter]').forEach(item => item.classList.toggle('active', item === button));
  document.querySelectorAll('[data-dev-section]').forEach(section => section.classList.toggle('hidden', filter !== 'all' && section.dataset.devSection !== filter));
}));

function activateAdminEvent(type) {
  const events = {
    income: { title: '💸 HORA MILLONARIA · GANANCIAS x5', income: 5 },
    strength: { title: '💪 GIMNASIO TURBO · FUERZA x10', strength: 10 },
  };
  if (type === 'orbs') {
    adminOrbRainUntil = performance.now() + 30000;
    adminOrbRainTimer = 0;
    showAdminBroadcast('🚀 LLUVIA DE ORBES AUTOMÁTICA · 30s');
    return;
  }
  const event = events[type];
  if (!event) return;
  adminEventLuckMultiplier = event.luck ?? 1;
  adminIncomeMultiplier = event.income ?? 1;
  adminStrengthMultiplier = event.strength ?? 1;
  adminEventUntil = performance.now() + 60000;
  showAdminBroadcast(event.title);
  updatePassiveIncome();
  updateHUD();
}

function updateAdminEvents(dt) {
  const now = performance.now();
  if (adminEventUntil && now >= adminEventUntil) {
    adminEventUntil = 0;
    adminEventLuckMultiplier = 1;
    adminIncomeMultiplier = 1;
    adminStrengthMultiplier = 1;
    updatePassiveIncome();
    updateHUD();
    showAnnouncement('☀️ El evento de administrador ha terminado');
  }
  if (adminOrbRainUntil > now) {
    adminOrbRainTimer -= dt;
    if (adminOrbRainTimer <= 0) {
      adminOrbRainTimer += 0.25;
      if (!isRollBusy && activeOrbs.length === 0 && !isStorageCompletelyFull()) throwOrbs(1, { adminFree: true });
    }
  } else if (adminOrbRainUntil) {
    adminOrbRainUntil = 0;
    showAnnouncement('🚀 La lluvia automática de orbes ha terminado');
  }
}

document.getElementById('dev-stop-buffs').addEventListener('click', () => {
  adminEventUntil = 0;
  adminEventLuckMultiplier = 1;
  adminIncomeMultiplier = 1;
  adminStrengthMultiplier = 1;
  adminOrbRainUntil = 0;
  adminOrbRainTimer = 0;
  developerLuckUntil = 0;
  developerLuckMultiplier = 1;
  state.luckBoostUntil = 0;
  state.movementSpeedBoost = false;
  adminSpeedMultiplier = 1;
  adminLunarGravity = false;
  const gravityToggle = document.querySelector('[data-admin-gravity]');
  if (gravityToggle) gravityToggle.textContent = '🌙 Gravedad Lunar (Súper Salto)';
  creatorAuraActive = false;
  if (creatorAuraMesh) creatorAuraMesh.visible = false;
  state.climate = 'clear';
  state.climateRemaining = 0;
  climateCycleTimer = 0;
  endLiveEvent(false);
  applyClimateVisual();
  updatePassiveIncome();
  updateHUD();
  saveProgress();
  showAnnouncement('⏹️ Todos los buffs y eventos fueron apagados.');
});

function grantSelectedBrainrots() {
  const brainrot = brainrotById[document.getElementById('dev-brainrot-select')?.value];
  if (!brainrot) return false;
  const variant = document.getElementById('dev-mutation-select')?.value || 'normal';
  const quantity = Number(document.getElementById('dev-quantity-select')?.value || 1);
  const mutation = MUTATION_TYPES[variant] ? variant : null;
  const golden = variant === 'golden';
  let added = false;
  for (let index = 0; index < quantity; index++) {
    if (state.inventory.length >= state.maxInventory) {
      showAnnouncement('🎒 Inventario lleno: libera espacio para invocar más.');
      break;
    }
    state.inventory.push({ id: brainrot.id, golden, mutation });
    added = true;
  }
  if (added) {
    state.unlocked.add(brainrot.id);
    state.bestChance = Math.max(state.bestChance, brainrot.chance);
    state.bestRollOdds = Math.max(state.bestRollOdds, brainrot.chance);
    updatePassiveIncome();
    checkAchievements();
    renderInventory();
    updateHUD();
    saveProgress();
  }
  return added;
}

document.querySelectorAll('[data-admin-event]').forEach(button => button.addEventListener('click', () => activateAdminEvent(button.dataset.adminEvent)));

document.getElementById('dev-apply-luck')?.addEventListener('click', () => {
  const level = Number(document.getElementById('dev-luck-select')?.value || 2);
  developerLuckMultiplier = level;
  developerLuckUntil = performance.now() + 60000;
  showAnnouncement(`🍀 Suerte Dev x${level} activada durante 60s.`);
  updateHUD(); saveProgress();
});
document.getElementById('dev-reset-luck')?.addEventListener('click', () => {
  developerLuckMultiplier = 1;
  developerLuckUntil = 0;
  showAnnouncement('🔄 Suerte Dev reseteada a x1 (tu progreso sigue intacto).');
  updateHUD(); saveProgress();
});

document.getElementById('dev-gems-plus10')?.addEventListener('click', () => {
  state.gems += 10;
  updateHUD(); saveProgress();
  showAnnouncement('💎 +10 Gemas añadidas para pruebas.');
});
document.getElementById('dev-gems-plus100')?.addEventListener('click', () => {
  state.gems += 100;
  updateHUD(); saveProgress();
  showAnnouncement('💎 +100 Gemas añadidas para pruebas.');
});
document.getElementById('dev-gems-zero')?.addEventListener('click', () => {
  state.gems = 0;
  updateHUD(); saveProgress();
  showAnnouncement('💠 Gemas reiniciadas a 0.');
});

function devGetMutationTarget() {
  const slot = myBaseSlots.find(base => base.occupiedBy);
  if (slot) return { item: slot.occupiedBy, slot, index: null };
  if (state.inventory[0]) return { item: state.inventory[0], slot: null, index: 0 };
  return null;
}
function devAddMutations(count) {
  const target = devGetMutationTarget();
  if (!target) {
    showAnnouncement('⚠️ Necesitas un Brainrot en la Base o el inventario.');
    return;
  }
  const totalBefore = itemMutations(target.item).length;
  addMutationsToItem(target.item, count);
  if (target.slot) setSlotItem(target.slot, target.item);
  updatePassiveIncome();
  renderInventory();
  const mutationModal = document.getElementById('modal-mutation');
  if (mutationModal && !mutationModal.classList.contains('hidden')) renderMutationInventory();
  updateHUD();
  saveProgress();
  showAnnouncement(`🧬 +${count} mutación${count === 1 ? '' : 'es'} apilada${count === 1 ? '' : 's'} (total: ${totalBefore + count}).`);
}
document.getElementById('dev-mutations-plus1')?.addEventListener('click', () => devAddMutations(1));
document.getElementById('dev-mutations-plus10')?.addEventListener('click', () => devAddMutations(10));

function equipDevPet(brainrot) {
  if (equippedPetMesh) player.remove(equippedPetMesh);
  equippedPetMesh = createBrainrotMesh(brainrot);
  equippedPetMesh.scale.set(0.55, 0.55, 0.55);
  equippedPetMesh.position.set(-1.1, 2.0, 0.8);
  player.add(equippedPetMesh);
  return brainrot;
}
document.getElementById('dev-pet-random')?.addEventListener('click', () => {
  const pet = BRAINROTS[Math.floor(Math.random() * BRAINROTS.length)];
  equipDevPet(pet);
  showAnnouncement(`🐾 Mascota aleatoria equipada: ${pet.name} (${pet.tier})`);
});
document.getElementById('dev-pet-secret')?.addEventListener('click', () => {
  const secrets = BRAINROTS.filter(brainrot => brainrot.tier === 'Secreto');
  const pet = secrets[Math.floor(Math.random() * secrets.length)];
  equipDevPet(pet);
  showAnnouncement(`👑 Mascota Secreto equipada: ${pet.name}`);
});
document.getElementById('dev-egg-open')?.addEventListener('click', () => {
  const pet = rollBrainrot(getAccountLuck());
  equipDevPet(pet);
  showAnnouncement(`🥚 Del huevo salió: ${pet.name} (${pet.tier}) · con tu suerte total`);
});
document.getElementById('dev-pet-remove')?.addEventListener('click', () => {
  if (equippedPetMesh) { player.remove(equippedPetMesh); equippedPetMesh = null; }
  showAnnouncement('🚫 Mascota quitada.');
});
const testStageSelect = document.getElementById('dev-test-stage');
for (let stage = 1; stage <= STAGE_COUNT; stage++) {
  const option = document.createElement('option');
  option.value = String(stage);
  option.textContent = `Etapa ${stage}${stage === STAGE_COUNT ? ' · Final' : ''}`;
  testStageSelect.appendChild(option);
}
document.getElementById('dev-test-stage-launch').addEventListener('click', () => {
  const stage = Number(testStageSelect.value);
  if (!Number.isInteger(stage) || stage < 1 || stage > STAGE_COUNT) {
    showAnnouncement('🎯 Selecciona una etapa antes de lanzar.');
    return;
  }
  if (isStorageCompletelyFull()) {
    showAnnouncement('🎒 Libera un espacio para probar recompensas de etapa.');
    return;
  }
  throwOrbs(1, { adminFree: true, targetStageOverride: stage });
});
document.getElementById('dev-add-custom-coins').addEventListener('click', () => {
  const amount = Math.floor(Number(document.getElementById('dev-custom-coins').value));
  if (!Number.isSafeInteger(amount) || amount < 0) {
    showAnnouncement('💰 Introduce una cantidad válida de monedas.');
    return;
  }
  state.coins += amount;
  updateHUD(); saveProgress();
});
document.getElementById('dev-reset-coins').addEventListener('click', () => {
  state.coins = 50;
  updateHUD(); saveProgress();
  showAnnouncement('🔄 Monedas reiniciadas a 50.');
});
document.getElementById('dev-coin-rain').addEventListener('click', () => {
  state.coins += 1000000;
  updateHUD(); saveProgress();
  showAdminBroadcast('🎉 LLUVIA DE MONEDAS · +1,000,000 💰');
});
document.querySelectorAll('[data-admin-strength]').forEach(button => button.addEventListener('click', () => {
  state.strength += Number(button.dataset.adminStrength);
  updateHUD(); saveProgress();
}));
const devMaxWeightButton = document.getElementById('dev-max-weight');
devMaxWeightButton.textContent = `🏋️ Equipar Pesa Nv. ${WEIGHT_TIERS.length} Máx`;
devMaxWeightButton.addEventListener('click', () => {
  const maxWeight = WEIGHT_TIERS[WEIGHT_TIERS.length - 1];
  state.weightTier = maxWeight.tier;
  state.maxWeightTier = maxWeight.tier;
  updateWeightAppearance(); updateHUD(); saveProgress();
});
document.getElementById('dev-spawn-brainrot').addEventListener('click', () => {
  const brainrot = brainrotById[document.getElementById('dev-brainrot-select').value];
  if (grantSelectedBrainrots() && brainrot) {
    const variant = document.getElementById('dev-mutation-select').value;
    showBrainrotPreview(new THREE.Vector3(player.position.x + 2.2, 0, player.position.z - 1.5), brainrot, variant === 'cosmic' || variant === 'solar' ? variant : null, variant === 'golden');
    showAnnouncement(`🛠️ Invocado: ${itemLabel({ id: brainrot.id, golden: variant === 'golden', mutation: variant === 'cosmic' || variant === 'solar' ? variant : null })}`);
  }
});
document.getElementById('admin-regen-inventory').addEventListener('click', () => {
  const top = BRAINROTS.filter(brainrot => ['Épico', 'Mítico', 'Secreto'].includes(brainrot.tier)).sort((a, b) => b.chance - a.chance);
  state.inventory = top.slice(0, state.maxInventory).map((brainrot, index) => ({ id: brainrot.id, golden: index % 2 === 0, mutation: index % 2 ? 'cosmic' : null }));
  state.inventory.forEach(item => state.unlocked.add(item.id));
  updatePassiveIncome(); renderInventory(); updateHUD(); saveProgress();
});
document.getElementById('admin-clear-inventory').addEventListener('click', () => {
  state.inventory = [];
  renderInventory(); updateHUD(); saveProgress();
});
document.getElementById('admin-unlock-index').addEventListener('click', () => {
  state.unlocked = new Set(BRAINROTS.map(brainrot => brainrot.id));
  state.bestChance = Math.max(...BRAINROTS.map(brainrot => brainrot.chance));
  checkAchievements(); renderIndex(); updateHUD(); saveProgress();
});
document.querySelectorAll('[data-admin-scale]').forEach(button => button.addEventListener('click', () => {
  player.scale.setScalar(Number(button.dataset.adminScale));
}));
document.querySelectorAll('[data-admin-speed]').forEach(button => button.addEventListener('click', () => {
  adminSpeedMultiplier = Number(button.dataset.adminSpeed);
  showAnnouncement(`⚡ Velocidad x${adminSpeedMultiplier} activada`);
}));
document.querySelector('[data-admin-gravity]')?.addEventListener('click', event => {
  adminLunarGravity = !adminLunarGravity;
  event.currentTarget.textContent = adminLunarGravity ? '🌙 Gravedad Lunar: ON' : '🌙 Gravedad Lunar (Súper Salto)';
});
document.querySelector('[data-admin-aura]')?.addEventListener('click', () => {
  creatorAuraActive = !creatorAuraActive;
  if (creatorAuraActive && !creatorAuraMesh) {
    creatorAuraMesh = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.09, 12, 36), new THREE.MeshStandardMaterial({ color: 0xff4d6d, emissive: 0xff4d6d, emissiveIntensity: 1.4 }));
    creatorAuraMesh.rotation.x = Math.PI / 2;
    creatorAuraMesh.position.y = 0.18;
    player.add(creatorAuraMesh);
  }
  if (creatorAuraMesh) creatorAuraMesh.visible = creatorAuraActive;
});
document.getElementById('dev-apply-pedestal-mutation').addEventListener('click', () => {
  const slot = myBaseSlots[Number(document.getElementById('dev-base-slot').value)];
  if (!slot?.occupiedBy) {
    showAnnouncement('🧬 Ese pedestal está vacío. Coloca un Brainrot primero.');
    return;
  }
  const variant = document.getElementById('dev-base-mutation').value;
  setSlotItem(slot, {
    ...slot.occupiedBy,
    golden: variant === 'golden',
    mutation: variant === 'cosmic' || variant === 'solar' ? variant : null
  });
  updatePassiveIncome(); updateHUD(); saveProgress();
  showAnnouncement(`✨ Mutación aplicada al Pedestal ${Number(document.getElementById('dev-base-slot').value) + 1}.`);
});
document.getElementById('dev-aerial-camera').addEventListener('click', event => {
  adminAerialCamera = !adminAerialCamera;
  event.currentTarget.textContent = `🎥 Cámara Aérea: ${adminAerialCamera ? 'ON' : 'OFF'}`;
  updateDevStatus();
});
document.querySelectorAll('[data-admin-teleport]').forEach(button => button.addEventListener('click', () => {
  const destinations = { plaza: [0, 0, 9], launch: [0, 0, -2], stage11: [0, 0, -161.5], stage20: [0, 0, -296.5] };
  const destination = destinations[button.dataset.adminTeleport];
  if (destination) { player.position.set(...destination); groundY = 0; playerVelY = 0; }
}));
document.getElementById('dev-add-rebirth')?.addEventListener('click', () => {
  if (state.rebirth < MAX_REBIRTH) state.rebirth++;
  applyAura(); updatePassiveIncome(); checkAchievements(); updateHUD(); saveProgress();
});
document.getElementById('admin-max-rebirth').addEventListener('click', () => {
  state.rebirth = MAX_REBIRTH; applyAura(); updatePassiveIncome(); checkAchievements(); updateHUD(); saveProgress();
});
document.getElementById('dev-complete-quests')?.addEventListener('click', () => {
  for (const quest of state.quests) { quest.progress = quest.type === 'stage' ? 1 : quest.goal; quest.notified = false; }
  checkQuestCompletionNotices(); renderQuests(); saveProgress();
});
document.getElementById('admin-complete-achievements').addEventListener('click', () => {
  state.achievements = new Set(ACHIEVEMENTS.map(achievement => achievement.id));
  renderAchievements(); updatePassiveIncome(); updateHUD(); saveProgress();
});
document.querySelectorAll('.vip-soon-btn').forEach(button => button.addEventListener('click', showVIPComingSoon));
document.getElementById('dev-vip-free')?.addEventListener('click', () => {
  grantVipFree();
  applyVipState();
  showAnnouncement('👑 VIP activado gratis (modo creador). +25% Fuerza y +25% Suerte permanente.');
  playCinematicFanfare();
  updateHUD();
  saveProgress();
});
document.getElementById('tutorial-finish-btn')?.addEventListener('click', () => {
  const modal = document.getElementById('modal-tutorial');
  if (modal) closeModal(modal);
});

document.querySelectorAll('.close-btn').forEach(btn => {
  btn.onclick = () => {
    const modal = document.getElementById(btn.dataset.close);
    if (modal) closeModal(modal);
  };
});

document.querySelectorAll('.modal').forEach(modal => {
  modal.addEventListener('click', event => {
    if (event.target === modal) closeModal(modal);
  });
});

window.addEventListener('keydown', e => {
  if (e.code === 'Escape') {
    e.preventDefault();
    exitMouseLook();
    if (e.repeat) return;
    const openModalElement = document.querySelector('.modal:not(.hidden)');
    if (openModalElement) closeModal(openModalElement);
    else openBoxityMenu();
    return;
  }
  if (e.code === 'AltLeft' || e.code === 'AltRight') exitMouseLook();
  if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) return;
  if (e.ctrlKey && e.shiftKey && e.code === 'KeyD') {
    e.preventDefault();
    void requestDeveloperAccess();
    return;
  }
  if (!document.querySelector('.modal:not(.hidden)') && !e.ctrlKey && !e.altKey && e.key.length === 1) {
    const candidate = `${devTypingBuffer}${e.key.toLowerCase()}`.slice(-3);
    devTypingBuffer = 'dev'.startsWith(candidate) ? candidate : e.key.toLowerCase() === 'd' ? 'd' : '';
    clearTimeout(devTypingTimer);
    devTypingTimer = setTimeout(() => { devTypingBuffer = ''; }, 900);
    if (devTypingBuffer === 'dev') {
      devTypingBuffer = '';
      e.preventDefault();
      keys[e.code] = false;
      void requestDeveloperAccess();
      return;
    }
    if (devTypingBuffer === 'de') {
      e.preventDefault();
      return;
    }
  }
  if (e.code === 'Space') {
    e.preventDefault();
    if (!e.repeat && !document.querySelector('.modal:not(.hidden)') && player.position.y <= groundY + 0.05 && playerVelY <= 0) {
      playerVelY = 13.5 * (adminLunarGravity ? 1.8 : 1);
      playTone(300, 'sine', 0.12);
    }
    return;
  }

  keys[e.code] = true;
  if (e.repeat) return;

  const modalShortcuts = {
    KeyI: 'modal-inventory',
    KeyB: 'modal-shop',
    KeyP: 'modal-weights',
    KeyK: 'modal-index',
    KeyF: 'modal-fusion',
    KeyR: 'modal-rebirth',
    KeyM: 'modal-quests',
    KeyC: 'modal-stats'
  };
  // Teclas Q / E: rotar la camara orbital; E tambien abre estaciones cercanas
  if (modalShortcuts[e.code]) {
    toggleModalById(modalShortcuts[e.code]);
  } else if (e.code === 'KeyE' && nearInteractStation) {
    nearInteractStation.action();
  } else if (e.code === 'KeyT') {
    state.autoThrow = !state.autoThrow;
    updateHUD();
  }
});

const plazaRaycaster = new THREE.Raycaster();
const plazaPointer = new THREE.Vector2();
renderer.domElement.addEventListener('pointerdown', event => {
  if (event.button > 0) return;
  const bounds = renderer.domElement.getBoundingClientRect();
  plazaPointer.set(
    ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
    -((event.clientY - bounds.top) / bounds.height) * 2 + 1
  );
  plazaRaycaster.setFromCamera(plazaPointer, camera);
  if (mutationMachineGroup) {
    const machineHit = plazaRaycaster.intersectObject(mutationMachineGroup, true)
      .some(hit => hit.object.userData.mutationMachine);
    if (machineHit) {
      suppressNextMouseThrow = true;
      setTimeout(() => { suppressNextMouseThrow = false; }, 120);
      renderMutationInventory();
      openModal('modal-mutation');
      return;
    }
  }
});

window.addEventListener('keyup', e => {
  keys[e.code] = false;
});

// ---- Camara orbital: arrastre con clic derecho o clic izquierdo (PC/touchpad) ----
let orbitDragging = false;
let orbitPointerId = null;
let orbitLastX = 0;
let orbitLastY = 0;
let leftOrbitPress = null;
let leftOrbitMoved = false;
const LEFT_DRAG_THRESHOLD = 5;

function rotateOrbit(dx, dy) {
  cameraYaw -= dx * 0.00225 * cameraSensitivity;
  cameraPitch = THREE.MathUtils.clamp(cameraPitch + dy * 0.0018, CAMERA_MIN_PITCH, CAMERA_MAX_PITCH);
}

renderer.domElement.addEventListener('pointerdown', event => {
  if (event.pointerType === 'touch') return;
  if (event.button === 2) {
    orbitDragging = true;
    orbitPointerId = event.pointerId;
    orbitLastX = event.clientX;
    orbitLastY = event.clientY;
    return;
  }
  if (event.button === 0) {
    leftOrbitPress = { id: event.pointerId, x: event.clientX, y: event.clientY };
    leftOrbitMoved = false;
    requestMouseLook();
  }
});
window.addEventListener('pointermove', event => {
  if (document.pointerLockElement === renderer.domElement) return;
  if (orbitDragging && event.pointerId === orbitPointerId) {
    const dx = event.clientX - orbitLastX;
    const dy = event.clientY - orbitLastY;
    orbitLastX = event.clientX;
    orbitLastY = event.clientY;
    rotateOrbit(dx, dy);
    return;
  }
  if (leftOrbitPress && event.pointerId === leftOrbitPress.id && (event.buttons & 1)) {
    const dx = event.clientX - leftOrbitPress.x;
    const dy = event.clientY - leftOrbitPress.y;
    if (!leftOrbitMoved && Math.hypot(dx, dy) > LEFT_DRAG_THRESHOLD) {
      leftOrbitMoved = true;
      orbitDragging = true;
      orbitPointerId = event.pointerId;
      orbitLastX = event.clientX;
      orbitLastY = event.clientY;
      if (charging) {
        charging = false;
        updateChargeUI(0);
      }
      suppressNextMouseThrow = true;
      setTimeout(() => { suppressNextMouseThrow = false; }, 150);
    }
  }
});
const endOrbitPointer = event => {
  if (orbitDragging && event.pointerId === orbitPointerId) {
    orbitDragging = false;
    orbitPointerId = null;
  }
  if (leftOrbitPress && event.pointerId === leftOrbitPress.id) {
    leftOrbitPress = null;
    leftOrbitMoved = false;
  }
};
window.addEventListener('pointerup', endOrbitPointer);
window.addEventListener('pointercancel', endOrbitPointer);

// ---- Vista con el mouse: Pointer Lock suave con fallback de seguimiento continuo ----
let cursorFollowActive = false;
let cursorFollowLastX = null;
let cursorFollowLastY = null;
let pointerLockRequestTime = 0;

function exitMouseLook() {
  cursorFollowActive = false;
  cursorFollowLastX = null;
  cursorFollowLastY = null;
  if (document.pointerLockElement) document.exitPointerLock();
}

function requestMouseLook() {
  if (document.querySelector('.modal:not(.hidden)')) return;
  if (document.pointerLockElement === renderer.domElement) return;
  pointerLockRequestTime = performance.now();
  try {
    const lockRequest = renderer.domElement.requestPointerLock();
    if (lockRequest && typeof lockRequest.catch === 'function') lockRequest.catch(() => { cursorFollowActive = true; });
  } catch (error) {
    cursorFollowActive = true;
  }
  setTimeout(() => {
    if (document.pointerLockElement !== renderer.domElement) cursorFollowActive = true;
  }, 400);
}

document.addEventListener('pointerlockchange', () => {
  if (document.pointerLockElement === renderer.domElement) cursorFollowActive = false;
});
document.addEventListener('pointerlockerror', () => { cursorFollowActive = true; });

document.addEventListener('mousemove', event => {
  const previousX = cursorFollowLastX;
  const previousY = cursorFollowLastY;
  cursorFollowLastX = event.clientX;
  cursorFollowLastY = event.clientY;
  if (document.pointerLockElement === renderer.domElement) {
    if (!charging && !orbitDragging) rotateOrbit(event.movementX, event.movementY);
    return;
  }
  if (!cursorFollowActive || orbitDragging || charging) return;
  if (event.target !== renderer.domElement || previousX === null) return;
  rotateOrbit(event.clientX - previousX, event.clientY - previousY);
});

// ---- Camara orbital: zoom con rueda del raton ----
window.addEventListener('wheel', event => {
  if (document.querySelector('.modal:not(.hidden)')) return;
  cameraDistance = THREE.MathUtils.clamp(
    cameraDistance + Math.sign(event.deltaY) * 1.6,
    CAMERA_MIN_DISTANCE,
    CAMERA_MAX_DISTANCE
  );
}, { passive: true });

// ---- Camara orbital: deslizamiento tactil en la mitad derecha (movil) ----
let orbitTouchId = null;
let orbitTouchLastX = 0;
let orbitTouchLastY = 0;
renderer.domElement.addEventListener('touchstart', event => {
  for (const touch of event.changedTouches) {
    if (orbitTouchId === null && touch.clientX > window.innerWidth * 0.5) {
      orbitTouchId = touch.identifier;
      orbitTouchLastX = touch.clientX;
      orbitTouchLastY = touch.clientY;
    }
  }
}, { passive: true });
renderer.domElement.addEventListener('touchmove', event => {
  for (const touch of event.changedTouches) {
    if (touch.identifier !== orbitTouchId) continue;
    const dx = touch.clientX - orbitTouchLastX;
    const dy = touch.clientY - orbitTouchLastY;
    orbitTouchLastX = touch.clientX;
    orbitTouchLastY = touch.clientY;
    cameraYaw -= dx * 0.006 * cameraSensitivity;
    cameraPitch = THREE.MathUtils.clamp(cameraPitch + dy * 0.004, CAMERA_MIN_PITCH, CAMERA_MAX_PITCH);
  }
}, { passive: true });
const endOrbitTouch = event => {
  for (const touch of event.changedTouches) {
    if (touch.identifier === orbitTouchId) orbitTouchId = null;
  }
};
renderer.domElement.addEventListener('touchend', endOrbitTouch);
renderer.domElement.addEventListener('touchcancel', endOrbitTouch);

document.getElementById('weights-list').addEventListener('click', event => {
  const button = event.target.closest('[data-weight-tier]');
  if (!button) return;
  const tier = Number(button.dataset.weightTier);
  const weight = WEIGHT_TIERS[tier - 1];
  if (!weight) return;
  if (tier > state.maxWeightTier) {
    if (tier !== state.maxWeightTier + 1 || state.coins < weight.cost) return;
    state.coins -= weight.cost;
    state.maxWeightTier = tier;
  }
  state.weightTier = tier;
  updateWeightAppearance();
  playTone(680, 'triangle', 0.28);
  showAnnouncement(`🏋️ ¡${weight.name} equipada! +${weight.gain} Fuerza/seg`);
  saveProgress();
  updateHUD();
});

document.getElementById('buy-luck').onclick = () => {
  if (state.coins < state.luckCost) return;
  state.coins -= state.luckCost;
  state.luck = +(state.luck + 0.5).toFixed(1);
  state.luckCost = Math.round(state.luckCost * 1.95);
  saveProgress();
  updateHUD();
};

document.getElementById('buy-inventory').onclick = () => {
  if (state.coins < state.inventoryCost || state.maxInventory >= MAX_INVENTORY_CAP) return;
  state.coins -= state.inventoryCost;
  state.maxInventory = Math.min(MAX_INVENTORY_CAP, state.maxInventory + 2);
  state.inventoryCost = Math.round(state.inventoryCost * 2);
  playTone(600, 'sine', 0.2);
  saveProgress();
  updateHUD();
};

// ============================================================
// LOOP PRINCIPAL
// ============================================================
buildWorld();
refreshBaseSlotLocks();
initQuests();
if (restoredQuests) {
  const allowedTypes = new Set(['throws', 'stage', 'collection']);
  const savedQuests = restoredQuests.filter(quest => quest && allowedTypes.has(quest.type));
  if (savedQuests.length === 3) {
    state.quests = savedQuests.map(quest => ({
      ...makeQuest(quest.type),
      level: Math.max(0, Math.floor(Number(quest.level) || 0)),
      progress: Math.max(0, Number(quest.progress) || 0),
      goal: Math.max(1, Math.floor(Number(quest.goal) || 1)),
      reward: Math.max(0, Number(quest.reward) || 0),
      notified: Boolean(quest.notified)
    }));
  }
}
pendingBaseItems.forEach((item, index) => {
  if (item && brainrotById[item.id] && myBaseSlots[index]) setSlotItem(myBaseSlots[index], item);
});
applyAura();
applySupremeAura();
if (state.offlineEarnings > 0) {
  showAnnouncement(`🏠 ¡Bienvenido! Tus pedestales generaron ${formatCompact(state.offlineEarnings)} 💵 mientras no estabas`);
  state.offlineEarnings = 0;
  updateHUD();
}
updatePowerCriticalBand();
updatePassiveIncome();
applyVipState();
const clock = new THREE.Clock();
let reservedAreas = [];
let reservedAreasReassertTimer = 0;

function applyPlatformSettings() {
  const platformSettings = getBoxitySettings();
  musicVolume = platformSettings.musicVolume;
  cameraSensitivity = platformSettings.cameraSensitivity;
  masterGain.gain.setTargetAtTime(platformSettings.masterVolume, audioCtx.currentTime, 0.05);
  musicGain.gain.setTargetAtTime(musicVolume, audioCtx.currentTime, 0.05);

  const quality = {
    Low: { pixelRatio: 0.75, shadows: false },
    Medium: { pixelRatio: 1, shadows: true },
    High: { pixelRatio: 1.5, shadows: true },
    Ultra: { pixelRatio: 2, shadows: true }
  }[platformSettings.graphicsQuality];
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, quality.pixelRatio));
  renderer.shadowMap.enabled = quality.shadows;
  renderer.setSize(window.innerWidth, window.innerHeight);
}

function setAdPaused(paused) {
  simulationPaused = paused;
  if (paused) {
    charging = false;
    document.getElementById('power-fill').style.width = '0%';
    audioCtx.suspend().catch(error => {
      console.warn('[Boxity] Could not suspend audio for the ad break:', error);
    });
  } else if (document.visibilityState === 'visible') {
    audioCtx.resume().catch(error => {
      console.warn('[Boxity] Could not resume audio after the ad break:', error);
    });
  }
}

function resetCharacter() {
  player.position.set(...getBaseSpawnPosition());
  groundY = 0;
  player.rotation.y = 0;
  player.rotation.x = 0;
  playerVelY = 0;
  criticalSpinTimer = 0;
  swingTime = 0;
  charging = false;
  heldOrb.visible = false;
  updateChargeUI(0);
  for (const code of Object.values(touchDirections)) keys[code] = false;
  document.getElementById('power-fill').style.width = '0%';
}

attachBoxityRuntime({
  onIdentityChanged: updateIdentity,
  onAvatarChanged: syncBoxityAvatar,
  onRespawnRequest: resetCharacter,
  onEmote: beginEmote,
  onReservedAreas: areas => {
    reservedAreas = areas ?? [];
    handleReservedAreas(reservedAreas);
  },
  setAdPaused,
  applySettings: applyPlatformSettings
});
handleReservedAreas(reservedAreas);
applyPlatformSettings();
applyInitialSettings();
const boxityEnvironment = getBoxityEnvironment();
if (boxityEnvironment) console.info(`[Boxity] Running in ${boxityEnvironment.env} environment.`);

boxitySdk?.game.loadingEnd();
startBoxityGameplay();
showBoxityScreen('gameplay');

if (!state.tutorialDone && state.totalThrows === 0) openModal('modal-tutorial');
renderGiftCodes();

function animate() {
  requestAnimationFrame(animate);
  if (simulationPaused) {
    renderer.render(scene, camera);
    return;
  }
  try {
  const dt = Math.min(clock.getDelta(), 0.05);
  if (state.passiveIncome > 0) state.coins += state.passiveIncome * adminIncomeMultiplier * dt;
  updatePlaytime(dt);
  updateClimate(dt);
  updateAdminEvents(dt);
  updateLiveEventFX(dt);
  updateShootingStars(dt);
  hudRefreshTimer += dt;
  if (hudRefreshTimer >= 0.25) {
    hudRefreshTimer = 0;
    updateHUD();
  }
  const stageRecord = getMaxStageReach();
  if (state.strength > submittedStrengthRecord) {
    submittedStrengthRecord = state.strength;
    submitBoxityScore('strength_record', state.strength);
  }
  if (stageRecord > submittedStageRecord) {
    submittedStageRecord = stageRecord;
    submitBoxityScore('stage_record', stageRecord);
  }
  leaderboardRefreshTimer += dt;
  if (leaderboardRefreshTimer >= 30) {
    leaderboardRefreshTimer = 0;
    void refreshLeaderboardBoard();
  }
  autosaveTimer += dt;
  if (autosaveTimer >= 10) {
    autosaveTimer = 0;
    saveProgress();
  }
  reservedAreasReassertTimer += dt;
  if (reservedAreasReassertTimer >= 1) {
    reservedAreasReassertTimer = 0;
    handleReservedAreas(reservedAreas);
  }
    const moveSpeed = 14 * (state.movementSpeedBoost ? 2 : 1) * adminSpeedMultiplier * liveEventSpeedMult() * dt;
  updateInteractHint();
  let moveX = 0;
  let moveZ = 0;
  if (keys['KeyW'] || keys['ArrowUp']) moveZ -= 1;
  if (keys['KeyS'] || keys['ArrowDown']) moveZ += 1;
  if (keys['KeyA'] || keys['ArrowLeft']) moveX -= 1;
  if (keys['KeyD'] || keys['ArrowRight']) moveX += 1;

  let isMoving = moveX !== 0 || moveZ !== 0;
  if (isMoving) {
    // Movimiento relativo a la orientacion de la camara orbital
    const yawSin = Math.sin(cameraYaw);
    const yawCos = Math.cos(cameraYaw);
    const worldX = moveX * yawCos + moveZ * yawSin;
    const worldZ = -moveX * yawSin + moveZ * yawCos;
    const len = Math.hypot(worldX, worldZ);
    const dirX = worldX / len;
    const dirZ = worldZ / len;
    player.position.x += dirX * moveSpeed;
    player.position.z += dirZ * moveSpeed;

    if (!criticalSpinTimer) {
      const targetRotY = Math.atan2(dirX, dirZ);
      let diff = targetRotY - player.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      player.rotation.y += diff * Math.min(1, dt * 16);
    }
    // Animación de balanceo fluido de brazos y piernas al caminar (solo en tierra)
    if (player.position.y <= groundY + 0.05 && playerVelY <= 0) {
      const swing = Math.sin(performance.now() * 0.05);
      leftArm.rotation.y = swing * 0.15;
      legs.forEach(leg => leg.rotation.y = swing * 0.15);
    }
  }

  // Limites del mapa central (plaza ampliada): el jugador se mantiene dentro del area jugable
  const MAP_MIN_X = -144.5;
  const MAP_MAX_X = 144.5;
  const MAP_MIN_Z = LANE_START_Z - STAGE_COUNT * STAGE_LENGTH + 0.5;
  const MAP_MAX_Z = 98;
  player.position.x = Math.max(MAP_MIN_X, Math.min(MAP_MAX_X, player.position.x));
  player.position.z = Math.max(MAP_MIN_Z, Math.min(MAP_MAX_Z, player.position.z));

  updateRemotePlayers(dt);
  sendDevState(dt);


  const wasGrounded = player.position.y <= groundY + 0.05 && playerVelY <= 0;
  const groundSurface = getGroundSurface(player.position.x, player.position.z, groundY);
  const canFollowSurface = wasGrounded && (
    groundSurface.type === 'ramp' ||
    (groundSurface.type === 'stairs' && Math.abs(groundSurface.height - groundY) <= 0.61) ||
    (groundSurface.type === 'platform' && groundY >= BASE_SECOND_FLOOR_Y - 0.4)
  );
  if (canFollowSurface) {
    player.position.y = groundSurface.height;
    playerVelY = 0;
  } else if (player.position.y > groundSurface.height || playerVelY > 0) {
    playerVelY -= 34 * (adminLunarGravity ? 0.35 : 1) * dt;
    player.position.y = Math.max(groundSurface.height, player.position.y + playerVelY * dt);
    if (player.position.y <= groundSurface.height) playerVelY = 0;
  } else {
    player.position.y = groundSurface.height;
    playerVelY = 0;
  }
  groundY = groundSurface.height;
  const airborne = player.position.y > groundY + 0.05;
  isMoving ||= airborne;
  bodyMesh.rotation.x = charging ? -0.12 : airborne ? -0.08 : 0;
  leftArm.rotation.x = airborne ? -0.9 : 0;
  legs.forEach(leg => { leg.rotation.x = airborne ? 0.35 : 0; });

  // Carga / auto-lanzamiento
  if (charging) {
    chargePower += chargeDir * dt * 1.4;
    if (chargePower >= 1) { chargePower = 1; chargeDir = -1; }
    if (chargePower <= 0) { chargePower = 0; chargeDir = 1; }
    updateChargeUI(chargePower);
  } else if (state.autoThrow) {
    autoTimer -= dt;
    if (autoTimer <= 0) {
      if (!isInLaunchZone()) {
        showLaunchZoneWarning();
        autoTimer = 3;
      } else if (blockThrowIfStorageFull()) {
        autoTimer = 0.35;
      } else {
        throwOrbs(0.75);
        autoTimer = 0.35;
      }
    }
  }

  // Animación del brazo de lanzamiento
  if (charging) {
    throwArm.rotation.x = THREE.MathUtils.lerp(throwArm.rotation.x, -1.3, Math.min(1, dt * 8));
    heldOrb.visible = true;
    const orbTier = getOrbTier();
    heldOrb.material.color.setHex(chargePower >= 0.8 ? 0xffd700 : orbTier.color);
    heldOrb.material.emissive.setHex(chargePower >= 0.8 ? 0xffa500 : orbTier.emissive);
    heldOrb.scale.setScalar(orbTier.scale * (chargePower >= 0.8 ? 1.2 : 1));
  } else if (swingTime > 0) {
    swingTime -= dt;
    const k = 1 - Math.max(0, swingTime) / 0.28;
    throwArm.rotation.x = THREE.MathUtils.lerp(-1.3, 0.9, k);
    heldOrb.visible = swingTime > 0.06;
  } else if (airborne) {
    throwArm.rotation.x = THREE.MathUtils.lerp(throwArm.rotation.x, -0.9, Math.min(1, dt * 8));
    heldOrb.visible = false;
  } else {
    throwArm.rotation.x = THREE.MathUtils.lerp(throwArm.rotation.x, 0, 0.2);
    heldOrb.visible = false;
  }

  if (criticalSpinTimer > 0) {
    criticalSpinTimer = Math.max(0, criticalSpinTimer - dt);
    const spinProgress = 1 - criticalSpinTimer / 0.35;
    player.rotation.y = criticalSpinStartY + spinProgress * Math.PI * 2;
    if (criticalSpinTimer === 0) player.rotation.y = criticalSpinStartY;
  }

  updateGymZones(dt);

  // Aura
  if (auraMesh) auraMesh.rotation.z += dt * 2;
  if (creatorAuraActive && creatorAuraMesh) {
    const hue = (performance.now() * 0.00025) % 1;
    creatorAuraMesh.material.color.setHSL(hue, 1, 0.58);
    creatorAuraMesh.material.emissive.setHSL(hue, 1, 0.42);
    creatorAuraMesh.rotation.z += dt * 1.6;
  }

  // Orbes
  for (let i = activeOrbs.length - 1; i >= 0; i--) {
    const o = activeOrbs[i];
    o.elapsed = Math.min(o.flightTime, o.elapsed + dt);
    const time = o.elapsed;
    o.mesh.position.set(
      o.start.x,
      o.start.y + o.velocity.y * time - 14 * time * time,
      o.start.z + o.velocity.z * time
    );
    o.trailTimer = (o.trailTimer ?? 0) - dt;
    if (o.trailTimer <= 0 && o.elapsed < o.flightTime) {
      o.trailTimer = 0.05;
      const trailMesh = new THREE.Mesh(
        particleSphereGeometry,
        new THREE.MeshBasicMaterial({ color: o.orbTrailColor ?? 0x38bdf8, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      trailMesh.position.copy(o.mesh.position);
      trailMesh.scale.setScalar(0.16);
      scene.add(trailMesh);
      activeParticles.push({ mesh: trailMesh, velocity: new THREE.Vector3(0, 0.4, 0), life: 0.4, maxLife: 0.4, isWave: false });
      if (o.supremeTrail) {
        const glowColors = [0xffd700, 0xffe066, 0xc084fc];
        const glow = new THREE.Mesh(
          particleSphereGeometry,
          new THREE.MeshBasicMaterial({ color: glowColors[Math.floor(Math.random() * glowColors.length)], transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })
        );
        glow.position.copy(o.mesh.position);
        glow.position.x += (Math.random() - 0.5) * 0.6;
        glow.position.y += (Math.random() - 0.5) * 0.6;
        glow.scale.setScalar(0.22 + Math.random() * 0.16);
        scene.add(glow);
        activeParticles.push({ mesh: glow, velocity: new THREE.Vector3((Math.random() - 0.5) * 1.2, 0.7 + Math.random() * 0.5, (Math.random() - 0.5) * 1.2), life: 0.6, maxLife: 0.6, isWave: false });
      }
    }
    if (o.elapsed >= o.flightTime) {
      o.mesh.position.set(o.start.x, 0.45, o.targetZ);
      playTone(420, 'sine', 0.08);
      revealBrainrot(o.mesh.position, o.luckMultiplier, o.adminFree);
      scene.remove(o.mesh);
      o.mesh.geometry.dispose();
      o.mesh.material.dispose();
      activeOrbs.splice(i, 1);
    }
  }

  for (let i = activeParticles.length - 1; i >= 0; i--) {
    const particle = activeParticles[i];
    particle.life -= dt;
    if (particle.isWave) {
      const progress = 1 - particle.life / particle.maxLife;
      particle.mesh.scale.setScalar(0.15 + progress * 5);
      particle.mesh.material.opacity = Math.max(0, 0.85 * (1 - progress));
    } else {
      particle.velocity.y -= 5 * dt;
      particle.mesh.position.addScaledVector(particle.velocity, dt);
      particle.mesh.material.opacity = Math.max(0, particle.life / particle.maxLife);
    }
    if (particle.life <= 0) {
      scene.remove(particle.mesh);
      particle.mesh.material.dispose();
      if (particle.isWave) particle.mesh.geometry.dispose();
      activeParticles.splice(i, 1);
    }
  }

  for (let i = floatingTexts.length - 1; i >= 0; i--) {
    const text = floatingTexts[i];
    text.life -= dt;
    text.sprite.position.y += dt * 1.15;
    text.sprite.material.opacity = Math.max(0, text.life / text.maxLife);
    if (text.life <= 0) {
      scene.remove(text.sprite);
      text.sprite.material.map.dispose();
      text.sprite.material.dispose();
      floatingTexts.splice(i, 1);
    }
  }

  // Brainrots flotantes
  for (let i = spawnedBrainrots.length - 1; i >= 0; i--) {
    const sb = spawnedBrainrots[i];
    sb.mesh.rotation.y += 2.5 * dt;
    sb.group.position.y = 1.3 + Math.sin(performance.now() * 0.005) * 0.2;
    sb.life -= dt;
    if (sb.life <= 0) {
      scene.remove(sb.group);
      spawnedBrainrots.splice(i, 1);
    }
  }

  // Rotación de brainrots en base
  for (const slot of myBaseSlots) {
    if (slot.mesh) slot.mesh.rotation.y += 1.5 * dt;
  }
  if (equippedPetMesh) equippedPetMesh.rotation.y += 3 * dt;
  if (supremeAuraMesh) {
    supremeAuraMesh.rotation.y += 1.8 * dt;
    supremeAuraMesh.children[1].position.y = 0.9 + Math.sin(performance.now() * 0.003) * 0.18;
  }

  // Nubes
  for (const cloud of clouds) {
    cloud.position.x += cloud.userData.speed * dt;
    if (cloud.position.x > 190) cloud.position.x = -190;
  }

  // Altar de fusión giratorio
  if (fusionAltarGroup) {
    const bowl = fusionAltarGroup.children[1];
    if (bowl) bowl.rotation.z += dt * 1.5;
  }
  if (mutationMachineGroup?.children[2]) mutationMachineGroup.children[2].rotation.y += dt * 1.4;

  updateEmote(dt, isMoving);
  updateLaunchZoneVisual();
  updateLuckBoostPill();
  if (!document.getElementById('modal-stats').classList.contains('hidden')) updateStatsHUD();

   // ----- Cámara: sigue suavemente al orbe volando y luego regresa al jugador -----
   let camFollowTarget = null;
   if (activeOrbs.length > 0) {
     const o = activeOrbs[0];
     camFollowTarget = o.mesh.position.clone();
   }
   const orbitHDistance = cameraDistance * Math.cos(cameraPitch);
   const orbitHeight = 3.2 + cameraDistance * Math.sin(cameraPitch);
   const baseCamTarget = new THREE.Vector3(
     player.position.x + Math.sin(cameraYaw) * orbitHDistance,
     player.position.y + orbitHeight,
     player.position.z + Math.cos(cameraYaw) * orbitHDistance
   );
   const aerialCamTarget = new THREE.Vector3(0, 380, -379);
   const camTarget = adminAerialCamera
     ? aerialCamTarget
     : camFollowTarget
       ? new THREE.Vector3(
           camFollowTarget.x + Math.sin(cameraYaw) * 12,
           camFollowTarget.y + 6,
           camFollowTarget.z + Math.cos(cameraYaw) * 12
         )
       : baseCamTarget;
  if (shakeTime > 0) {
    shakeTime -= dt;
    const shakeStrength = Math.min(1, shakeTime / 0.5);
    camTarget.x += Math.sin(performance.now() * 0.045) * 0.12 * shakeStrength;
    camTarget.y += Math.cos(performance.now() * 0.038) * 0.1 * shakeStrength;
  }
  camera.position.lerp(camTarget, Math.min(1, dt * 3 * cameraSensitivity));
  const desiredLookTarget = adminAerialCamera
    ? new THREE.Vector3(0, 0, -379)
    : camFollowTarget
      ? camFollowTarget.clone()
      : new THREE.Vector3(player.position.x, player.position.y + 1.6, player.position.z);
  cameraLookTarget ??= desiredLookTarget.clone();
  cameraLookTarget.lerp(desiredLookTarget, Math.min(1, dt * 5));
  camera.lookAt(cameraLookTarget);
  } catch (frameError) {
    console.warn('[Frame] Error no fatal en el bucle de render:', frameError);
  }
  renderer.render(scene, camera);
}
// ============================================================
// ZONAS AMARILLAS DE ENTRENAMIENTO CON PESA
// ============================================================
const gymPads = [];

for (const [gx, gz] of GYM_POSITIONS) {
  const gGroup = new THREE.Group();
  gGroup.position.set(gx, 0.05, gz);

  const pad = new THREE.Mesh(
    new THREE.CylinderGeometry(3.1, 3.1, 0.14, 28),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xeab308, emissiveIntensity: 0.45, roughness: 0.3 })
  );
  pad.receiveShadow = true;

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(2.85, 3.25, 32),
    new THREE.MeshBasicMaterial({ color: 0xfef08a, side: THREE.DoubleSide })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.09;

  const dbGroup = new THREE.Group();
  dbGroup.position.y = 1.45;
  const bar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.1, 1.5, 10),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.2 })
  );
  bar.rotation.z = Math.PI / 2;
  const wL = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.42, 0.28, 14),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.25 })
  );
  wL.userData.weightPlate = true;
  wL.rotation.z = Math.PI / 2;
  wL.position.x = -0.68;
  const wR = wL.clone();
  wR.position.x = 0.68;
  wR.userData.weightPlate = true;
  dbGroup.add(bar, wL, wR);

  const tag = createBillboard('🏋️ ZONA DE PESA', 'Párate para entrenar', '#facc15');
  tag.scale.set(4.2, 1.3, 1);
  tag.position.set(0, 2.75, 0);

  gGroup.add(pad, ring, dbGroup, tag);
  scene.add(gGroup);
  gymPads.push({ x: gx, z: gz, dumbbell: dbGroup });
}
updateWeightAppearance();

function updateGymZones(dt) {
  let insideAnyGym = false;
  for (const g of gymPads) {
    g.dumbbell.rotation.y += dt * 2.2;
    const dx = player.position.x - g.x;
    const dz = player.position.z - g.z;
    if (dx * dx + dz * dz <= 3.3 * 3.3) {
      insideAnyGym = true;
    }
  }

  isTraining = insideAnyGym;
  dumbbell.visible = insideAnyGym;

  if (insideAnyGym) {
    if (!charging && player.position.y <= groundY + 0.05 && playerVelY <= 0) {
      throwArm.rotation.x = -0.85 + Math.sin(performance.now() * 0.012) * 0.55;
    }
    gymTrainTimer += dt;
    if (gymTrainTimer >= 1) {
      gymTrainTimer -= 1;
      const weight = WEIGHT_TIERS[state.weightTier - 1];
      const vipMult = hasVIP ? 1.25 : 1;
      const gain = weight.gain * adminStrengthMultiplier * liveEventStrengthMult() * vipMult;
      state.strength += gain;
      createStrengthPopup(gain);
      playTone(540 + state.weightTier * 28, 'triangle', 0.1);
      updateHUD();
    }
  } else {
    gymTrainTimer = 0;
  }
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  handleReservedAreas(reservedAreas);
});
window.addEventListener('pagehide', () => {
  saveProgress();
  endBoxityGameplay();
}, { once: true });
updateHUD();
renderQuests();
if (state.bestChance) {
  const best = BRAINROTS.find(brainrot => brainrot.chance === state.bestChance);
  if (best) document.getElementById('best-rarity').textContent = `${best.name} — 1 entre ${best.chance.toLocaleString()}`;
}
applyClimateVisual();
animate();