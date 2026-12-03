import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { BRAINROTS, rollBrainrot } from './brainrots.js';
import {
  applyInitialSettings,
  attachBoxityRuntime,
  endBoxityGameplay,
  getBoxityEnvironment,
  getBoxitySDK,
  getBoxitySettings,
  openBoxityMenu,
  showBoxityScreen,
  startBoxityGameplay,
  submitBoxityScore
} from './boxity.js';

// ============================================================
// ESTADO
// ============================================================
const REBIRTH_MULT = [1.0, 1.5, 2.0, 3.0];
const MAX_REBIRTH = 3;
const MAX_INVENTORY_CAP = 25;
const WEIGHT_TIERS = [
  { tier: 1, name: "Pesa de Plástico (Nv. 1)", gain: 1, cost: 0, color: 0x94a3b8, scale: 0.85 },
  { tier: 2, name: "Pesa de Hierro (Nv. 2)", gain: 2, cost: 30, color: 0x64748b, scale: 0.95 },
  { tier: 3, name: "Pesa de Bronce (Nv. 3)", gain: 6, cost: 120, color: 0xd97706, scale: 1.05 },
  { tier: 4, name: "Pesa de Plata (Nv. 4)", gain: 12, cost: 400, color: 0xe2e8f0, scale: 1.15 },
  { tier: 5, name: "Pesa de Oro (Nv. 5)", gain: 28, cost: 900, color: 0xfacc15, scale: 1.25 },
  { tier: 6, name: "Pesa de Rubí (Nv. 6)", gain: 40, cost: 1300, color: 0xf43f5e, scale: 1.38 },
  { tier: 7, name: "Pesa de Diamante (Nv. 7)", gain: 90, cost: 2000, color: 0x38bdf8, scale: 1.52 },
  { tier: 8, name: "Pesa Cósmica (Nv. 8 MÁX)", gain: 190, cost: 2200, color: 0xc084fc, scale: 1.7 }
];
const STAGE_STRENGTH_REQ = [
  1, 12, 30, 60, 105, 165, 240, 340, 470, 630,
  820, 1050, 1320, 1630, 1980, 2380, 2830, 3350, 3950, 4650
];
const state = {
  coins: 50,
  strength: 1,
  weightTier: 1,
  luck: 1.0,
  unlocked: new Set(),
  bestChance: 0,
  luckCost: 100,
  inventoryCost: 200,
  maxInventory: 5,
  inventory: [], // items { id, golden }
  rebirth: 0,
  passiveIncome: 0,
  luckBoostUntil: 0,
  autoThrow: false,
  quests: []
};

const REBIRTH_LEVELS = [
  { level: 1, cost: 5000, brainrotId: 'mewing', name: 'Gato Mewing', mult: 1.5, aura: 0x3b82f6 },
  { level: 2, cost: 25000, brainrotId: 'rizz', name: 'Mago del Rizz', mult: 2.0, aura: 0xa855f7 },
  { level: 3, cost: 80000, brainrotId: 'kingrat', name: 'Rey Rata Dorada', mult: 3.0, aura: 0xffd700 }
];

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
camera.position.set(0, 9, 13);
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

const myBaseSlots = [];

const STAGE_COUNT = 20;
const STAGE_LENGTH = 18;
const LANE_START_Z = -4;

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

// ============================================================
// WORLD
// ============================================================
function buildWorld() {
  const world = new THREE.Group();
  const totalLaneLength = STAGE_COUNT * STAGE_LENGTH;
  const laneEndZ = LANE_START_Z - totalLaneLength;
  const mapNorthZ = laneEndZ - 16;
  const mapSouthZ = 50;
  const mapCenterZ = (mapNorthZ + mapSouthZ) / 2;
  const mapLength = mapSouthZ - mapNorthZ;

  // Suelo verde césped estilo Roblox
  const grassTex = makeGrassTexture();
  const baseAreaFloor = new THREE.Mesh(
    new THREE.BoxGeometry(130, 2, mapLength),
    new THREE.MeshStandardMaterial({ map: grassTex, color: 0x4ade80, roughness: 0.95 })
  );
  baseAreaFloor.position.set(0, -1, mapCenterZ);
  baseAreaFloor.receiveShadow = true;
  world.add(baseAreaFloor);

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

  addWall(-62, mapCenterZ, 1, wallHeight, mapLength);
  addBattlements(-62, mapCenterZ, mapLength, 1, Math.PI / 2);
  addWall(62, mapCenterZ, 1, wallHeight, mapLength);
  addBattlements(62, mapCenterZ, mapLength, 1, Math.PI / 2);
  addWall(0, mapSouthZ, 126, wallHeight, 1);
  addBattlements(0, mapSouthZ - 0.6, 126, 1);
  addWall(0, mapNorthZ, 126, wallHeight, 1);
  addBattlements(0, mapNorthZ + 0.6, 126, 1);

  const towerPos = [
    [-62, mapNorthZ], [62, mapNorthZ],
    [-62, mapSouthZ], [62, mapSouthZ]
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

  // ---------- Pistas de etapas ----------
  for (let i = 0; i < STAGE_COUNT; i++) {
    const stageNum = i + 1;
    const zCenter = LANE_START_Z - (i + 0.5) * STAGE_LENGTH;
    const hue = (i / STAGE_COUNT) * 0.85;
    const stageColor = new THREE.Color().setHSL(hue, 0.75, 0.35);

    const tile = new THREE.Mesh(
      new THREE.BoxGeometry(28, 0.25, STAGE_LENGTH - 0.15),
      new THREE.MeshStandardMaterial({ color: stageColor, roughness: 0.5 })
    );
    tile.position.set(0, 0.12, zCenter);
    tile.receiveShadow = true;
    world.add(tile);

    // Bordes brillantes de cada etapa
    const edge = new THREE.Mesh(
      new THREE.BoxGeometry(28.4, 0.12, 0.35),
      new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: stageColor, emissiveIntensity: 0.9 })
    );
    edge.position.set(0, 0.28, zCenter - STAGE_LENGTH / 2 + 0.2);
    world.add(edge);

    const hexStr = '#' + stageColor.getHexString();
    const luck = (1 + (stageNum - 1) * 9 / (STAGE_COUNT - 1)).toFixed(1);
    const sign = createBillboard(`ETAPA ${stageNum}`, `Suerte x${luck} • Req: ${STAGE_STRENGTH_REQ[i]} 💪`, hexStr);
    sign.scale.set(5.4, 1.6, 1);
    sign.position.set(18, 2.5, zCenter);
    world.add(sign);
  }

  // ---------- Bases ----------
  const baseConfigs = [
    { label: "⭐ TU BASE (1)", color: 0x22c55e, x: -36, z: 6,  rotY: Math.PI / 2, isMine: true },
    { label: "Base 2",        color: 0x38bdf8, x: -36, z: 22, rotY: Math.PI / 2, isMine: false },

    { label: "Base 3", color: 0xa855f7, x: -22.5, z: 32, rotY: Math.PI, isMine: false },
    { label: "Base 4", color: 0xf59e0b, x: -7.5,  z: 32, rotY: Math.PI, isMine: false },
    { label: "Base 5", color: 0xef4444, x: 7.5,   z: 32, rotY: Math.PI, isMine: false },
    { label: "Base 6", color: 0xec4899, x: 22.5,  z: 32, rotY: Math.PI, isMine: false },

    { label: "Base 7", color: 0x14b8a6, x: 36, z: 6,  rotY: -Math.PI / 2, isMine: false },
    { label: "Base 8", color: 0x6366f1, x: 36, z: 22, rotY: -Math.PI / 2, isMine: false }
  ];

  for (const cfg of baseConfigs) {
    world.add(createPlayerBase(cfg));
  }

  // ---------- Altar de Fusión 3D ----------
  buildFusionAltar(world);

  // ---------- ZONA DE LANZAMIENTO ----------
  launchZoneGroup = new THREE.Group();
  launchZoneGroup.position.set(0, 0, -1);

  const zoneMat = new THREE.MeshStandardMaterial({
    color: 0x1e3a5f,
    emissive: 0x0b2e59,
    emissiveIntensity: 0.4,
    roughness: 0.5
  });
  const zoneFloor = new THREE.Mesh(new THREE.BoxGeometry(26, 0.32, 6), zoneMat);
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
  addZoneBar(0, -4, 26, 0.9);
  addZoneBar(0, +2, 26, 0.9);
  addZoneBar(-13, -1, 0.9, 6);
  addZoneBar(+13, -1, 0.9, 6);
  for (const [cx, cz] of [[-13,-4],[13,-4],[-13,2],[13,2]]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0, 0.85, 0.42, 8), new THREE.MeshStandardMaterial({
      color: 0xffd700, emissive: 0xffb800, emissiveIntensity: 1.4
    }));
    p.position.set(cx, 0.53, cz); zoneBorder.add(p);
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

  function addTree(x, z, scale = 1, rotY = 0) {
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

  addTree(-46, 4, 1.1); addTree(46, 4, 1.1);
  addTree(-46, 20, 1.1); addTree(46, 20, 1.1);
  addTree(-42, 36, 1.0); addTree(42, 36, 1.0);
  addTree(-58, 12, 1.1); addTree(58, 12, 1.1);
  addLamp(-40, 8); addLamp(40, 8);
  addLamp(-52, 18); addLamp(52, 18);
  addLamp(-42, 32); addLamp(42, 32);

  scene.add(world);
}

let launchZoneGroup = null;
let launchZoneActive = false;
let fusionAltarGroup = null;

function buildFusionAltar(world) {
  const group = new THREE.Group();
  group.position.set(24, 0, -1);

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

  const sign = createBillboard('⚗️ ALTAR DE FUSIÓN', 'Combina 3 iguales', '#ffd700');
  sign.scale.set(5.0, 1.6, 1);
  sign.position.set(0, 4.6, 0);
  group.add(sign);

  world.add(group);
  fusionAltarGroup = group;
}

function createPlayerBase({ label, color, x, z, rotY, isMine }) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.rotation.y = rotY;

  const pad = new THREE.Mesh(
    new THREE.BoxGeometry(13, 0.35, 12),
    new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.6 })
  );
  pad.position.y = 0.17;
  pad.receiveShadow = true;
  group.add(pad);

  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(13.5, 0.25, 12.5),
    new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.45 })
  );
  frame.position.y = 0.08;
  group.add(frame);

  const hexStr = '#' + color.toString(16).padStart(6, '0');
  const sign = createBillboard(label, isMine ? 'Tus Brainrots' : 'Base', hexStr);
  sign.position.set(0, 4.0, -5.0);
  group.add(sign);

  if (isMine) myBaseSignSprite = sign;

  const slotOffsets = [
    [-3.8, -2.0], [0, -2.0], [3.8, -2.0],
    [-3.8, 2.0],  [0, 2.0],  [3.8, 2.0]
  ];
  for (const [sx, sz] of slotOffsets) {
    const ped = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 1.15, 0.6, 16),
      new THREE.MeshStandardMaterial({ color: 0x0f172a })
    );
    ped.position.set(sx, 0.6, sz);
    group.add(ped);

    if (isMine) {
      const localVec = new THREE.Vector3(sx, 1.6, sz);
      localVec.applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
      myBaseSlots.push({
        worldPos: new THREE.Vector3(x + localVec.x, 1.6, z + localVec.z),
        occupiedBy: null,
        mesh: null,
        tag: null
      });
    }
  }

  return group;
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

player.position.set(0, 0, -2);
player.rotation.y = 0;
let identityTag = createBillboard('Invitado', 'Boxity', '#38bdf8');
identityTag.position.set(0, 2.7, 0);
identityTag.scale.set(3.2, 1, 1);
player.add(identityTag);
scene.add(player);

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
  player.add(identityTag);
}

function handleReservedAreas(areas) {
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;
  const topEdge = (areas ?? [])
    .filter(area => area.top < viewportHeight * 0.4 && area.left < viewportWidth * 0.8)
    .reduce((bottom, area) => Math.max(bottom, area.top + area.height), 0);
  document.documentElement.style.setProperty('--boxity-safe-top', `${topEdge}px`);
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
let charging = false;
let chargePower = 0;
let chargeDir = 1;
let shakeTime = 0;
let simulationPaused = false;
let musicVolume = getBoxitySettings().musicVolume;
let cameraSensitivity = getBoxitySettings().cameraSensitivity;
let autoTimer = 0;
let hudRefreshTimer = 0;
let playerVelY = 0;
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
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, 256, 68);

  ctx.fillStyle = color;
  ctx.font = 'bold 26px monospace';
  ctx.fillText(subtext, 256, 120);

  const tex = new THREE.CanvasTexture(canvas);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex }));
  sprite.scale.set(5.0, 1.6, 1);
  return sprite;
}

function createBrainrotMesh(brainrot, golden = false) {
  const group = new THREE.Group();
  let geo;
  switch (brainrot.shape) {
    case 'sphere': geo = new THREE.SphereGeometry(0.78, 20, 20); break;
    case 'cone': geo = new THREE.ConeGeometry(0.7, 1.35, 18); break;
    case 'octa': geo = new THREE.OctahedronGeometry(0.84); break;
    case 'torus': geo = new THREE.TorusGeometry(0.58, 0.24, 14, 28); break;
    case 'dodeca': geo = new THREE.DodecahedronGeometry(0.82); break;
    case 'torusKnot': geo = new THREE.TorusKnotGeometry(0.55, 0.18, 64, 12); break;
    default: geo = new THREE.BoxGeometry(1.05, 1.05, 1.05);
  }

  const mat = golden
    ? new THREE.MeshStandardMaterial({ color: 0xffd700, emissive: 0xffaa00, emissiveIntensity: 0.7, metalness: 0.85, roughness: 0.15 })
    : new THREE.MeshStandardMaterial({
        color: brainrot.color,
        emissive: brainrot.color,
        emissiveIntensity: 0.28,
        roughness: 0.25,
        metalness: 0.35
      });

  const body = new THREE.Mesh(geo, mat);
  body.castShadow = true;
  group.add(body);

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
}


// ============================================================
// MODELO DE ITEMS / BASE / INVENTARIO
// ============================================================
const brainrotById = Object.fromEntries(BRAINROTS.map(b => [b.id, b]));
let myBaseSignSprite = null;

function itemBase(item) {
  return brainrotById[item.id] ?? null;
}
function itemIncome(item) {
  const b = itemBase(item);
  if (!b) return 0;
  return b.income * (item.golden ? 3 : 1) * permMult();
}
function itemLabel(item) {
  const b = itemBase(item);
  if (!b) return '???';
  return item.golden ? `✨ ${b.name} Dorado` : b.name;
}
function itemTagSub(item) {
  return `+${Math.round(itemIncome(item)).toLocaleString()} 💰/s`;
}

function freeBaseSlot() {
  return myBaseSlots.find(s => !s.occupiedBy) ?? null;
}

function setSlotItem(slot, item) {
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
    const mesh = createBrainrotMesh(b, item.golden);
    mesh.position.copy(slot.worldPos);
    const tag = createBillboard(itemLabel(item), itemTagSub(item), item.golden ? '#ffd700' : b.color);
    tag.scale.set(3.4, 1.1, 1);
    tag.position.set(slot.worldPos.x, slot.worldPos.y + 1.5, slot.worldPos.z);
    scene.add(mesh, tag);
    slot.mesh = mesh;
    slot.tag = tag;
  }
}

function updatePassiveIncome() {
  let total = 0;
  for (const s of myBaseSlots) {
    if (s.occupiedBy) total += itemIncome(s.occupiedBy);
  }
  state.passiveIncome = total;
  const hudEl = document.getElementById('passive-income');
  if (hudEl) hudEl.textContent = Math.round(total).toLocaleString();
  if (myBaseSignSprite) {
    myBaseSignSprite.material.map.dispose();
    const newSign = createBillboard('⭐ TU BASE (1)', `💸 +${Math.round(total).toLocaleString()} Monedas/seg`, '#22c55e');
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
function obtainBrainrot(baseBrainrot) {
  const item = { id: baseBrainrot.id, golden: false };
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
  el.classList.remove('hidden');
  clearTimeout(fullAlertTimer);
  fullAlertTimer = setTimeout(() => el.classList.add('hidden'), 3500);
  playTone(150, 'sawtooth', 0.45);
}

// ============================================================
// TIENDA
// ============================================================
function getMaxStageReach() {
  return getExactStageForStrength();
}

function isInLaunchZone() {
  const pos = player.position;
  return pos.x >= -13 && pos.x <= 13 && pos.z >= -4 && pos.z <= 2;
}

function updateLaunchZoneVisual() {
  const active = isInLaunchZone();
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

function getChargeProfile(charge) {
  if (charge < 0.36) return { rangeFactor: 0.55, luckMultiplier: 1, color: '#ef4444', label: '🔴 TIRO MALO (55% alcance)' };
  if (charge < 0.8) return { rangeFactor: 0.85, luckMultiplier: 1, color: '#facc15', label: '🟡 TIRO NORMAL (85% alcance)' };
  return { rangeFactor: 1, luckMultiplier: 1.5, color: '#22c55e', label: '🟢🔥 ¡TIRO CRÍTICO! (100% alcance + Suerte x1.5)' };
}

function updateChargeUI(charge) {
  const profile = getChargeProfile(charge);
  const fill = document.getElementById('power-fill');
  const label = document.getElementById('power-label');
  fill.style.width = `${charge * 100}%`;
  fill.style.backgroundColor = profile.color;
  if (label) label.textContent = charging ? profile.label : 'Mantén clic o Lanzar para cargar el Orbe';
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
function throwOrbs(charge) {
  if (blockThrowIfStorageFull()) return;
  if (!isInLaunchZone()) {
    showAnnouncement('⚠️ ¡Ve a la Zona de Lanzamiento para tirar orbes!');
    return;
  }

  const profile = getChargeProfile(charge);
  const exactStage = getExactStageForStrength();
  const targetDistance = (exactStage - 1) * STAGE_LENGTH * profile.rangeFactor;
  const start = player.position.clone().add(new THREE.Vector3(0, 1.5, -0.8));
  const targetZ = Math.min(start.z - 1, LANE_START_Z - targetDistance);
  const distance = start.z - targetZ;
  const flightTime = Math.max(1.5, Math.sqrt(distance / 25));
  const initialVelocityY = (0.45 - start.y + 14 * flightTime * flightTime) / flightTime;
  const critical = profile.luckMultiplier > 1;

  playTone(critical ? 760 : 320 + charge * 300, 'triangle', critical ? 0.35 : 0.15);
  swingTime = 0.28;
  if (critical) {
    criticalSpinTimer = 0.35;
    criticalSpinStartY = player.rotation.y;
    showAnnouncement('🔥 ¡TIRO CRÍTICO! Suerte x1.5');
  }

  const orbMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.38, 16, 16),
    new THREE.MeshStandardMaterial({
      color: critical ? 0xffd700 : 0x00f0ff,
      emissive: critical ? 0xffa500 : 0x0088ff,
      emissiveIntensity: critical ? 1.8 : 0.9
    })
  );
  orbMesh.scale.setScalar(critical ? 1.35 : 1);
  orbMesh.position.copy(start);
  scene.add(orbMesh);

  activeOrbs.push({
    mesh: orbMesh,
    start,
    targetZ,
    elapsed: 0,
    flightTime,
    velocity: new THREE.Vector3(0, initialVelocityY, -distance / flightTime),
    luckMultiplier: profile.luckMultiplier
  });

  incrementThrowsQuest();
  updateHUD();
}

function createRevealExplosion(pos, brainrot, isNew) {
  const enhanced = isNew || brainrot.tier === 'Épico';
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

function revealBrainrot(pos, luckMultiplier = 1) {
  if (blockThrowIfStorageFull()) return;
  const stageReached = getStageAtZ(pos.z);
  const boost = state.luckBoostUntil > performance.now() ? 2 : 1;
  const stageLuck = 1 + (stageReached - 1) * 9 / (STAGE_COUNT - 1);
  const totalLuck = state.luck * stageLuck * permMult() * boost * luckMultiplier;
  const b = rollBrainrot(totalLuck);
  const isNew = !state.unlocked.has(b.id);
  createRevealExplosion(pos, b, isNew);

  const stageRewardBonus = Math.round(b.reward * (1 + (stageReached - 1) * 0.25) * permMult());
  state.coins += stageRewardBonus;
  submitBoxityScore('highest_rarity', b.chance);
  submitBoxityScore('accumulated_coins', stageRewardBonus);

  const added = obtainBrainrot(b);
  if (added) {
    state.unlocked.add(b.id);
    if (b.tier === 'No Común' || b.tier === 'Raro') incrementCollectionQuest();
    if (!document.getElementById('modal-index').classList.contains('hidden')) renderIndex();
  }

  // Misión de alcance
  const stageQuest = getQuest('stage');
  if (stageQuest && stageReached >= stageQuest.goal) stageQuest.progress = 1;

  if (b.chance > state.bestChance) {
    state.bestChance = b.chance;
    const record = document.getElementById('best-rarity');
    if (record) record.textContent = `${b.name} — 1 in ${b.chance.toLocaleString()}`;
  }

  animateRNG(b.chance, isNew && added, b.name, b.color);

  if (b.tier === 'Raro') {
    shakeTime = 0.5;
    playTone(620, 'sawtooth', 0.45);
    showAnnouncement(`🔥 ¡RARO EN ETAPA ${stageReached}! ${b.name} [1 in ${b.chance.toLocaleString()}]`);
  } else if (b.tier === 'No Común') {
    playTone(480, 'sine', 0.3);
    showAnnouncement(`✨ [Etapa ${stageReached}] ¡${b.name} (1 in ${b.chance.toLocaleString()})!`);
  } else {
    playTone(380, 'sine', 0.15);
    showAnnouncement(`Etapa ${stageReached} (Suerte x${stageLuck.toFixed(1)}) -> ${b.name}`);
  }

  const group = new THREE.Group();
  group.position.set(pos.x, 1.3, pos.z);
  const mesh = createBrainrotMesh(b);
  const label = createBillboard(b.name, `[1 in ${b.chance.toLocaleString()}] • ${b.tier}`, b.color);
  label.position.y = 1.9;
  group.add(mesh, label);
  scene.add(group);
  spawnedBrainrots.push({ group, mesh, life: 6.5 });

  checkQuestCompletionNotices();
  updateHUD();
  renderFusionIfOpen();
}

// ============================================================
// CONTADOR RNG
// ============================================================
let rngAnim = null;
function animateRNG(targetChance, isNew, name, color) {
  const banner = document.getElementById('rng-roll-banner');
  const numEl = document.getElementById('rng-roll-number');
  const nameEl = document.getElementById('rng-roll-name');
  const statusEl = document.getElementById('rng-roll-status');
  if (!banner || !numEl) return;

  if (isNew) {
    banner.classList.add('new-rng');
    statusEl.textContent = '✨ ¡NUEVO! ✨';
  } else {
    banner.classList.remove('new-rng');
    statusEl.textContent = 'ÚLTIMO ORBE';
  }
  nameEl.textContent = name;
  nameEl.style.color = color || '#cbd5e1';

  const start = performance.now();
  const dur = 900;
  if (rngAnim) cancelAnimationFrame(rngAnim.raf);
  const step = t => {
    const k = Math.min(1, (t - start) / dur);
    const eased = 1 - Math.pow(1 - k, 3);
    const val = Math.max(1, Math.round(1 + (targetChance - 1) * eased));
    numEl.textContent = `1 in ${val.toLocaleString()}`;
    if (k < 1) {
      rngAnim = { raf: requestAnimationFrame(step) };
    } else {
      numEl.textContent = isNew
        ? `✨ 1 in ${targetChance.toLocaleString()} ✨`
        : `1 in ${targetChance.toLocaleString()}`;
      rngAnim = null;
    }
  };
  rngAnim = { raf: requestAnimationFrame(step) };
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
}

function renderQuests() {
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
  playTone(880, 'sawtooth', 0.6);
  shakeTime = 0.6;
  showAnnouncement(`⚡ ¡RENACIMIENTO #${state.rebirth} COMPLETADO! Multiplicador Permanente x${req.mult} ⚡`);
  renderRebirth();
  updateHUD();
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
    maxBtn.textContent = '👑 RENACIMIENTO MÁXIMO (3/3)';
    body.appendChild(maxBtn);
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
}

// ============================================================
// FUSIÓN DORADA
// ============================================================
function normalCopiesMap() {
  const map = new Map();
  for (const item of state.inventory) {
    if (item.golden) continue;
    map.set(item.id, (map.get(item.id) ?? 0) + 1);
  }
  for (const s of myBaseSlots) {
    if (s.occupiedBy && !s.occupiedBy.golden) {
      map.set(s.occupiedBy.id, (map.get(s.occupiedBy.id) ?? 0) + 1);
    }
  }
  return map;
}

function doFuse(id) {
  const map = normalCopiesMap();
  if ((map.get(id) ?? 0) < 3) return;
  removeCopies(id, 3);
  const goldenItem = { id, golden: true };
  const slot = freeBaseSlot();
  if (slot) setSlotItem(slot, goldenItem);
  else if (state.inventory.length < state.maxInventory) state.inventory.push(goldenItem);
  else state.inventory.push(goldenItem); // fallback (siempre hay hueco tras remover 3)
  updatePassiveIncome();
  playTone(760, 'sawtooth', 0.5);
  shakeTime = 0.4;
  const b = itemBase(goldenItem);
  showAnnouncement(`✨ ¡FUSIÓN DORADA! ${b.name} Dorado genera x3 💰/s`);
  renderFusion();
  updateHUD();
}

function renderFusion() {
  const grid = document.getElementById('fusion-grid');
  if (!grid) return;
  grid.innerHTML = '';
  const map = normalCopiesMap();
  const entries = [...map.entries()].sort((a, b) => b[1] - a[1]);
  if (entries.length === 0) {
    grid.innerHTML = '<p class="modal-sub">Aún no tienes Brainrots para fusionar.</p>';
    return;
  }
  for (const [id, count] of entries) {
    const b = brainrotById[id];
    if (!b) continue;
    const ready = count >= 3;
    const card = document.createElement('div');
    card.className = `fuse-card${ready ? ' ready' : ''}`;
    card.innerHTML = `
      <div style="color:${b.color};font-weight:900;">${b.tier}</div>
      <div style="font-weight:900;margin:4px 0;">${b.name}</div>
      <div class="fuse-count">Copias: ${count} / 3</div>
      <button class="fuse-btn" ${ready ? '' : 'disabled'}>${ready ? '✨ Fusionar 3x → DORADO (x3 $/s)' : 'Faltan copias'}</button>
    `;
    if (ready) card.querySelector('.fuse-btn').onclick = () => doFuse(id);
    grid.appendChild(card);
  }
}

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
  const value = Math.round((b?.reward ?? 10) * (item.golden ? 3 : 1) * permMult());
  state.coins += value;
  state.inventory.splice(inventoryIndex, 1);
  playTone(520, 'sine', 0.15);
  renderInventory();
  updateHUD();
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
}

function sellFromBase(slotIndex) {
  const slot = myBaseSlots[slotIndex];
  if (!slot || !slot.occupiedBy) return;
  const item = slot.occupiedBy;
  const b = itemBase(item);
  state.coins += Math.round((b?.reward ?? 10) * (item.golden ? 3 : 1) * permMult());
  setSlotItem(slot, null);
  updatePassiveIncome();
  playTone(520, 'sine', 0.15);
  renderInventory();
  updateHUD();
}

function renderInventory() {
  const grid = document.getElementById('inventory-grid');
  if (!grid) return;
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
  const owned = [
    ...myBaseSlots.map(slot => slot.occupiedBy).filter(Boolean),
    ...state.inventory
  ].sort((a, b) => itemIncome(b) - itemIncome(a));
  const equipped = owned.slice(0, myBaseSlots.length);
  state.inventory = owned.slice(myBaseSlots.length);

  for (const slot of myBaseSlots) setSlotItem(slot, null);
  equipped.forEach((item, index) => setSlotItem(myBaseSlots[index], item));

  updatePassiveIncome();
  renderInventory();
  updateHUD();
  showAnnouncement('⚡ ¡Tus 6 mejores Brainrots han sido equipados en Tu Base!');
}

// ============================================================
// HUD
// ============================================================
function updateHUD() {
  document.getElementById('coins').textContent = Math.floor(state.coins).toLocaleString();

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

  const buyPowerBtn = document.getElementById('buy-power');
  const currentWeight = WEIGHT_TIERS[state.weightTier - 1];
  const currentWeightLabel = document.getElementById('weight-current');
  if (currentWeightLabel) {
    currentWeightLabel.textContent = `Actual: Pesa Nv. ${currentWeight.tier} (+${currentWeight.gain} Fuerza/seg)`;
  }
  if (buyPowerBtn) {
    const nextWeight = WEIGHT_TIERS[state.weightTier];
    if (nextWeight) {
      buyPowerBtn.textContent = `${nextWeight.cost.toLocaleString()} 💰 (+${nextWeight.gain} Fuerza/s)`;
      buyPowerBtn.disabled = state.coins < nextWeight.cost;
    } else {
      buyPowerBtn.textContent = '👑 PESA MÁXIMA (190/s)';
      buyPowerBtn.disabled = true;
    }
  }
  const buyLuckBtn = document.getElementById('buy-luck');
  if (buyLuckBtn) {
    buyLuckBtn.textContent = `${state.luckCost.toLocaleString()} 💰`;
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
  if (totalLuck) {
    const boost = state.luckBoostUntil > performance.now() ? 2 : 1;
    totalLuck.textContent = `${(state.luck * permMult() * boost).toFixed(1)}x`;
  }
  const rebirth = document.getElementById('stats-rebirth');
  if (rebirth) rebirth.textContent = `${state.rebirth} / ${MAX_REBIRTH}`;
  const rebirthMult = document.getElementById('stats-rebirth-mult');
  if (rebirthMult) rebirthMult.textContent = `Multiplicador Permanente x${permMult().toFixed(1)}`;
  const income = document.getElementById('stats-passive-income');
  if (income) income.textContent = `+${Math.round(state.passiveIncome).toLocaleString()} 💰/s`;
  const collection = document.getElementById('stats-collection');
  if (collection) collection.textContent = `${state.unlocked.size} / ${BRAINROTS.length}`;
  const indexCount = document.getElementById('index-count');
  if (indexCount) indexCount.textContent = `${state.unlocked.size} / ${BRAINROTS.length}`;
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

// ============================================================
// MODALES / BOTONES
// ============================================================
function closeModal(modal) {
  modal.classList.add('hidden');
  showBoxityScreen('gameplay');
}

function openModal(id) {
  document.querySelectorAll('.modal').forEach(modal => modal.classList.add('hidden'));
  document.getElementById(id)?.classList.remove('hidden');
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
}

function renderIndex() {
  const grid = document.getElementById('index-grid');
  const count = document.getElementById('index-count');
  if (count) count.textContent = `${state.unlocked.size} / ${BRAINROTS.length}`;
  grid.innerHTML = '';
  for (const b of BRAINROTS) {
    const isUnlocked = state.unlocked.has(b.id);
    const card = document.createElement('div');
    card.className = `card ${isUnlocked ? 'unlocked' : 'locked'}`;
    card.innerHTML = `
      <div style="color:${b.color};font-weight:bold;">${b.tier}</div>
      <div style="margin:6px 0;font-weight:900;">${isUnlocked ? b.name : '???'}</div>
      <div style="font-size:0.85rem;color:#94a3b8;">1 in ${b.chance.toLocaleString()}</div>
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
window.addEventListener('mousedown', e => {
  if (e.button !== 0 || !(e.target instanceof Element) || e.target.closest('button, .modal')) return;
  if (blockThrowIfStorageFull()) return;
  if (!isInLaunchZone()) {
    showAnnouncement('⚠️ ¡Ve a la Zona de Lanzamiento para tirar orbes!');
    return;
  }
  if (!charging) {
    charging = true;
    chargePower = 0;
    chargeDir = 1;
    updateChargeUI(chargePower);
  }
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
  if (charging || blockThrowIfStorageFull()) return;
  if (!isInLaunchZone()) {
    showAnnouncement('⚠️ ¡Ve a la Zona de Lanzamiento para tirar orbes!');
    return;
  }
  charging = true;
  chargePower = 0;
  chargeDir = 1;
  updateChargeUI(chargePower);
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
  if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
  if (e.code === 'Escape') {
    e.preventDefault();
    if (e.repeat) return;
    const openModalElement = document.querySelector('.modal:not(.hidden)');
    if (openModalElement) closeModal(openModalElement);
    else openBoxityMenu();
    return;
  }
  if (e.code === 'Space') {
    e.preventDefault();
    if (!e.repeat && !document.querySelector('.modal:not(.hidden)') && player.position.y <= 0) {
      playerVelY = 13.5;
      playTone(300, 'sine', 0.12);
    }
    return;
  }

  keys[e.code] = true;
  if (e.repeat) return;

  const modalShortcuts = {
    KeyI: 'modal-inventory',
    KeyB: 'modal-shop',
    KeyK: 'modal-index',
    KeyE: 'modal-stats',
    KeyF: 'modal-fusion',
    KeyR: 'modal-rebirth',
    KeyM: 'modal-quests'
  };
  if (modalShortcuts[e.code]) {
    toggleModalById(modalShortcuts[e.code]);
  } else if (e.code === 'KeyT') {
    state.autoThrow = !state.autoThrow;
    updateHUD();
  }
});

window.addEventListener('keyup', e => {
  keys[e.code] = false;
});

document.getElementById('buy-power').onclick = () => {
  const nextWeight = WEIGHT_TIERS[state.weightTier];
  if (!nextWeight || state.coins < nextWeight.cost) return;
  state.coins -= nextWeight.cost;
  state.weightTier = nextWeight.tier;
  updateWeightAppearance();
  playTone(680, 'triangle', 0.28);
  showAnnouncement(`🏋️ ¡${nextWeight.name} equipada! +${nextWeight.gain} Fuerza/seg`);
  updateHUD();
};

document.getElementById('buy-luck').onclick = () => {
  if (state.coins < state.luckCost) return;
  state.coins -= state.luckCost;
  state.luck = +(state.luck + 0.5).toFixed(1);
  state.luckCost = Math.round(state.luckCost * 1.7);
  updateHUD();
};

document.getElementById('buy-inventory').onclick = () => {
  if (state.coins < state.inventoryCost || state.maxInventory >= MAX_INVENTORY_CAP) return;
  state.coins -= state.inventoryCost;
  state.maxInventory = Math.min(MAX_INVENTORY_CAP, state.maxInventory + 2);
  state.inventoryCost = Math.round(state.inventoryCost * 1.6);
  playTone(600, 'sine', 0.2);
  updateHUD();
};

// ============================================================
// LOOP PRINCIPAL
// ============================================================
buildWorld();
initQuests();
applyAura();
updatePassiveIncome();
const clock = new THREE.Clock();
let loadingReported = false;
let reservedAreas = [];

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
  player.position.set(0, 0, -2);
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
applyPlatformSettings();
applyInitialSettings();
const boxityEnvironment = getBoxityEnvironment();
if (boxityEnvironment) console.info(`[Boxity] Running in ${boxityEnvironment.env} environment.`);

function animate() {
  requestAnimationFrame(animate);
  if (simulationPaused) {
    renderer.render(scene, camera);
    return;
  }
  const dt = Math.min(clock.getDelta(), 0.05);
  if (state.passiveIncome > 0) state.coins += state.passiveIncome * dt;
  hudRefreshTimer += dt;
  if (hudRefreshTimer >= 0.25) {
    hudRefreshTimer = 0;
    updateHUD();
  }
  const moveSpeed = 14 * dt;
  let isMoving = false;
  if (keys['KeyW'] || keys['ArrowUp']) { player.position.z -= moveSpeed; if (!criticalSpinTimer) player.rotation.y = 0; isMoving = true; }
  if (keys['KeyS'] || keys['ArrowDown']) { player.position.z += moveSpeed; if (!criticalSpinTimer) player.rotation.y = Math.PI; isMoving = true; }
  if (keys['KeyA'] || keys['ArrowLeft']) { player.position.x -= moveSpeed; if (!criticalSpinTimer) player.rotation.y = Math.PI / 2; isMoving = true; }
  if (keys['KeyD'] || keys['ArrowRight']) { player.position.x += moveSpeed; if (!criticalSpinTimer) player.rotation.y = -Math.PI / 2; isMoving = true; }
  player.position.x = Math.max(-56, Math.min(56, player.position.x));
  player.position.z = Math.max(LANE_START_Z + 0.8, Math.min(46, player.position.z));

  if (player.position.y > 0 || playerVelY > 0) {
    playerVelY -= 34 * dt;
    player.position.y = Math.max(0, player.position.y + playerVelY * dt);
    if (player.position.y === 0) playerVelY = 0;
  }
  const airborne = player.position.y > 0;
  isMoving ||= airborne;
  bodyMesh.rotation.x = charging ? -0.12 : airborne ? -0.08 : 0;
  leftArm.rotation.x = airborne ? -0.9 : 0;
  legs.forEach(leg => { leg.rotation.x = airborne ? 0.35 : 0; });

  // Carga / auto-lanzamiento
  if (charging) {
    chargePower += chargeDir * dt * 1.55;
    if (chargePower >= 1) { chargePower = 1; chargeDir = -1; }
    if (chargePower <= 0) { chargePower = 0; chargeDir = 1; }
    updateChargeUI(chargePower);
  } else if (state.autoThrow) {
    if (blockThrowIfStorageFull()) {
      state.autoThrow = false;
    } else {
      autoTimer -= dt;
      if (autoTimer <= 0) { throwOrbs(0.75); autoTimer = 0.35; }
    }
  }

  // Animación del brazo de lanzamiento
  if (charging) {
    throwArm.rotation.x = THREE.MathUtils.lerp(throwArm.rotation.x, -1.3, Math.min(1, dt * 8));
    heldOrb.visible = true;
    heldOrb.material.color.setHex(chargePower >= 0.8 ? 0xffd700 : 0x00f0ff);
    heldOrb.material.emissive.setHex(chargePower >= 0.8 ? 0xffa500 : 0x0088ff);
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
    if (o.elapsed >= o.flightTime) {
      o.mesh.position.set(o.start.x, 0.45, o.targetZ);
      playTone(420, 'sine', 0.08);
      revealBrainrot(o.mesh.position, o.luckMultiplier);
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

  updateEmote(dt, isMoving);
  updateLaunchZoneVisual();
  updateLuckBoostPill();
  if (!document.getElementById('modal-stats').classList.contains('hidden')) updateStatsHUD();

  // ----- Cámara en tercera persona fija detrás del avatar -----
  const camTarget = new THREE.Vector3(
    player.position.x,
    player.position.y + 9.5,
    player.position.z + 16
  );
  if (shakeTime > 0) {
    shakeTime -= dt;
    camTarget.x += (Math.random() - 0.5) * 0.8;
    camTarget.y += (Math.random() - 0.5) * 0.8;
  }
  camera.position.lerp(camTarget, Math.min(0.16, 0.1 * cameraSensitivity));
  camera.lookAt(
    player.position.x,
    player.position.y + 1.5,
    player.position.z - 4
  );

  renderer.render(scene, camera);
  if (!loadingReported) {
    loadingReported = true;
    boxitySdk?.game.loadingEnd();
    startBoxityGameplay();
    showBoxityScreen('gameplay');
  }
}
// ============================================================
// ZONAS AMARILLAS DE ENTRENAMIENTO CON PESA
// ============================================================
const gymPads = [];
const GYM_POSITIONS = [
  [-26.9, 6], [-45.1, 22],
  [-22.5, 22.8], [-7.5, 22.8], [7.5, 22.8], [22.5, 22.8],
  [26.9, 6], [45.1, 22]
];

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

let gymTrainTimer = 0;
let isTraining = false;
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
    if (!charging && player.position.y <= 0) {
      throwArm.rotation.x = -0.85 + Math.sin(performance.now() * 0.012) * 0.55;
    }
    gymTrainTimer += dt;
    if (gymTrainTimer >= 1) {
      gymTrainTimer -= 1;
      const weight = WEIGHT_TIERS[state.weightTier - 1];
      state.strength += weight.gain;
      createStrengthPopup(weight.gain);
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
window.addEventListener('pagehide', endBoxityGameplay, { once: true });
updateHUD();
renderQuests();
animate();