import * as THREE from 'three';
import { BRAINROTS, rollBrainrot } from './brainrots.js';

if (window.Legion && window.Legion.SDK) {
  window.Legion.SDK.init({ gameSlug: 'lanza-orbes-para' });
}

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
  speedCost: 150
};

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0f172a);
scene.fog = new THREE.FogExp2(0x0f172a, 0.0035);

const camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 800);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x1e293b, 1.3);
scene.add(hemiLight);
const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
dirLight.position.set(30, 80, 30);
dirLight.castShadow = true;
scene.add(dirLight);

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
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 })
  );
  baseAreaFloor.position.set(0, -1, 18);
  baseAreaFloor.receiveShadow = true;
  world.add(baseAreaFloor);

  const totalLaneLength = STAGE_COUNT * STAGE_LENGTH;
  const laneCenterZ = LANE_START_Z - totalLaneLength / 2;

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

  const borderMat = new THREE.MeshStandardMaterial({
    color: 0x00f0ff,
    emissive: 0x00f0ff,
    emissiveIntensity: 0.6
  });

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.5, totalLaneLength), borderMat);
  leftWall.position.set(-14.4, 0.75, laneCenterZ);
  world.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.5, totalLaneLength), borderMat);
  rightWall.position.set(14.4, 0.75, laneCenterZ);
  world.add(rightWall);

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(29.6, 2.5, 1), borderMat);
  backWall.position.set(0, 1.25, LANE_START_Z - totalLaneLength);
  world.add(backWall);

  const throwLine = new THREE.Mesh(new THREE.BoxGeometry(29.6, 0.35, 0.9), borderMat);
  throwLine.position.set(0, 0.18, LANE_START_Z);
  world.add(throwLine);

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

  scene.add(world);
}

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
  const sign = createBillboard(label, isMine ? "Tus Brainrots" : "Base", hexStr);
  sign.position.set(0, 4.0, -5.0);
  group.add(sign);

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
        mesh: null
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
scene.add(player);

let equippedPetMesh = null;

const keys = {};
window.addEventListener('keydown', e => keys[e.code] = true);
window.addEventListener('keyup', e => keys[e.code] = false);

const activeOrbs = [];
const spawnedBrainrots = [];
let charging = false;
let chargePower = 0.3;
let shakeTime = 0;

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playTone(freq, type = 'sine', duration = 0.2) {
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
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

function placeInMyBase(b) {
  if (myBaseSlots.some(s => s.occupiedBy === b.id)) return;
  const freeSlot = myBaseSlots.find(s => !s.occupiedBy);
  if (!freeSlot) return;

  freeSlot.occupiedBy = b.id;
  const mesh = createBrainrotMesh(b);
  mesh.position.copy(freeSlot.worldPos);
  const tag = createBillboard(b.name, `1 in ${b.chance.toLocaleString()}`, b.color);
  tag.scale.set(3.4, 1.1, 1);
  tag.position.set(freeSlot.worldPos.x, freeSlot.worldPos.y + 1.5, freeSlot.worldPos.z);
  scene.add(mesh, tag);
  freeSlot.mesh = mesh;
}

function throwOrbs(charge) {
  const now = performance.now() / 1000;
  if (now - state.lastThrow < state.cooldown) return;
  state.lastThrow = now;

  playTone(320 + charge * 300, 'triangle', 0.15);

  const powerBoost = 1 + (state.powerLevel - 1) * 0.28;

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
}

function revealBrainrot(pos) {
  const stageReached = getStageAtZ(pos.z);
  const totalLuck = state.luck * stageReached;
  const b = rollBrainrot(totalLuck);
  const stageRewardBonus = Math.round(b.reward * (1 + (stageReached - 1) * 0.25));
  state.coins += stageRewardBonus;
  state.unlocked.add(b.id);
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

document.getElementById('btn-auto').onclick = e => {
  state.autoThrow = !state.autoThrow;
  e.target.textContent = `🔄 Auto-Lanzar: ${state.autoThrow ? 'ON' : 'OFF'}`;
  e.target.classList.toggle('active', state.autoThrow);
};

document.getElementById('btn-index').onclick = () => {
  renderIndex();
  document.getElementById('modal-index').classList.remove('hidden');
};

document.getElementById('btn-shop').onclick = () => {
  document.getElementById('modal-shop').classList.remove('hidden');
};

document.querySelectorAll('.close-btn').forEach(btn => {
  btn.onclick = () => document.getElementById(btn.dataset.close).classList.add('hidden');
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
}

function updateHUD() {
  document.getElementById('coins').textContent = state.coins.toLocaleString();
  document.getElementById('power-stat').textContent = `Nv. ${state.powerLevel}`;
  document.getElementById('luck').textContent = `${state.luck}x`;
}
buildWorld();
const clock = new THREE.Clock();
function animate() {
requestAnimationFrame(animate);
const dt = Math.min(clock.getDelta(), 0.05);
const moveSpeed = 14 * dt;
if (keys['KeyW'] || keys['ArrowUp']) { player.position.z -= moveSpeed; player.rotation.y = 0; }
if (keys['KeyS'] || keys['ArrowDown']) { player.position.z += moveSpeed; player.rotation.y = Math.PI; }
if (keys['KeyA'] || keys['ArrowLeft']) { player.position.x -= moveSpeed; player.rotation.y = Math.PI / 2; }
if (keys['KeyD'] || keys['ArrowRight']) { player.position.x += moveSpeed; player.rotation.y = -Math.PI / 2; }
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
camera.position.lerp(camTarget, 0.08);
camera.lookAt(focusPos.x * 0.5, focusPos.y + 1.5, focusPos.z - 4);
renderer.render(scene, camera);
}
window.addEventListener('resize', () => {
camera.aspect = window.innerWidth / window.innerHeight;
camera.updateProjectionMatrix();
renderer.setSize(window.innerWidth, window.innerHeight);
});
updateHUD();
animate();