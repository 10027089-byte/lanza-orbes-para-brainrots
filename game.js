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

const state = {
  coins: 50,
  powerLevel: 1,
  luck: 1.0,
  multiOrb: 1,
  cooldown: 0.6,
  lastThrow: 0,
  autoThrow: false,
  unlocked: new Set(),
  bestChance: 0,
  powerCost: 80,
  luckCost: 100,
  multiCost: 250,
  speedCost: 150,
  passiveIncome: 0
};

const SKY_COLOR = 0x5ec8ff;
const FOG_COLOR = 0x9ad9ff;

const scene = new THREE.Scene();
scene.background = new THREE.Color(SKY_COLOR);
scene.fog = new THREE.Fog(FOG_COLOR, 120, 420);

const camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 900);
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

// Relleno suave para que las sombras no queden demasiado oscuras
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
const STAGE_LENGTH = 10;
const LANE_START_Z = -4;

function getStageAtZ(z) {
  if (z > LANE_START_Z) return 1;
  const dist = LANE_START_Z - z;
  const stage = Math.floor(dist / STAGE_LENGTH) + 1;
  return Math.max(1, Math.min(STAGE_COUNT, stage));
}

function buildWorld() {
  const world = new THREE.Group();

  const baseAreaFloor = new THREE.Mesh(
    new THREE.BoxGeometry(96, 2, 46),
    new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.8 })
  );
  baseAreaFloor.position.set(0, -1, 18);
  baseAreaFloor.receiveShadow = true;
  world.add(baseAreaFloor);

  const totalLaneLength = STAGE_COUNT * STAGE_LENGTH;
  const laneCenterZ = LANE_START_Z - totalLaneLength / 2;

  // ---------- Murallas perimetrales de piedra/ladrillo ----------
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
    for (let i = 0; i <= count; i++) {
      const px = -w / 2 + i * step;
      const m = new THREE.Mesh(new THREE.BoxGeometry(merlonW, merlonH, d), stoneDarkMat);
      m.position.set(px, wallHeight - merlonH / 2, z);
      if (rotY) m.rotation.y = rotY;
      m.castShadow = true; world.add(m);
    }
  }

  const laneMinZ = LANE_START_Z - totalLaneLength + STAGE_LENGTH;
  const laneMaxZ = LANE_START_Z;

  // Muros laterales largos
  addWall(-36, (laneMaxZ + laneMinZ) / 2, 72, wallHeight, 1);
  addBattlements(-36, laneMaxZ + 0.6, 72, 1);
  addBattlements(-36, laneMinZ - 0.6, 72, 1);

  addWall(36, (laneMaxZ + laneMinZ) / 2, 72, wallHeight, 1);
  addBattlements(36, laneMaxZ + 0.6, 72, 1);
  addBattlements(36, laneMinZ - 0.6, 72, 1);

  // Muro trasero (más allá de la etapa 20)
  addWall(0, laneMinZ - STAGE_LENGTH / 2 - 2, 32, wallHeight, 1);
  addBattlements(0, laneMinZ - STAGE_LENGTH / 2 - 1.4, 32, 1);

  // Muros delanteros entre bases
  addWall(-28, LANE_START_Z + 2.4, 24, wallHeight, 1);
  addWall(28, LANE_START_Z + 2.4, 24, wallHeight, 1);
  addBattlements(-28, LANE_START_Z + 3.0, 24, 1);
  addBattlements(28, LANE_START_Z + 3.0, 24, 1);

  // Torres decorativas en esquinas
  const towerPos = [
    [-42, laneMinZ - 2], [42, laneMinZ - 2],
    [-42, LANE_START_Z + 4], [42, LANE_START_Z + 4]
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

    const hexStr = '#' + stageColor.getHexString();
    const sign = createBillboard(`ETAPA ${stageNum}`, `Suerte x${stageNum}`, hexStr);
    sign.scale.set(4.5, 1.4, 1);
    sign.position.set(16.5, 2.5, zCenter);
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

  // ---------- ZONA DE LANZAMIENTO (Z = -4 a +2, ancho 26) ----------
  launchZoneGroup = new THREE.Group();
  launchZoneGroup.position.set(0, 0, -1); // centro entre -4 y +2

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

  // Cartel flotante 3D "ZONA DE LANZAMIENTO"
  const launchSign = createBillboard(
    '🎯 ZONA DE LANZAMIENTO',
    'Párate aquí para tirar',
    '#ffd700'
  );
  launchSign.scale.set(4.6, 1.5, 1);
  launchSign.position.set(0, 5.2, -1);
  launchZoneGroup.add(launchSign);
  world.add(launchZoneGroup);

  // ---------- Decoración: árboles low-poly y pilares ----------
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

function createPlayerBase({ label, color, x, z, rotY, isMine }) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.rotation.y = rotY;

  const pad = new THREE.Mesh(
    new THREE.BoxGeometry(13, 0.35, 12),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 })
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

const player = new THREE.Group();
const bodyMesh = new THREE.Mesh(
  new THREE.CapsuleGeometry(0.6, 1.2, 8, 16),
  new THREE.MeshStandardMaterial({ color: 0x22c55e })
);
bodyMesh.position.y = 1.2;
bodyMesh.castShadow = true;
player.add(bodyMesh);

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
player.add(dumbbell);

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

const keys = {};
window.addEventListener('keydown', e => {
  if (e.code === 'Escape') {
    e.preventDefault();
    if (!e.repeat) openBoxityMenu();
    return;
  }
  keys[e.code] = true;
});
window.addEventListener('keyup', e => keys[e.code] = false);

const activeOrbs = [];
const spawnedBrainrots = [];
let charging = false;
let chargePower = 0.3;
let shakeTime = 0;
let simulationPaused = false;
let musicVolume = getBoxitySettings().musicVolume;
let cameraSensitivity = getBoxitySettings().cameraSensitivity;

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

function createBrainrotMesh(brainrot) {
  let geo;
  switch (brainrot.shape) {
    case 'sphere': geo = new THREE.SphereGeometry(0.85, 16, 16); break;
    case 'cone': geo = new THREE.ConeGeometry(0.75, 1.5, 16); break;
    case 'octa': geo = new THREE.OctahedronGeometry(0.9); break;
    case 'torus': geo = new THREE.TorusGeometry(0.65, 0.25, 12, 24); break;
    case 'dodeca': geo = new THREE.DodecahedronGeometry(0.9); break;
    case 'torusKnot': geo = new THREE.TorusKnotGeometry(0.6, 0.2, 64, 12); break;
    default: geo = new THREE.BoxGeometry(1.1, 1.1, 1.1);
  }
  const mat = new THREE.MeshStandardMaterial({
    color: brainrot.color,
    emissive: brainrot.color,
    emissiveIntensity: 0.35,
    roughness: 0.2,
    metalness: 0.5
  });
  return new THREE.Mesh(geo, mat);
}

const brainrotById = Object.fromEntries(BRAINROTS.map(b => [b.id, b]));

function placeInMyBase(b) {
  if (myBaseSlots.some(s => s.occupiedBy === b.id)) return;

  let targetSlot = myBaseSlots.find(s => !s.occupiedBy);

  // Si no hay hueco libre, reemplaza el Brainrot de menor valor (income)
  if (!targetSlot) {
    let lowestSlot = null;
    let lowestIncome = Infinity;
    for (const s of myBaseSlots) {
      const current = brainrotById[s.occupiedBy];
      const inc = current ? current.income : 0;
      if (inc < lowestIncome) {
        lowestIncome = inc;
        lowestSlot = s;
      }
    }
    if (!lowestSlot) return;
    // Limpia el mesh/tag anterior
    if (lowestSlot.mesh) {
      scene.remove(lowestSlot.mesh);
      lowestSlot.mesh.geometry?.dispose();
      lowestSlot.mesh.material?.dispose();
    }
    if (lowestSlot.tag) {
      scene.remove(lowestSlot.tag);
      lowestSlot.tag.material?.map?.dispose();
      lowestSlot.tag.material?.dispose();
    }
    targetSlot = lowestSlot;
  }

  targetSlot.occupiedBy = b.id;
  const mesh = createBrainrotMesh(b);
  mesh.position.copy(targetSlot.worldPos);
  const tag = createBillboard(b.name, `+${b.income} 💰/s`, b.color);
  tag.scale.set(3.4, 1.1, 1);
  tag.position.set(targetSlot.worldPos.x, targetSlot.worldPos.y + 1.5, targetSlot.worldPos.z);
  scene.add(mesh, tag);
  targetSlot.mesh = mesh;
  targetSlot.tag = tag;

  updatePassiveIncome();
}

let myBaseSignSprite = null;

function updatePassiveIncome() {
  let total = 0;
  for (const s of myBaseSlots) {
    const b = brainrotById[s.occupiedBy];
    if (b) total += b.income;
  }
  state.passiveIncome = total;
  const hudEl = document.getElementById('passive-income');
  if (hudEl) hudEl.textContent = `+${total.toLocaleString()}/s`;
  if (myBaseSignSprite) {
    myBaseSignSprite.material.map.dispose();
    const newSign = createBillboard('⭐ TU BASE (1)', `💸 +${total.toLocaleString()} Monedas/seg`, '#22c55e');
    myBaseSignSprite.material.map = newSign.material.map;
    myBaseSignSprite.material.needsUpdate = true;
    newSign.material.dispose();
  }
}

function getMaxStageReach() {
  // Nivel 1 → Etapas 1-2 (valor base ~1.5)
  // Cada nivel añade ~1 etapa
  // Nivel 19-20 → Etapa 20
  const baseReach = 1.5;
  const perLevel = 0.95;
  return Math.min(STAGE_COUNT, Math.floor(baseReach + (state.powerLevel - 1) * perLevel));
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

function throwOrbs(charge) {
  const now = performance.now() / 1000;
  if (now - state.lastThrow < state.cooldown) return;

  if (!isInLaunchZone()) {
    showAnnouncement('⚠️ ¡Ve a la Zona de Lanzamiento para tirar orbes!');
    return;
  }

  state.lastThrow = now;
  playTone(320 + charge * 300, 'triangle', 0.15);

  // Calibración precisa:
  // baseSpeed (carga 0) = 12, maxCharge (1.0) añade +22 → 34
  // powerBoost: Nv1=1.0, Nv2=1.095, Nv3=1.19, ... Nv20≈2.81
  // Gravedad: 28 (dt clamp 0.05 → 1.4 por frame)
  // target: Nv1 max charge (~34) → cae entre Etapa 1-2 (dist ~10-20)
  // Nv20 max charge (~34*2.81=95.5) → llega ~200 unidades → Etapa 20
  const powerBoost = 1 + (state.powerLevel - 1) * 0.095;

  for (let i = 0; i < state.multiOrb; i++) {
    const spread = (i - (state.multiOrb - 1) / 2) * 0.15;
    const angle = player.rotation.y + spread;
    const orbMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.38, 16, 16),
      new THREE.MeshStandardMaterial({
        color: 0x00f0ff,
        emissive: 0x0088ff,
        emissiveIntensity: 0.8
      })
    );
    orbMesh.position.copy(player.position).add(new THREE.Vector3(0, 1.5, 0));
    scene.add(orbMesh);

    const speed = (12 + charge * 22) * powerBoost;
    activeOrbs.push({
      mesh: orbMesh,
      vel: new THREE.Vector3(
        -Math.sin(angle) * speed,
        8 + charge * 12,
        -Math.cos(angle) * speed
      ),
      bounces: 0
    });
  }

  updateHUD();
}

function revealBrainrot(pos) {
  const stageReached = getStageAtZ(pos.z);
  const totalLuck = state.luck * stageReached;
  const b = rollBrainrot(totalLuck);
  const stageRewardBonus = Math.round(b.reward * (1 + (stageReached - 1) * 0.25));
  state.coins += stageRewardBonus;
  state.unlocked.add(b.id);
  submitBoxityScore('highest_rarity', b.chance);
  submitBoxityScore('accumulated_coins', stageRewardBonus);
  placeInMyBase(b);

  if (b.chance > state.bestChance) {
    state.bestChance = b.chance;
    document.getElementById('best-rarity').textContent =
      `${b.name} (1 in ${b.chance.toLocaleString()})`;
  }

  updateHUD();
  if (b.tier === 'Raro') {
    shakeTime = 0.5;
    playTone(620, 'sawtooth', 0.45);
    showAnnouncement(
      `🔥 ¡RARO EN ETAPA ${stageReached}! ${b.name} [1 in ${b.chance.toLocaleString()}]`
    );
  } else if (b.tier === 'No Común') {
    playTone(480, 'sine', 0.3);
    showAnnouncement(
      `✨ [Etapa ${stageReached}] ¡${b.name} (1 in ${b.chance.toLocaleString()})!`
    );
  } else {
    playTone(380, 'sine', 0.15);
    showAnnouncement(`Etapa ${stageReached} (Suerte x${stageReached}) -> ${b.name}`);
  }

  const group = new THREE.Group();
  group.position.set(pos.x, 1.3, pos.z);
  const mesh = createBrainrotMesh(b);
  const label = createBillboard(
    b.name,
    `[1 in ${b.chance.toLocaleString()}] • ${b.tier}`,
    b.color
  );
  label.position.y = 1.9;
  group.add(mesh, label);
  scene.add(group);
  spawnedBrainrots.push({ group, mesh, life: 6.5 });
}

function showAnnouncement(text) {
  const el = document.getElementById('announcement');
  el.textContent = text;
  el.classList.remove('hidden');
  clearTimeout(el._timer);
  el._timer = setTimeout(() => el.classList.add('hidden'), 3000);
}

window.addEventListener('mousedown', e => {
  if (e.target.tagName === 'BUTTON' || e.target.closest('.modal-content')) return;
  charging = true;
  chargePower = 0.25;
});

window.addEventListener('mouseup', () => {
  if (!charging) return;
  charging = false;
  throwOrbs(chargePower);
  document.getElementById('power-fill').style.width = '0%';
});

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
  if (charging) return;
  charging = true;
  chargePower = 0.25;
});
function releaseTouchThrow(event) {
  if (!charging) return;
  event.preventDefault();
  charging = false;
  throwOrbs(chargePower);
  document.getElementById('power-fill').style.width = '0%';
}
touchThrow.addEventListener('pointerup', releaseTouchThrow);
touchThrow.addEventListener('pointercancel', releaseTouchThrow);

document.getElementById('btn-auto').onclick = e => {
  state.autoThrow = !state.autoThrow;
  e.target.textContent = `🔄 Auto-Lanzar: ${state.autoThrow ? 'ON' : 'OFF'}`;
  e.target.classList.toggle('active', state.autoThrow);
};

document.getElementById('btn-index').onclick = () => {
  renderIndex();
  document.getElementById('modal-index').classList.remove('hidden');
  showBoxityScreen('panel');
};

document.getElementById('btn-shop').onclick = () => {
  document.getElementById('modal-shop').classList.remove('hidden');
  showBoxityScreen('panel');
};

document.querySelectorAll('.close-btn').forEach(btn => {
  btn.onclick = () => {
    document.getElementById(btn.dataset.close).classList.add('hidden');
    showBoxityScreen('gameplay');
  };
});

document.getElementById('buy-power').onclick = e => {
  if (state.coins < state.powerCost) return;
  state.coins -= state.powerCost;
  state.powerLevel += 1;
  state.powerCost = Math.round(state.powerCost * 1.65);
  e.target.textContent = `${state.powerCost} 💰`;
  const scale = Math.min(2.5, 1 + (state.powerLevel - 1) * 0.12);
  dumbbell.scale.set(scale, scale, scale);
  updateHUD();
};

document.getElementById('buy-luck').onclick = e => {
  if (state.coins < state.luckCost) return;
  state.coins -= state.luckCost;
  state.luck = +(state.luck + 0.5).toFixed(1);
  state.luckCost = Math.round(state.luckCost * 1.7);
  e.target.textContent = `${state.luckCost} 💰`;
  updateHUD();
};

document.getElementById('buy-multi').onclick = e => {
  if (state.coins < state.multiCost || state.multiOrb >= 7) return;
  state.coins -= state.multiCost;
  state.multiOrb += 1;
  state.multiCost = Math.round(state.multiCost * 2.2);
  e.target.textContent = state.multiOrb >= 7 ? 'MÁX' : `${state.multiCost} 💰`;
  updateHUD();
};

document.getElementById('buy-speed').onclick = e => {
  if (state.coins < state.speedCost || state.cooldown <= 0.15) return;
  state.coins -= state.speedCost;
  state.cooldown = Math.max(0.15, +(state.cooldown - 0.1).toFixed(2));
  state.speedCost = Math.round(state.speedCost * 1.8);
  e.target.textContent = state.cooldown <= 0.15 ? 'MÁX' : `${state.speedCost} 💰`;
  updateHUD();
};

function renderIndex() {
  const grid = document.getElementById('index-grid');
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

    if (isUnlocked) {
      card.querySelector('.equip-btn').onclick = () => equipBrainrot(b);
    }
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

function updateHUD() {
  document.getElementById('coins').textContent = state.coins.toLocaleString();
  document.getElementById('power-stat').textContent = `Nv. ${state.powerLevel}`;
  document.getElementById('luck').textContent = `${state.luck}x`;
}
buildWorld();
const clock = new THREE.Clock();
let loadingReported = false;
let reservedAreas = [];

function applyPlatformSettings() {
  const platformSettings = getBoxitySettings();
  musicVolume = platformSettings.musicVolume;
  cameraSensitivity = platformSettings.cameraSensitivity;
  masterGain.gain.setTargetAtTime(
    platformSettings.masterVolume,
    audioCtx.currentTime,
    0.05
  );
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
  charging = false;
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
const moveSpeed = 14 * dt;
let isMoving = false;
if (keys['KeyW'] || keys['ArrowUp']) { player.position.z -= moveSpeed; player.rotation.y = 0; isMoving = true; }
if (keys['KeyS'] || keys['ArrowDown']) { player.position.z += moveSpeed; player.rotation.y = Math.PI; isMoving = true; }
if (keys['KeyA'] || keys['ArrowLeft']) { player.position.x -= moveSpeed; player.rotation.y = Math.PI / 2; isMoving = true; }
if (keys['KeyD'] || keys['ArrowRight']) { player.position.x += moveSpeed; player.rotation.y = -Math.PI / 2; isMoving = true; }
player.position.x = Math.max(-45, Math.min(45, player.position.x));
player.position.z = Math.max(LANE_START_Z + 0.8, Math.min(38, player.position.z));
if (charging) {
  chargePower = Math.min(1, chargePower + dt * 1.4);
  document.getElementById('power-fill').style.width = `${chargePower * 100}%`;
} else if (state.autoThrow) {
  throwOrbs(0.75);
}
for (let i = activeOrbs.length - 1; i >= 0; i--) {
const o = activeOrbs[i];
o.vel.y -= 28 * dt;
o.mesh.position.addScaledVector(o.vel, dt);
if (o.mesh.position.x < -13.5) { o.mesh.position.x = -13.5; o.vel.x *= -0.6; }
if (o.mesh.position.x > 13.5)  { o.mesh.position.x = 13.5;  o.vel.x *= -0.6; }
const minZ = LANE_START_Z - STAGE_COUNT * STAGE_LENGTH + 1;
if (o.mesh.position.z < minZ)  { o.mesh.position.z = minZ;  o.vel.z *= -0.5; }
if (o.mesh.position.y <= 0.45) {
o.mesh.position.y = 0.45;
o.vel.y = Math.abs(o.vel.y) * 0.55;
o.vel.x *= 0.72;
o.vel.z *= 0.72;
o.bounces++;
playTone(220 + o.bounces * 80, 'sine', 0.08);
if (o.bounces >= 2) {
revealBrainrot(o.mesh.position);
scene.remove(o.mesh);
activeOrbs.splice(i, 1);
}
}
}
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
for (const slot of myBaseSlots) {
if (slot.mesh) slot.mesh.rotation.y += 1.5 * dt;
}
if (equippedPetMesh) equippedPetMesh.rotation.y += 3 * dt;
updateEmote(dt, isMoving);
let focusPos = player.position;
if (activeOrbs.length > 0) {
focusPos = activeOrbs[activeOrbs.length - 1].mesh.position;
}
const camTarget = new THREE.Vector3(focusPos.x * 0.5, focusPos.y + 12, focusPos.z + 18);
if (shakeTime > 0) {
shakeTime -= dt;
camTarget.x += (Math.random() - 0.5) * 0.8;
camTarget.y += (Math.random() - 0.5) * 0.8;
}
camera.position.lerp(camTarget, Math.min(0.16, 0.08 * cameraSensitivity));
camera.lookAt(focusPos.x * 0.5, focusPos.y + 1.5, focusPos.z - 4);
renderer.render(scene, camera);
if (!loadingReported) {
  loadingReported = true;
  boxitySdk?.game.loadingEnd();
  startBoxityGameplay();
  showBoxityScreen('gameplay');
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
animate();