import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/**
 * Three curated bouquet palettes & flower arrangements.
 */
export const BOUQUET_THEMES = {
  clasico: {
    id: 'clasico',
    name: 'Clásico Romántico',
    subtitle: 'Rosas carmesí, peonías y girasoles',
    bgTop: '#1d0b16',
    bgBottom: '#07050c',
    roseInner: '#6e071f',
    roseOuter: '#e6224d',
    roseAccent: '#ff7597',
    peonyInner: '#cf4884',
    peonyOuter: '#ffd2e4',
    sunPetal: '#ffbe1a',
    sunTip: '#fff199',
    sunCenter: '#4a2310',
    hydrangeaA: '#9d7bff',
    hydrangeaB: '#7cc4ff',
    lilyInner: '#ff8fb1',
    lilyOuter: '#fff6f9',
    leafBase: '#1d4d35',
    leafTip: '#64c27b',
    wrapOuter: '#f5ece4',
    wrapInner: '#9e6b75',
    ribbon: '#d61c4e',
    particleColors: ['#ff5c8a', '#ffd1dc', '#ffd166', '#ffffff'],
  },
  atardecer: {
    id: 'atardecer',
    name: 'Jardín de Atardecer',
    subtitle: 'Coral dorado, durazno y eucalipto',
    bgTop: '#220f0b',
    bgBottom: '#090507',
    roseInner: '#9e1f18',
    roseOuter: '#ff5d47',
    roseAccent: '#ffad85',
    peonyInner: '#db5c7e',
    peonyOuter: '#ffdbc9',
    sunPetal: '#ffc82e',
    sunTip: '#fff5b3',
    sunCenter: '#522612',
    hydrangeaA: '#ff9e7d',
    hydrangeaB: '#f7b2d9',
    lilyInner: '#ff9b54',
    lilyOuter: '#fff4e8',
    leafBase: '#274e3b',
    leafTip: '#7bc294',
    wrapOuter: '#edd8c2',
    wrapInner: '#96644f',
    ribbon: '#d94f2b',
    particleColors: ['#ff8a5b', '#ffd166', '#ffc2d1', '#fff5e4'],
  },
  nocturno: {
    id: 'nocturno',
    name: 'Noche Estrellada',
    subtitle: 'Magenta lunar, hortensias zafiro y lirios',
    bgTop: '#0d0f28',
    bgBottom: '#04050c',
    roseInner: '#631159',
    roseOuter: '#d938a8',
    roseAccent: '#ffa6e8',
    peonyInner: '#6b70ff',
    peonyOuter: '#dce0ff',
    sunPetal: '#7de2ff',
    sunTip: '#e6fbff',
    sunCenter: '#20295c',
    hydrangeaA: '#8c6eff',
    hydrangeaB: '#5ce1e6',
    lilyInner: '#b599ff',
    lilyOuter: '#f4f6ff',
    leafBase: '#154440',
    leafTip: '#56c7ad',
    wrapOuter: '#e0e8f8',
    wrapInner: '#535f8a',
    ribbon: '#8338ec',
    particleColors: ['#b589ff', '#72efdd', '#ff99e2', '#e0f4ff'],
  },
};

const _dummy = new THREE.Object3D();

/**
 * Create a smooth, sculpted 3D petal BufferGeometry with rounded organic contours.
 * Uses low mobile-friendly segment counts while preserving silky vertex normals.
 */
function createPetalGeometry({
  width = 0.22,
  length = 0.34,
  cup = 0.075,
  curlBack = 0.08,
  ruffle = 0.01,
  segU = 6,
  segV = 8,
  colorBase = new THREE.Color('#800f2f'),
  colorTip = new THREE.Color('#ff758f'),
  shape = 'rounded', // 'rounded' | 'tapered'
}) {
  const geom = new THREE.BufferGeometry();
  const positions = [];
  const colors = [];
  const uvs = [];
  const indices = [];

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV; // 0 = base, 1 = tip

    // Smooth upper-lip curl starting gently past the petal belly
    const curlT = Math.max(0, (v - 0.48) / 0.52);

    for (let iu = 0; iu <= segU; iu++) {
      const u = (iu / segU) * 2 - 1; // -1..1 across width

      let x;
      let y;
      let cupZ;
      if (shape === 'tapered') {
        // Soft rounded-lanceolate petal (sunflower, lily, leaf) — never needle-sharp
        const bell = Math.sin(Math.pow(v, 0.58) * Math.PI * 0.92);
        const span = 0.14 + 0.86 * Math.max(0.18, bell);
        x = width * 0.5 * Math.sin(u * 1.1) * span;
        y = length * v * (0.78 + 0.22 * Math.cos(u * 1.2));
        cupZ = Math.cos(u * 1.1) * cup * Math.sin(v * Math.PI * 0.9);
      } else {
        // Lush broad rounded petal top (rose, peony, hydrangea) — zero pointed spikes
        const span = 0.18 + 0.82 * Math.pow(v, 0.52);
        x = width * 0.5 * Math.sin(u * 1.28) * span;
        y = length * v * (0.75 + 0.25 * Math.cos(u * 1.28));
        cupZ = Math.cos(u * 1.15) * cup * Math.sin(v * Math.PI * 0.92);
      }

      const archZ =
        Math.sin(v * Math.PI * 0.8) * cup * 0.95 -
        Math.pow(curlT, 2.0) * curlBack * (0.65 + 0.35 * Math.cos(u * 1.1));
      const waveZ = Math.sin(u * Math.PI * 2.0) * ruffle * v * v;
      const z = archZ + cupZ + waveZ;

      positions.push(x, y, z);
      uvs.push((u + 1) * 0.5, v);

      const c = colorBase.clone().lerp(colorTip, Math.pow(v, 0.72));
      colors.push(c.r, c.g, c.b);
    }
  }

  const rowStride = segU + 1;
  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * rowStride + iu;
      const b = a + 1;
      const c = (iv + 1) * rowStride + iu;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  geom.setIndex(indices);
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.computeVertexNormals();
  return geom;
}

/**
 * Lightweight velvet-like material tuned for mobile GPUs (no heavy physical sheen/shadows).
 */
function makePetalMaterial(glowHex, roughness = 0.56) {
  return new THREE.MeshStandardMaterial({
    vertexColors: true,
    side: THREE.DoubleSide,
    roughness,
    metalness: 0.02,
    emissive: new THREE.Color(glowHex),
    emissiveIntensity: 0.08,
  });
}

function buildInstancedMesh(geom, mat, matrices) {
  const inst = new THREE.InstancedMesh(geom, mat, matrices.length);
  for (let i = 0; i < matrices.length; i++) {
    inst.setMatrixAt(i, matrices[i]);
  }
  inst.instanceMatrix.needsUpdate = true;
  inst.computeBoundingSphere();
  return inst;
}

function tagFlower(group, label, meaning) {
  group.userData.flowerLabel = label;
  group.userData.flowerMeaning = meaning;
  group.traverse((obj) => {
    if (obj.isMesh) {
      obj.userData.flowerGroup = group;
    }
  });
  return group;
}

/**
 * Create a soft, full 3D rose using InstancedMesh petals (3 draw calls total).
 */
function createRose(theme, scale = 1.0, accentVariant = false) {
  const group = new THREE.Group();
  const baseCol = new THREE.Color(theme.roseInner);
  const tipCol = new THREE.Color(accentVariant ? theme.roseAccent : theme.roseOuter);
  const mat = makePetalMaterial(accentVariant ? theme.roseAccent : theme.roseOuter, 0.52);

  // Soft rounded inner heart bud
  const budGeom = new THREE.SphereGeometry(0.078, 12, 10);
  const budCols = [];
  const posAttr = budGeom.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const t = THREE.MathUtils.clamp((posAttr.getY(i) + 0.078) / 0.156, 0, 1);
    const c = baseCol.clone().lerp(tipCol, t * 0.55);
    budCols.push(c.r, c.g, c.b);
  }
  budGeom.setAttribute('color', new THREE.Float32BufferAttribute(budCols, 3));
  const bud = new THREE.Mesh(budGeom, mat);
  bud.position.y = 0.12;
  bud.scale.set(0.95, 1.35, 0.95);
  group.add(bud);

  const petalGeom = createPetalGeometry({
    width: 0.25,
    length: 0.28,
    cup: 0.088,
    curlBack: 0.065,
    ruffle: 0.008,
    segU: 6,
    segV: 8,
    colorBase: baseCol.clone().lerp(tipCol, 0.15),
    colorTip: tipCol.clone().offsetHSL(0, 0, 0.04),
    shape: 'rounded',
  });

  const petalCount = 21;
  const goldenAngle = 2.399963229728653;
  const matrices = [];
  const pivot = new THREE.Object3D();
  const child = new THREE.Object3D();
  pivot.add(child);

  for (let i = 0; i < petalCount; i++) {
    const t = i / (petalCount - 1);
    const angle = i * goldenAngle;
    const radius = 0.036 + 0.095 * Math.pow(t, 0.88);
    const tilt = 0.24 + 0.68 * Math.pow(t, 0.92);
    const s = 0.66 + 0.48 * t;

    pivot.rotation.set(0, angle, 0);
    child.position.set(0, 0.03 + 0.025 * (1 - t), radius);
    child.rotation.set(tilt, 0, 0);
    child.scale.set(s * (0.95 + 0.2 * t), s, s);
    pivot.updateMatrixWorld(true);
    matrices.push(child.matrixWorld.clone());
  }

  group.add(buildInstancedMesh(petalGeom, mat, matrices));

  // Green calyx sepals underneath (1 instanced draw call)
  const sepalMat = makePetalMaterial(theme.leafTip, 0.62);
  const sepalGeom = createPetalGeometry({
    width: 0.075,
    length: 0.18,
    cup: 0.025,
    curlBack: 0.05,
    ruffle: 0.003,
    segU: 4,
    segV: 5,
    colorBase: new THREE.Color(theme.leafBase),
    colorTip: new THREE.Color(theme.leafTip),
    shape: 'tapered',
  });
  const sepalMatrices = [];
  for (let k = 0; k < 5; k++) {
    pivot.rotation.set(0, (k / 5) * Math.PI * 2, 0);
    child.position.set(0, 0.01, 0.045);
    child.rotation.set(1.22, 0, 0);
    child.scale.setScalar(1);
    pivot.updateMatrixWorld(true);
    sepalMatrices.push(child.matrixWorld.clone());
  }
  group.add(buildInstancedMesh(sepalGeom, sepalMat, sepalMatrices));

  group.scale.setScalar(scale);
  return tagFlower(
    group,
    accentVariant ? 'Rosa Rubor' : 'Rosa Carmesí',
    'Símbolo de amor profundo, ternura y admiración sincera.'
  );
}

/**
 * Create a lush ruffled peony bloom (2 draw calls total).
 */
function createPeony(theme, scale = 1.0) {
  const group = new THREE.Group();
  const baseCol = new THREE.Color(theme.peonyInner);
  const tipCol = new THREE.Color(theme.peonyOuter);
  const mat = makePetalMaterial(theme.peonyOuter, 0.56);

  // Golden stamen center
  const centerMat = new THREE.MeshStandardMaterial({
    color: '#ffd166',
    emissive: '#8f5d00',
    emissiveIntensity: 0.28,
    roughness: 0.48,
  });
  const center = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 8), centerMat);
  center.position.y = 0.085;
  center.scale.y = 0.62;
  group.add(center);

  const petalGeom = createPetalGeometry({
    width: 0.26,
    length: 0.29,
    cup: 0.095,
    curlBack: 0.055,
    ruffle: 0.02,
    segU: 6,
    segV: 8,
    colorBase: baseCol,
    colorTip: tipCol,
    shape: 'rounded',
  });

  const rings = [
    { count: 6, radius: 0.04, tilt: 0.34, y: 0.055, s: 0.66 },
    { count: 8, radius: 0.072, tilt: 0.62, y: 0.042, s: 0.85 },
    { count: 10, radius: 0.105, tilt: 0.90, y: 0.025, s: 1.0 },
  ];

  const matrices = [];
  const pivot = new THREE.Object3D();
  const child = new THREE.Object3D();
  pivot.add(child);

  rings.forEach((ring, ri) => {
    for (let i = 0; i < ring.count; i++) {
      pivot.rotation.set(0, (i / ring.count) * Math.PI * 2 + ri * 0.45, 0);
      child.position.set(0, ring.y, ring.radius);
      child.rotation.set(ring.tilt + (i % 2 === 0 ? 0.05 : -0.04), 0, 0);
      child.scale.setScalar(ring.s);
      pivot.updateMatrixWorld(true);
      matrices.push(child.matrixWorld.clone());
    }
  });

  group.add(buildInstancedMesh(petalGeom, mat, matrices));

  group.scale.setScalar(scale);
  return tagFlower(
    group,
    'Peonía de Seda',
    'Representa romance, buena fortuna y momentos inolvidables.'
  );
}

/**
 * Create a warm 3D sunflower with soft golden rounded-tip petals (3 draw calls total).
 */
function createSunflower(theme, scale = 1.0) {
  const group = new THREE.Group();

  const discMat = new THREE.MeshStandardMaterial({
    color: theme.sunCenter,
    roughness: 0.85,
  });
  const baseDisc = new THREE.Mesh(new THREE.SphereGeometry(0.145, 16, 10), discMat);
  baseDisc.scale.set(1, 0.44, 1);
  baseDisc.position.y = 0.045;
  group.add(baseDisc);

  const seedMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(theme.sunCenter).offsetHSL(0.02, 0.12, 0.14),
    roughness: 0.72,
  });
  const seedGeom = new THREE.SphereGeometry(0.014, 5, 4);
  const seedCount = 44;
  const seedMatrices = [];
  for (let i = 0; i < seedCount; i++) {
    const f = Math.sqrt((i + 0.5) / seedCount);
    const ang = i * 2.3999632;
    const r = 0.13 * f;
    _dummy.position.set(r * Math.cos(ang), 0.068 + 0.032 * (1 - f * f), r * Math.sin(ang));
    _dummy.rotation.set(0, 0, 0);
    _dummy.scale.setScalar(0.8 + 0.35 * (1 - f));
    _dummy.updateMatrix();
    seedMatrices.push(_dummy.matrix.clone());
  }
  group.add(buildInstancedMesh(seedGeom, seedMat, seedMatrices));

  const petalMat = makePetalMaterial(theme.sunTip, 0.48);
  const petalGeom = createPetalGeometry({
    width: 0.105,
    length: 0.26,
    cup: 0.024,
    curlBack: 0.055,
    ruffle: 0.004,
    segU: 4,
    segV: 6,
    colorBase: new THREE.Color(theme.sunPetal),
    colorTip: new THREE.Color(theme.sunTip),
    shape: 'tapered',
  });

  const petalMatrices = [];
  const pivot = new THREE.Object3D();
  const child = new THREE.Object3D();
  pivot.add(child);

  for (let ring = 0; ring < 2; ring++) {
    const count = 13;
    for (let i = 0; i < count; i++) {
      pivot.rotation.set(0, (i / count) * Math.PI * 2 + ring * (Math.PI / count), 0);
      child.position.set(0, 0.048 - ring * 0.01, 0.115);
      child.rotation.set(1.22 + ring * 0.12, 0, 0);
      child.scale.setScalar(ring === 0 ? 0.94 : 1.02);
      pivot.updateMatrixWorld(true);
      petalMatrices.push(child.matrixWorld.clone());
    }
  }
  group.add(buildInstancedMesh(petalGeom, petalMat, petalMatrices));

  group.scale.setScalar(scale);
  return tagFlower(
    group,
    'Girasol Radiante',
    'Alegría constante, luz y fidelidad que siempre sigue al sol.'
  );
}

/**
 * Create an elegant 6-petal lily bloom with delicate stamens (3 draw calls total).
 */
function createLily(theme, scale = 1.0) {
  const group = new THREE.Group();
  const mat = makePetalMaterial(theme.lilyOuter, 0.42);
  const petalGeom = createPetalGeometry({
    width: 0.17,
    length: 0.36,
    cup: 0.052,
    curlBack: 0.12,
    ruffle: 0.008,
    segU: 6,
    segV: 8,
    colorBase: new THREE.Color(theme.lilyInner),
    colorTip: new THREE.Color(theme.lilyOuter),
    shape: 'tapered',
  });

  const pivot = new THREE.Object3D();
  const child = new THREE.Object3D();
  pivot.add(child);
  const petalMatrices = [];
  for (let i = 0; i < 6; i++) {
    pivot.rotation.set(0, (i / 6) * Math.PI * 2, 0);
    child.position.set(0, 0.02, 0.028);
    child.rotation.set(i % 2 === 0 ? 0.72 : 0.88, 0, 0);
    child.scale.setScalar(1);
    pivot.updateMatrixWorld(true);
    petalMatrices.push(child.matrixWorld.clone());
  }
  group.add(buildInstancedMesh(petalGeom, mat, petalMatrices));

  // Graceful stamens (instanced)
  const stamenMat = new THREE.MeshStandardMaterial({ color: '#d9ed92', roughness: 0.5 });
  const antherMat = new THREE.MeshStandardMaterial({
    color: '#ffb703',
    emissive: '#7a5200',
    emissiveIntensity: 0.35,
    roughness: 0.4,
  });
  const stemGeom = new THREE.CylinderGeometry(0.005, 0.007, 0.2, 5);
  const tipGeom = new THREE.SphereGeometry(0.015, 6, 5);
  const stemMatrices = [];
  const tipMatrices = [];

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.25;
    _dummy.position.set(Math.cos(a) * 0.036, 0.12, Math.sin(a) * 0.036);
    _dummy.rotation.set(Math.sin(a) * 0.26, 0, -Math.cos(a) * 0.26);
    _dummy.scale.setScalar(1);
    _dummy.updateMatrix();
    stemMatrices.push(_dummy.matrix.clone());

    _dummy.position.set(Math.cos(a) * 0.064, 0.21, Math.sin(a) * 0.064);
    _dummy.rotation.set(0, 0, 0);
    _dummy.scale.set(1.4, 0.7, 0.8);
    _dummy.updateMatrix();
    tipMatrices.push(_dummy.matrix.clone());
  }
  group.add(buildInstancedMesh(stemGeom, stamenMat, stemMatrices));
  group.add(buildInstancedMesh(tipGeom, antherMat, tipMatrices));

  group.scale.setScalar(scale);
  return tagFlower(
    group,
    'Lirio Estelar',
    'Elegancia pura, devoción y promesas llenas de luz.'
  );
}

/**
 * Create a pastel hydrangea cluster in 1 single InstancedMesh draw call.
 */
function createHydrangea(theme, scale = 1.0) {
  const group = new THREE.Group();
  const colA = new THREE.Color(theme.hydrangeaA);
  const colB = new THREE.Color(theme.hydrangeaB);
  const mat = makePetalMaterial(theme.hydrangeaB, 0.54);

  const floretGeom = createPetalGeometry({
    width: 0.098,
    length: 0.105,
    cup: 0.028,
    curlBack: 0.025,
    ruffle: 0.003,
    segU: 4,
    segV: 5,
    colorBase: colA,
    colorTip: colB,
    shape: 'rounded',
  });

  const floretCount = 12;
  const matrices = [];
  const floret = new THREE.Object3D();
  const pPivot = new THREE.Object3D();
  const pMesh = new THREE.Object3D();
  floret.add(pPivot);
  pPivot.add(pMesh);

  for (let i = 0; i < floretCount; i++) {
    const t = i / floretCount;
    const phi = Math.acos(1 - 0.7 * t);
    const theta = i * 2.3999632;
    const r = 0.175;

    const pos = new THREE.Vector3(
      r * Math.sin(phi) * Math.cos(theta),
      r * Math.cos(phi) - 0.02,
      r * Math.sin(phi) * Math.sin(theta)
    );
    floret.position.copy(pos);
    floret.lookAt(pos.clone().multiplyScalar(2));
    floret.rotateX(Math.PI * 0.5);

    for (let p = 0; p < 4; p++) {
      pPivot.rotation.set(0, (p / 4) * Math.PI * 2, 0);
      pMesh.rotation.set(1.12, 0, 0);
      floret.updateMatrixWorld(true);
      matrices.push(pMesh.matrixWorld.clone());
    }
  }

  group.add(buildInstancedMesh(floretGeom, mat, matrices));

  group.scale.setScalar(scale);
  return tagFlower(
    group,
    'Hortensia Celeste',
    'Gratitud, armonía y emociones sinceras del corazón.'
  );
}

/**
 * Create delicate white baby's breath sprig (2 draw calls total).
 */
function createBabysBreath(theme, scale = 1.0) {
  const group = new THREE.Group();
  const blossomMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    emissive: '#ffeef4',
    emissiveIntensity: 0.35,
    roughness: 0.4,
  });
  const twigMat = new THREE.MeshStandardMaterial({
    color: theme.leafTip,
    roughness: 0.7,
  });
  const dotGeom = new THREE.SphereGeometry(0.022, 6, 5);
  const twigGeoms = [];
  const dotMatrices = [];

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + (i % 3) * 0.4;
    const r = 0.055 + (i % 4) * 0.042;
    const h = 0.04 + ((i * 7) % 10) * 0.018;
    const tip = new THREE.Vector3(Math.cos(a) * r, h, Math.sin(a) * r);

    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.04, 0),
      tip.clone().multiplyScalar(0.55),
      tip,
    ]);
    twigGeoms.push(new THREE.TubeGeometry(curve, 4, 0.004, 4, false));

    _dummy.position.copy(tip);
    _dummy.rotation.set(0, 0, 0);
    _dummy.scale.setScalar(0.82 + (i % 3) * 0.2);
    _dummy.updateMatrix();
    dotMatrices.push(_dummy.matrix.clone());
  }

  const mergedTwigs = mergeGeometries(twigGeoms, false);
  twigGeoms.forEach((g) => g.dispose());
  group.add(new THREE.Mesh(mergedTwigs, twigMat));
  group.add(buildInstancedMesh(dotGeom, blossomMat, dotMatrices));

  group.scale.setScalar(scale);
  return tagFlower(
    group,
    'Nube de Gypsophila',
    'Inocencia, pureza y pequeños destellos de felicidad.'
  );
}

/**
 * Create sculpted pleated conical wrap with natural asymmetric florist collar + satin ribbon.
 */
function createBouquetWrap(theme) {
  const wrapGroup = new THREE.Group();

  const segR = 40;
  const segH = 14;
  const outerCol = new THREE.Color(theme.wrapOuter);
  const innerCol = new THREE.Color(theme.wrapInner);

  const geom = new THREE.BufferGeometry();
  const positions = [];
  const colors = [];
  const indices = [];

  for (let ih = 0; ih <= segH; ih++) {
    const t = ih / segH; // 0 bottom tip -> 1 collar rim
    const y = -1.16 + t * 1.15;
    const waistPinch = 0.055 * Math.exp(-Math.pow((t - 0.30) / 0.11, 2));
    const baseR = 0.078 + 0.62 * Math.pow(t, 1.06) - waistPinch;

    for (let ir = 0; ir <= segR; ir++) {
      const ang = (ir / segR) * Math.PI * 2;
      const pleat = 0.022 * t * Math.sin(ang * 7 + t * 1.2);
      // Higher graceful florist collar at the back (-Z), dipped softly at the front (+Z)
      const backLift = 0.16 * Math.pow(t, 2.2) * Math.max(0, -Math.sin(ang));
      const softWave = 0.055 * Math.pow(t, 2.5) * Math.cos(ang * 3 + 0.4);
      const r = baseR + pleat;

      positions.push(r * Math.cos(ang), y + backLift + softWave, r * Math.sin(ang));
      const fold = 0.5 + 0.5 * Math.sin(ang * 7 + t * 1.2);
      const col = innerCol.clone().lerp(outerCol, 0.52 + 0.48 * fold * (0.35 + 0.65 * t));
      colors.push(col.r, col.g, col.b);
    }
  }

  const stride = segR + 1;
  for (let ih = 0; ih < segH; ih++) {
    for (let ir = 0; ir < segR; ir++) {
      const a = ih * stride + ir;
      const b = a + 1;
      const c = (ih + 1) * stride + ir;
      const d = c + 1;
      indices.push(a, c, d, a, d, b);
    }
  }

  geom.setIndex(indices);
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geom.computeVertexNormals();

  const paperMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    side: THREE.DoubleSide,
    roughness: 0.72,
    metalness: 0.02,
    emissive: outerCol,
    emissiveIntensity: 0.05,
  });
  wrapGroup.add(new THREE.Mesh(geom, paperMat));

  // Satin ribbon collar & bow around the waist (y = -0.80)
  const ribbonMat = new THREE.MeshStandardMaterial({
    color: theme.ribbon,
    roughness: 0.3,
    metalness: 0.1,
    emissive: new THREE.Color(theme.ribbon),
    emissiveIntensity: 0.08,
    side: THREE.DoubleSide,
  });

  const waistY = -0.80;
  const waistR = 0.228;
  const ribbonGeoms = [];

  const bandGeom = new THREE.CylinderGeometry(waistR, waistR * 0.96, 0.10, 28, 1, true);
  bandGeom.translate(0, waistY, 0);
  ribbonGeoms.push(bandGeom);

  const knotGeom = new THREE.SphereGeometry(0.05, 10, 8);
  knotGeom.scale(1.15, 0.88, 0.78);
  knotGeom.translate(0, waistY, waistR + 0.018);
  ribbonGeoms.push(knotGeom);

  for (const side of [-1, 1]) {
    const loopCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, waistY, waistR + 0.018),
      new THREE.Vector3(side * 0.15, waistY + 0.10, waistR + 0.07),
      new THREE.Vector3(side * 0.24, waistY + 0.02, waistR + 0.035),
      new THREE.Vector3(side * 0.13, waistY - 0.05, waistR + 0.045),
      new THREE.Vector3(0, waistY, waistR + 0.018),
    ]);
    const loopGeom = new THREE.TubeGeometry(loopCurve, 20, 0.028, 7, false);
    loopGeom.scale(1, 1, 0.65);
    ribbonGeoms.push(loopGeom);

    const tailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.02, waistY - 0.02, waistR + 0.026),
      new THREE.Vector3(side * 0.08, waistY - 0.15, waistR + 0.06),
      new THREE.Vector3(side * 0.15, waistY - 0.31, waistR + 0.025),
    ]);
    const tailGeom = new THREE.TubeGeometry(tailCurve, 12, 0.021, 6, false);
    tailGeom.scale(1, 1, 0.48);
    ribbonGeoms.push(tailGeom);
  }

  const mergedRibbon = mergeGeometries(ribbonGeoms, false);
  ribbonGeoms.forEach((g) => g.dispose());
  wrapGroup.add(new THREE.Mesh(mergedRibbon, ribbonMat));

  // Emerging green stems at bottom
  const stemMat = new THREE.MeshStandardMaterial({ color: theme.leafBase, roughness: 0.68 });
  const bottomStems = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * 0.025, -1.08, Math.sin(a) * 0.025),
      new THREE.Vector3(Math.cos(a) * 0.04, -1.21, Math.sin(a) * 0.04),
      new THREE.Vector3(Math.cos(a) * 0.058, -1.32, Math.sin(a) * 0.058),
    ]);
    bottomStems.push(new THREE.TubeGeometry(stemCurve, 6, 0.016, 5, false));
  }
  const mergedBottomStems = mergeGeometries(bottomStems, false);
  bottomStems.forEach((g) => g.dispose());
  wrapGroup.add(new THREE.Mesh(mergedBottomStems, stemMat));

  return wrapGroup;
}

/**
 * Assemble a fluid, lightweight 3D flower bouquet with zero clipping and minimal draw calls.
 */
export function buildBouquet3D(themeKey = 'clasico') {
  const theme = BOUQUET_THEMES[themeKey] ?? BOUQUET_THEMES.clasico;
  const bouquet = new THREE.Group();
  const flowerGroups = [];
  const stemGeoms = [];

  bouquet.add(createBouquetWrap(theme));

  const placeBloom = (flowerGroup, pos, targetDir, stemBend = 0.05) => {
    const [x, y, z] = pos;
    flowerGroup.position.set(x, y, z);

    const upTarget = new THREE.Vector3(x + targetDir[0], y + targetDir[1], z + targetDir[2]);
    flowerGroup.lookAt(upTarget);
    flowerGroup.rotateX(Math.PI * 0.5);

    const mid = new THREE.Vector3(x * 0.52 + stemBend, y * 0.40 - 0.14, z * 0.52);
    const neck = new THREE.Vector3(x * 0.12, -0.74, z * 0.12);
    const stemCurve = new THREE.CatmullRomCurve3([neck, mid, new THREE.Vector3(x, y, z)]);
    stemGeoms.push(new THREE.TubeGeometry(stemCurve, 7, 0.015, 5, false));

    bouquet.add(flowerGroup);
    flowerGroups.push(flowerGroup);
  };

  // Domed florist arrangement kept cleanly above the wrap collar (y >= 0.18)
  // Crown & Mid Hero Roses
  placeBloom(createRose(theme, 1.02, false), [0.02, 0.74, 0.04], [0.04, 1.0, 0.14]);
  placeBloom(createRose(theme, 0.92, true), [-0.40, 0.50, 0.36], [-0.48, 0.68, 0.58]);
  placeBloom(createRose(theme, 0.90, false), [0.42, 0.46, 0.34], [0.50, 0.64, 0.56]);
  placeBloom(createRose(theme, 0.92, false), [-0.28, 0.56, -0.40], [-0.34, 0.72, -0.62]);
  placeBloom(createRose(theme, 0.88, true), [0.34, 0.56, -0.36], [0.42, 0.72, -0.58]);

  // Lush Peonies framing the dome
  placeBloom(createPeony(theme, 0.92), [-0.60, 0.30, 0.04], [-0.84, 0.46, 0.08]);
  placeBloom(createPeony(theme, 0.95), [0.04, 0.34, 0.54], [0.06, 0.46, 0.86]);
  placeBloom(createPeony(theme, 0.90), [0.60, 0.32, -0.04], [0.84, 0.48, -0.08]);
  placeBloom(createPeony(theme, 0.88), [-0.32, 0.64, 0.02], [-0.46, 0.88, 0.06]);
  placeBloom(createPeony(theme, 0.92), [0.08, 0.34, -0.54], [0.12, 0.46, -0.86]);

  // Sunflowers seated cleanly above the collar so petals never pierce the wrap
  placeBloom(createSunflower(theme, 0.86), [-0.30, 0.34, 0.48], [-0.42, 0.48, 0.82]);
  placeBloom(createSunflower(theme, 0.86), [0.36, 0.60, 0.14], [0.48, 0.82, 0.26]);
  placeBloom(createSunflower(theme, 0.86), [-0.50, 0.38, -0.32], [-0.72, 0.54, -0.52]);

  // Graceful Lilies
  placeBloom(createLily(theme, 0.84), [0.48, 0.24, -0.40], [0.68, 0.42, -0.58]);
  placeBloom(createLily(theme, 0.82), [-0.14, 0.68, -0.22], [-0.18, 0.94, -0.36]);

  // Hydrangea Clusters
  placeBloom(createHydrangea(theme, 0.92), [-0.56, 0.20, 0.30], [-0.82, 0.34, 0.44]);
  placeBloom(createHydrangea(theme, 0.92), [0.30, 0.20, 0.50], [0.44, 0.34, 0.82]);
  placeBloom(createHydrangea(theme, 0.88), [0.58, 0.20, 0.24], [0.84, 0.34, 0.36]);
  placeBloom(createHydrangea(theme, 0.90), [-0.24, 0.20, -0.52], [-0.34, 0.34, -0.84]);

  // Delicate Baby's Breath Sprigs
  const babyPositions = [
    [[-0.20, 0.54, 0.28], [-0.28, 0.76, 0.42]],
    [[0.22, 0.50, 0.32], [0.30, 0.72, 0.46]],
    [[-0.44, 0.46, 0.12], [-0.64, 0.68, 0.20]],
    [[0.44, 0.48, 0.08], [0.64, 0.70, 0.14]],
    [[0.00, 0.52, -0.28], [0.00, 0.76, -0.44]],
  ];
  for (const [pos, dir] of babyPositions) {
    placeBloom(createBabysBreath(theme, 0.92), pos, dir, 0.02);
  }

  // Merge all interior stems into 1 single draw call
  const stemMat = new THREE.MeshStandardMaterial({ color: theme.leafBase, roughness: 0.68 });
  const mergedStems = mergeGeometries(stemGeoms, false);
  stemGeoms.forEach((g) => g.dispose());
  bouquet.add(new THREE.Mesh(mergedStems, stemMat));

  // Foliage Leaves (1 single InstancedMesh draw call)
  const leafMat = makePetalMaterial(theme.leafTip, 0.58);
  const leafGeom = createPetalGeometry({
    width: 0.19,
    length: 0.46,
    cup: 0.038,
    curlBack: 0.11,
    ruffle: 0.006,
    segU: 5,
    segV: 7,
    colorBase: new THREE.Color(theme.leafBase),
    colorTip: new THREE.Color(theme.leafTip),
    shape: 'tapered',
  });

  const leafSpecs = [
    [[-0.44, 0.10, 0.24], [-0.86, 0.38, 0.44], 1.05],
    [[0.44, 0.10, 0.24], [0.86, 0.38, 0.44], 1.05],
    [[-0.42, 0.12, -0.28], [-0.80, 0.42, -0.46], 1.05],
    [[0.42, 0.12, -0.28], [0.80, 0.42, -0.46], 1.05],
    [[0.00, 0.08, 0.52], [0.04, 0.32, 0.88], 0.95],
    [[0.00, 0.14, -0.50], [-0.04, 0.38, -0.86], 0.95],
    [[-0.32, 0.46, 0.16], [-0.66, 0.82, 0.26], 0.85],
    [[0.32, 0.46, -0.16], [0.66, 0.82, -0.26], 0.85],
    [[-0.16, 0.56, -0.26], [-0.30, 0.90, -0.42], 0.82],
    [[0.16, 0.56, 0.26], [0.30, 0.90, 0.42], 0.82],
  ];

  const leafObj = new THREE.Object3D();
  const leafMatrices = [];
  for (const [pos, dir, sc] of leafSpecs) {
    leafObj.position.set(pos[0], pos[1], pos[2]);
    leafObj.lookAt(pos[0] + dir[0], pos[1] + dir[1], pos[2] + dir[2]);
    leafObj.rotateX(Math.PI * 0.5);
    leafObj.scale.setScalar(sc);
    leafObj.updateMatrix();
    leafMatrices.push(leafObj.matrix.clone());
  }
  bouquet.add(buildInstancedMesh(leafGeom, leafMat, leafMatrices));

  return { bouquet, flowerGroups, theme };
}
