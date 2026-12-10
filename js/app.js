import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { BOUQUET_THEMES, buildBouquet3D } from './flowers3d.js?v=3';

const RECIPIENT_NAME = 'Sheldry';

const DEFAULT_MESSAGES = [
  `${RECIPIENT_NAME}, entre miles de flores, siempre elegiría aquella que me recuerda a ti.`,
  `Si el amor floreciera en palabras, mi jardín llevaría tu nombre, mi reina ${RECIPIENT_NAME}.`,
  'Cada pétalo de este ramo guarda un pensamiento, y cada pensamiento es para ti.',
  'No necesito primavera para florecer por ti.',
  'Este ramo no tiene edad ni fecha de caducidad; gira contigo mientras quieras mirarlo.',
  `En un universo de estrellas fugaces, tú eres la luz que siempre quiero seguir, ${RECIPIENT_NAME}.`,
];

const isTouchDevice = window.matchMedia('(pointer: coarse)').matches;

const state = {
  themeKey: 'clasico',
  messages: [...DEFAULT_MESSAGES],
  paused: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  speed: 0.32,
  msgIndex: 0,
  msgStartedAt: performance.now(),
};

// DOM Elements
const canvas = document.getElementById('scene-canvas');
const hintEl = document.getElementById('interaction-hint');
const messageEl = document.getElementById('typewriter-text');
const flowerToastEl = document.getElementById('flower-toast');
const flowerToastNameEl = document.getElementById('flower-toast-name');
const flowerToastDescEl = document.getElementById('flower-toast-desc');

const bgMusic = document.getElementById('bg-music');
const soundNoticeEl = document.getElementById('sound-notice');
const soundNoticeBtn = document.getElementById('sound-notice-btn');
const soundNoticeTitleEl = document.getElementById('sound-notice-title');
const soundNoticeDescEl = document.getElementById('sound-notice-desc');

if (hintEl && !isTouchDevice) {
  hintEl.textContent = 'Arrastra para girar · Rueda para zoom · Toca una flor';
}

// Background Music: Milo J MP3 in continuous loop + Autoplay + Romantic Volume Prompt
let musicPlaying = false;
let noticeHideTimer = null;
let lastUnlockedAt = 0;

function scheduleNoticeFade(delayMs = 8500) {
  if (noticeHideTimer) window.clearTimeout(noticeHideTimer);
  noticeHideTimer = window.setTimeout(() => {
    soundNoticeEl.classList.add('is-hidden');
  }, delayMs);
}

function updateSoundNotice(isBlocked) {
  soundNoticeEl.classList.remove('is-hidden');
  if (isBlocked) {
    soundNoticeTitleEl.textContent = `Sube el volumen de tu celular, mi reina ${RECIPIENT_NAME}`;
    soundNoticeDescEl.textContent =
      'Toca aquí o cualquier flor para que suene la melodía en bucle y te acompañe ♥';
  } else {
    soundNoticeTitleEl.textContent = `♫ Suena la canción para ti, ${RECIPIENT_NAME}`;
    soundNoticeDescEl.textContent =
      'Si sientes el volumen bajito en tu celular, súbelo un poquito para que cada nota te abrace conmigo ♥';
    scheduleNoticeFade(9000);
  }
}

async function startBackgroundMusic() {
  if (!bgMusic) return false;
  bgMusic.loop = true;
  bgMusic.volume = 0.85;
  try {
    await bgMusic.play();
    musicPlaying = true;
    lastUnlockedAt = performance.now();
    updateSoundNotice(false);
    return true;
  } catch {
    musicPlaying = false;
    updateSoundNotice(true);
    return false;
  }
}

// Attempt immediate autoplay as soon as page opens
startBackgroundMusic();

// Also unlock audio automatically on the first tap/interaction anywhere on mobile
const unlockOnFirstGesture = async () => {
  if (!musicPlaying) {
    const started = await startBackgroundMusic();
    if (started) {
      detachUnlockListeners();
    }
  } else {
    detachUnlockListeners();
  }
};

function detachUnlockListeners() {
  document.removeEventListener('pointerdown', unlockOnFirstGesture);
  document.removeEventListener('keydown', unlockOnFirstGesture);
}

document.addEventListener('pointerdown', unlockOnFirstGesture, { passive: true });
document.addEventListener('keydown', unlockOnFirstGesture, { passive: true });

soundNoticeBtn.addEventListener('click', async (e) => {
  e.stopPropagation();
  if (!musicPlaying) {
    await startBackgroundMusic();
  } else if (performance.now() - lastUnlockedAt > 800) {
    soundNoticeEl.classList.add('is-hidden');
  }
});

// Lightweight Mobile-First WebGL Renderer
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: true,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isTouchDevice ? 1.5 : 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.16;
renderer.shadowMap.enabled = false;

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 45);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.065;
controls.enablePan = false;
controls.rotateSpeed = isTouchDevice ? 0.85 : 0.75;
controls.zoomSpeed = 0.85;
controls.minDistance = 1.85;
controls.maxDistance = 8.0;
controls.maxPolarAngle = Math.PI * 0.78;
controls.minPolarAngle = Math.PI * 0.14;

function updateCameraLayout(resetPose = false) {
  const w = Math.max(1, window.innerWidth);
  const h = Math.max(1, window.innerHeight);
  const aspect = w / h;
  const isPortrait = aspect < 0.95;

  camera.fov = isPortrait ? 45 : 40;
  camera.aspect = aspect;
  camera.updateProjectionMatrix();

  const halfRad = THREE.MathUtils.degToRad(camera.fov * 0.5);
  const distForWidth = 1.06 / (Math.tan(halfRad) * Math.max(0.42, aspect));
  const idealDist = isPortrait ? Math.max(4.45, Math.min(6.4, distForWidth)) : 4.05;
  const targetY = isPortrait ? -0.22 : -0.08;

  controls.maxDistance = Math.max(7.5, idealDist + 2.2);

  if (resetPose) {
    controls.target.set(0, targetY, 0);
    camera.position.set(0, targetY + (isPortrait ? 0.72 : 0.82), idealDist);
    controls.update();
  }
}

updateCameraLayout(true);

// Soft 3-Point Studio Lighting
const hemiLight = new THREE.HemisphereLight('#fff0f6', '#231833', 1.18);
scene.add(hemiLight);

const keyLight = new THREE.DirectionalLight('#fff5eb', 2.05);
keyLight.position.set(2.6, 4.0, 3.4);
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight('#ff85a9', 1.38);
rimLight.position.set(-3.0, 2.0, -2.6);
scene.add(rimLight);

const fillLight = new THREE.PointLight('#a6ccff', 0.95, 12);
fillLight.position.set(0, -1.4, 2.5);
scene.add(fillLight);

// Lightweight Starfield
const starCount = isTouchDevice ? 130 : 200;
const starPos = new Float32Array(starCount * 3);
const starColors = new Float32Array(starCount * 3);
for (let i = 0; i < starCount; i++) {
  const r = 4.5 + Math.random() * 12;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
  starPos[i * 3 + 1] = r * Math.cos(phi);
  starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

  const tint = new THREE.Color().setHSL(0.92 + Math.random() * 0.16, 0.55, 0.8);
  starColors[i * 3] = tint.r;
  starColors[i * 3 + 1] = tint.g;
  starColors[i * 3 + 2] = tint.b;
}
const starGeom = new THREE.BufferGeometry();
starGeom.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
starGeom.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
const starMat = new THREE.PointsMaterial({
  size: 0.055,
  vertexColors: true,
  transparent: true,
  opacity: 0.82,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
const starField = new THREE.Points(starGeom, starMat);
scene.add(starField);

// Instanced Floating Falling Petals (1 single draw call)
const PETAL_COUNT = isTouchDevice ? 24 : 34;
const floatingData = [];
const miniPetalGeom = new THREE.PlaneGeometry(0.08, 0.11, 2, 3);
const posAttr = miniPetalGeom.attributes.position;
for (let i = 0; i < posAttr.count; i++) {
  const x = posAttr.getX(i);
  const y = posAttr.getY(i);
  posAttr.setZ(i, Math.sin(y * 16) * 0.014 - x * x * 1.1);
}
miniPetalGeom.computeVertexNormals();

const floatingMat = new THREE.MeshBasicMaterial({
  color: '#ffffff',
  side: THREE.DoubleSide,
  transparent: true,
  opacity: 0.82,
});
const floatingInstanced = new THREE.InstancedMesh(miniPetalGeom, floatingMat, PETAL_COUNT);
floatingInstanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
scene.add(floatingInstanced);

const _petalDummy = new THREE.Object3D();
const _tempColor = new THREE.Color();

function resetFloatingData(item, randomY = false) {
  const angle = Math.random() * Math.PI * 2;
  const dist = 0.85 + Math.random() * 2.5;
  item.x = Math.cos(angle) * dist;
  item.y = randomY ? -1.8 + Math.random() * 4.3 : 2.4 + Math.random() * 0.8;
  item.z = Math.sin(angle) * dist;
  item.rx = Math.random() * 3;
  item.ry = Math.random() * 3;
  item.rz = Math.random() * 3;
}

for (let i = 0; i < PETAL_COUNT; i++) {
  const item = {
    x: 0,
    y: 0,
    z: 0,
    rx: 0,
    ry: 0,
    rz: 0,
    vy: 0.16 + Math.random() * 0.2,
    swayAmp: 0.22 + Math.random() * 0.34,
    swayFreq: 0.8 + Math.random() * 1.0,
    phase: Math.random() * Math.PI * 2,
    spinX: (Math.random() - 0.5) * 1.3,
    spinY: (Math.random() - 0.5) * 1.3,
  };
  resetFloatingData(item, true);
  floatingData.push(item);
}

function colorizeFloatingPetals(colors) {
  for (let i = 0; i < PETAL_COUNT; i++) {
    _tempColor.set(colors[i % colors.length]);
    floatingInstanced.setColorAt(i, _tempColor);
  }
  if (floatingInstanced.instanceColor) {
    floatingInstanced.instanceColor.needsUpdate = true;
  }
}

// Burst Petals when Sheldry taps a flower
const burstGroup = new THREE.Group();
scene.add(burstGroup);
const burstPetals = [];

function spawnFlowerBurst(worldPos, colorHex) {
  const count = isTouchDevice ? 10 : 14;
  for (let i = 0; i < count; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.95,
    });
    const mesh = new THREE.Mesh(miniPetalGeom, mat);
    mesh.position.copy(worldPos);
    const theta = Math.random() * Math.PI * 2;
    const speed = 0.65 + Math.random() * 1.0;
    burstGroup.add(mesh);
    burstPetals.push({
      mesh,
      vx: Math.cos(theta) * speed,
      vy: 0.75 + Math.random() * 1.0,
      vz: Math.sin(theta) * speed,
      life: 1.0,
    });
  }
}

// Build Bouquet
const { bouquet: currentBouquet, flowerGroups: currentFlowerGroups, theme: currentTheme } =
  buildBouquet3D(state.themeKey);
document.documentElement.style.setProperty('--bg-top', currentTheme.bgTop);
document.documentElement.style.setProperty('--bg-bottom', currentTheme.bgBottom);
document.documentElement.style.setProperty('--accent', currentTheme.roseOuter);
scene.add(currentBouquet);
colorizeFloatingPetals(currentTheme.particleColors);

let activePulse = null;

// Interactive Flower Tap (Raycaster)
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let pointerDownPos = { x: 0, y: 0 };
let toastTimer = null;

function showFlowerToast(name, meaning) {
  flowerToastNameEl.textContent = name;
  flowerToastDescEl.textContent = meaning;
  flowerToastEl.hidden = false;
  flowerToastEl.classList.add('is-visible');
  if (toastTimer) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    flowerToastEl.classList.remove('is-visible');
  }, 4200);
}

canvas.addEventListener('pointerdown', (e) => {
  pointerDownPos = { x: e.clientX, y: e.clientY };
});

canvas.addEventListener('pointerup', (e) => {
  const dx = e.clientX - pointerDownPos.x;
  const dy = e.clientY - pointerDownPos.y;
  if (Math.hypot(dx, dy) > 8) return;

  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);

  const hits = raycaster.intersectObjects(currentFlowerGroups, true);
  if (hits.length > 0) {
    const hit = hits[0];
    const flowerGroup = hit.object.userData.flowerGroup;
    if (flowerGroup) {
      activePulse = {
        group: flowerGroup,
        baseScale: flowerGroup.userData.origScale ?? flowerGroup.scale.x,
        t: 0,
      };
      flowerGroup.userData.origScale = activePulse.baseScale;

      const worldPos = new THREE.Vector3();
      flowerGroup.getWorldPosition(worldPos);
      spawnFlowerBurst(worldPos, currentTheme.roseAccent);
      showFlowerToast(
        flowerGroup.userData.flowerLabel || 'Flor del Ramo',
        flowerGroup.userData.flowerMeaning || 'Un detalle pensado especialmente para ti.'
      );
    }
  }
});

// Resize & orientation change handler
let resizeRaf = 0;
window.addEventListener('resize', () => {
  if (resizeRaf) cancelAnimationFrame(resizeRaf);
  resizeRaf = requestAnimationFrame(() => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isTouchDevice ? 1.5 : 2));
    renderer.setSize(w, h);
    updateCameraLayout(false);
  });
});

let lastTypedCount = -1;
let lastMsgIdx = -1;
function updateTypewriter(now) {
  const msg = state.messages[state.msgIndex] || '';
  const elapsed = (now - state.msgStartedAt) / 1000;
  const cps = 26;
  const typeDur = msg.length / cps;
  const holdDur = 4.4;

  if (elapsed < typeDur) {
    const count = Math.floor(elapsed * cps);
    if (count !== lastTypedCount || lastMsgIdx !== state.msgIndex) {
      messageEl.textContent = msg.slice(0, count);
      messageEl.classList.add('is-typing');
      lastTypedCount = count;
      lastMsgIdx = state.msgIndex;
    }
  } else if (elapsed < typeDur + holdDur) {
    if (lastTypedCount !== msg.length || lastMsgIdx !== state.msgIndex) {
      messageEl.textContent = msg;
      messageEl.classList.remove('is-typing');
      lastTypedCount = msg.length;
      lastMsgIdx = state.msgIndex;
    }
  } else {
    state.msgIndex = (state.msgIndex + 1) % state.messages.length;
    state.msgStartedAt = now;
    lastTypedCount = -1;
  }
}

// Initial floating petal matrix upload
for (let i = 0; i < PETAL_COUNT; i++) {
  const p = floatingData[i];
  _petalDummy.position.set(p.x, p.y, p.z);
  _petalDummy.rotation.set(p.rx, p.ry, p.rz);
  _petalDummy.updateMatrix();
  floatingInstanced.setMatrixAt(i, _petalDummy.matrix);
}
floatingInstanced.instanceMatrix.needsUpdate = true;

let lastFrame = performance.now();
function animate(now) {
  requestAnimationFrame(animate);
  if (document.hidden) {
    lastFrame = now;
    return;
  }

  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  const tSec = now * 0.001;

  if (!state.paused) {
    currentBouquet.rotation.y += state.speed * dt;
    currentBouquet.position.y = Math.sin(tSec * 1.15) * 0.04;
    currentBouquet.rotation.z = Math.sin(tSec * 0.8) * 0.022;

    for (let i = 0; i < PETAL_COUNT; i++) {
      const p = floatingData[i];
      p.y -= p.vy * dt;
      p.x += Math.cos(tSec * p.swayFreq + p.phase) * p.swayAmp * dt;
      p.rx += p.spinX * dt;
      p.ry += p.spinY * dt;
      if (p.y < -2.1) {
        resetFloatingData(p, false);
      }
      _petalDummy.position.set(p.x, p.y, p.z);
      _petalDummy.rotation.set(p.rx, p.ry, p.rz);
      _petalDummy.updateMatrix();
      floatingInstanced.setMatrixAt(i, _petalDummy.matrix);
    }
    floatingInstanced.instanceMatrix.needsUpdate = true;
    starField.rotation.y += 0.016 * dt;
  }

  if (activePulse) {
    activePulse.t += dt * 4.5;
    const bounce = 1 + Math.sin(activePulse.t * Math.PI) * 0.16 * Math.exp(-activePulse.t * 0.8);
    activePulse.group.scale.setScalar(activePulse.baseScale * bounce);
    if (activePulse.t >= 2.2) {
      activePulse.group.scale.setScalar(activePulse.baseScale);
      activePulse = null;
    }
  }

  for (let i = burstPetals.length - 1; i >= 0; i--) {
    const b = burstPetals[i];
    b.life -= dt * 0.72;
    b.vy -= 1.2 * dt;
    b.mesh.position.x += b.vx * dt;
    b.mesh.position.y += b.vy * dt;
    b.mesh.position.z += b.vz * dt;
    b.mesh.rotation.x += 4.5 * dt;
    b.mesh.rotation.y += 3.2 * dt;
    b.mesh.material.opacity = Math.max(0, b.life);
    if (b.life <= 0) {
      b.mesh.material.dispose();
      burstGroup.remove(b.mesh);
      burstPetals.splice(i, 1);
    }
  }

  updateTypewriter(now);
  controls.update();
  renderer.render(scene, camera);
}

requestAnimationFrame(animate);
