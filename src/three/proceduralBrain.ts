import * as THREE from 'three';

/**
 * Deterministic multi-octave trigonometric gyri/sulci folding field.
 * Produces organic cortical folds without external noise dependencies.
 */
function corticalFoldHeight(x: number, y: number, z: number): number {
  const f1 = Math.sin(x * 7.2 + Math.cos(z * 5.4) * 1.4) * Math.cos(y * 6.8 + z * 4.2);
  const f2 = Math.sin(z * 9.5 + Math.sin(y * 7.1) * 1.2) * Math.sin(x * 8.4 - y * 5.2);
  const f3 = Math.cos((x + y) * 12.2 - z * 9.8);
  // Ridged gyral profile: rounded gyri crowns with sharper sulcal valleys
  const raw = f1 * 0.52 + f2 * 0.34 + f3 * 0.14;
  return 1.0 - Math.abs(raw) * 1.15;
}

/**
 * Creates a procedural gyral/sulcal bump texture on an HTML5 Canvas.
 */
export function createCorticalBumpTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const data = img.data;

  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const u = (px / size) * Math.PI * 2;
      const v = (py / size) * Math.PI * 2;
      const n1 = Math.sin(u * 4 + Math.cos(v * 3) * 1.5) * Math.cos(v * 4 + Math.sin(u * 3));
      const n2 = Math.sin(u * 9 - v * 7 + Math.cos(u * 5) * 1.1) * 0.45;
      const ridge = 1 - Math.abs(n1 * 0.7 + n2 * 0.3);
      const val = Math.max(0, Math.min(255, Math.floor(ridge * 225 + 25)));
      const idx = (py * size + px) * 4;
      data[idx] = val;
      data[idx + 1] = val;
      data[idx + 2] = val;
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds a single sculpted cerebral hemisphere (side = +1 for Left/+X, -1 for Right/-X).
 */
function buildHemisphereGeometry(side: 1 | -1): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1.0, 56, 40);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const ux = pos.getX(i);
    const uy = pos.getY(i);
    const uz = pos.getZ(i);

    // Base oval cerebral contour: elongated A-P (Z), tall superiorly (Y), hemisphere width (X)
    let x = ux * 0.82;
    let y = uy * 1.12;
    let z = uz * 2.02;

    // Flatten the medial interhemispheric wall (facing x = 0)
    const isMedial = ux * side < 0;
    if (isMedial) {
      x *= 0.18;
    }

    // Shift hemisphere outward from midline (+X = Left, -X = Right)
    x += side * 0.74;

    // Arch superiorly and lift base above brainstem
    y += 0.62;

    // Taper frontal pole (+Z) slightly and occipital pole (-Z) more gently
    if (uz > 0.25) {
      const t = (uz - 0.25) / 0.75;
      x *= 1.0 - t * 0.16;
      y -= t * 0.12;
    }
    if (uz < -0.3) {
      const t = (-uz - 0.3) / 0.7;
      x *= 1.0 - t * 0.22;
      // Lift inferior occipital surface slightly to make room for cerebellum
      if (uy < 0) {
        y += t * (-uy) * 0.42;
      }
    }

    // Sculpt inferior frontal / orbital concavity
    if (uy < -0.25 && uz > 0.25) {
      y += (-uy - 0.25) * 0.34;
    }

    // Protrude lateral temporal lobe inferiorly & laterally
    const tempZ = Math.exp(-Math.pow((uz + 0.12) / 0.56, 2));
    const tempY = Math.exp(-Math.pow((uy + 0.48) / 0.34, 2));
    const lateralFactor = Math.max(0, ux * side);
    const temporalBulge = tempZ * tempY * lateralFactor;
    x += side * temporalBulge * 0.22;
    y -= temporalBulge * 0.26;

    // Carve Sylvian (lateral) fissure indentation above temporal lobe
    const sylvianLineY = -0.18 - uz * 0.22;
    const distSylvian = Math.abs(uy - sylvianLineY);
    if (lateralFactor > 0.35 && uz > -0.45 && uz < 0.58) {
      const sylvianIndent = Math.exp(-Math.pow(distSylvian / 0.11, 2)) * lateralFactor;
      x -= side * sylvianIndent * 0.11;
    }

    // Carve central sulcus (Rolando) gently on upper lateral surface
    const centralZ = 0.06 - uy * 0.26;
    const distCentral = Math.abs(uz - centralZ);
    if (uy > 0.08 && lateralFactor > 0.2) {
      const centralIndent = Math.exp(-Math.pow(distCentral / 0.08, 2)) * lateralFactor * 0.045;
      x -= side * centralIndent;
      y -= centralIndent * 0.5;
    }

    // Organic gyral/sulcal folding across cortex (attenuated slightly on flat medial wall)
    const foldAmp = isMedial ? 0.022 : 0.052;
    const fold = corticalFoldHeight(x * 1.15, y * 1.15, z * 1.05);
    const len = Math.sqrt(ux * ux + uy * uy + uz * uz) || 1;
    x += (ux / len) * fold * foldAmp;
    y += (uy / len) * fold * foldAmp;
    z += (uz / len) * fold * foldAmp;

    // Keep clean longitudinal fissure separation
    if (side === 1 && x < 0.045) x = 0.045;
    if (side === -1 && x > -0.045) x = -0.045;

    pos.setXYZ(i, x, y, z);
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds sculpted cerebellar hemispheres + central vermis with fine horizontal folia ridges.
 */
function buildCerebellumGroup(material: THREE.Material): THREE.Group {
  const group = new THREE.Group();
  group.name = 'cerebellum';

  const makeLobe = (side: 1 | -1) => {
    const geo = new THREE.SphereGeometry(0.56, 36, 28);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i) * 1.05;
      let y = pos.getY(i) * 0.74;
      let z = pos.getZ(i) * 0.88;

      // Characteristic horizontal cerebellar folia grooves
      const folia = Math.sin(y * 34.0 + z * 4.0) * 0.018;
      x += Math.sign(x) * folia;
      z += Math.sign(z) * folia;

      // Slightly flatten superior tentorial face
      if (y > 0.15) {
        y -= (y - 0.15) * 0.25;
      }

      pos.setXYZ(i, x + side * 0.54, y - 0.86, z - 1.24);
    }
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, material);
    mesh.renderOrder = 2;
    return mesh;
  };

  group.add(makeLobe(1));
  group.add(makeLobe(-1));

  // Central cerebellar vermis
  const vermisGeo = new THREE.SphereGeometry(0.32, 24, 20);
  vermisGeo.scale(0.85, 1.05, 1.15);
  vermisGeo.translate(0, -0.84, -1.16);
  const vermis = new THREE.Mesh(vermisGeo, material);
  vermis.renderOrder = 2;
  group.add(vermis);

  return group;
}

/**
 * Builds sculpted 3-part Brainstem: Midbrain, ventral bulging Pons, and Medulla Oblongata.
 */
function buildBrainstemGroup(material: THREE.Material): THREE.Group {
  const group = new THREE.Group();
  group.name = 'brainstem';

  // Midbrain (Mezensefalon + paired cerebral peduncles)
  const midbrainGeo = new THREE.CylinderGeometry(0.36, 0.33, 0.42, 24);
  midbrainGeo.scale(1.12, 1.0, 0.92);
  midbrainGeo.rotateX(0.18);
  midbrainGeo.translate(0, -0.32, -0.34);
  const midbrain = new THREE.Mesh(midbrainGeo, material);
  midbrain.renderOrder = 2;
  group.add(midbrain);

  // Pons (distinct anterior rounded bulge)
  const ponsGeo = new THREE.SphereGeometry(0.46, 28, 24);
  ponsGeo.scale(1.08, 0.82, 0.92);
  ponsGeo.translate(0, -0.76, -0.44);
  const pons = new THREE.Mesh(ponsGeo, material);
  pons.renderOrder = 2;
  group.add(pons);

  // Medulla Oblongata (tapering inferiorly into spinal cord transition)
  const medullaGeo = new THREE.CylinderGeometry(0.29, 0.19, 0.98, 24);
  medullaGeo.scale(1.05, 1.0, 0.92);
  medullaGeo.rotateX(-0.16);
  medullaGeo.translate(0, -1.48, -0.62);
  const medulla = new THREE.Mesh(medullaGeo, material);
  medulla.renderOrder = 2;
  group.add(medulla);

  return group;
}

/**
 * Builds translucent deep internal landmarks (Corpus Callosum, Thalamus, Basal Ganglia)
 * so lowering cortical opacity reveals anatomically coherent deep structures.
 */
function buildDeepStructuresGroup(material: THREE.Material): THREE.Group {
  const group = new THREE.Group();
  group.name = 'deep_structures';

  // Corpus callosum arch along midline
  const ccCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.24, 0.72),
    new THREE.Vector3(0, 0.58, 0.46),
    new THREE.Vector3(0, 0.72, -0.04),
    new THREE.Vector3(0, 0.54, -0.58),
    new THREE.Vector3(0, 0.34, -0.78),
  ]);
  const ccGeo = new THREE.TubeGeometry(ccCurve, 28, 0.13, 12, false);
  ccGeo.scale(2.1, 0.75, 1.0);
  const ccMesh = new THREE.Mesh(ccGeo, material);
  ccMesh.renderOrder = 1;
  group.add(ccMesh);

  // Paired Thalami
  for (const side of [1, -1]) {
    const thalGeo = new THREE.SphereGeometry(0.24, 20, 16);
    thalGeo.scale(0.85, 0.8, 1.35);
    thalGeo.translate(side * 0.26, 0.18, -0.32);
    const thal = new THREE.Mesh(thalGeo, material);
    thal.renderOrder = 1;
    group.add(thal);

    // Striatum / Lentiform nucleus
    const bgGeo = new THREE.SphereGeometry(0.25, 18, 14);
    bgGeo.scale(0.8, 0.95, 1.3);
    bgGeo.translate(side * 0.64, 0.28, 0.24);
    const bg = new THREE.Mesh(bgGeo, material);
    bg.renderOrder = 1;
    group.add(bg);
  }

  return group;
}

/**
 * Creates a grounded clinical reference ring pedestal beneath the brain with soft contact shadow.
 */
export function createAnatomicalPedestal(maxAnisotropy: number): THREE.Group {
  const group = new THREE.Group();
  group.position.set(0, -2.28, -0.12);

  // Procedural radial clinical scale disc texture
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const c = size / 2;

  ctx.clearRect(0, 0, size, size);

  // Soft dark contact shadow in center
  const shadowGrad = ctx.createRadialGradient(c, c, 20, c, c, 210);
  shadowGrad.addColorStop(0, 'rgba(2, 6, 14, 0.68)');
  shadowGrad.addColorStop(0.55, 'rgba(6, 14, 28, 0.28)');
  shadowGrad.addColorStop(1, 'rgba(6, 14, 28, 0)');
  ctx.fillStyle = shadowGrad;
  ctx.fillRect(0, 0, size, size);

  // Concentric calibrated rings
  const radii = [110, 178, 224];
  radii.forEach((r, idx) => {
    ctx.beginPath();
    ctx.arc(c, c, r, 0, Math.PI * 2);
    ctx.strokeStyle = idx === 2 ? 'rgba(56, 189, 248, 0.26)' : 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = idx === 2 ? 1.5 : 1;
    ctx.stroke();
  });

  // Degree tick marks
  for (let deg = 0; deg < 360; deg += 15) {
    const rad = (deg * Math.PI) / 180;
    const inner = deg % 90 === 0 ? 206 : 216;
    ctx.beginPath();
    ctx.moveTo(c + Math.cos(rad) * inner, c + Math.sin(rad) * inner);
    ctx.lineTo(c + Math.cos(rad) * 224, c + Math.sin(rad) * 224);
    ctx.strokeStyle = deg % 90 === 0 ? 'rgba(56, 189, 248, 0.45)' : 'rgba(148, 163, 184, 0.2)';
    ctx.lineWidth = deg % 90 === 0 ? 2 : 1;
    ctx.stroke();
  }

  // Cardinal anatomical orientation labels on the disc
  // Plane rotated -PI/2 around X: +canvasX = +worldX (SOL), +canvasY = +worldZ (ANT)
  ctx.font = '600 18px "IBM Plex Mono", monospace';
  ctx.fillStyle = 'rgba(148, 163, 184, 0.65)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ANTERİOR', c, c + 240);
  ctx.fillText('POSTERİOR', c, c - 240);
  ctx.fillText('SOL', c + 240, c);
  ctx.fillText('SAĞ', c - 240, c);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;

  const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 5.6),
    new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
    }),
  );
  plane.rotation.x = -Math.PI / 2;
  group.add(plane);

  return group;
}

export interface ProceduralBrainRig {
  root: THREE.Group;
  cortexMaterial: THREE.MeshPhysicalMaterial;
  cerebellumMaterial: THREE.MeshStandardMaterial;
  brainstemMaterial: THREE.MeshStandardMaterial;
  deepMaterial: THREE.MeshStandardMaterial;
  bumpTexture: THREE.CanvasTexture;
}

export function createProceduralBrain(maxAnisotropy: number): ProceduralBrainRig {
  const root = new THREE.Group();
  root.name = 'procedural_brain';

  const bumpTexture = createCorticalBumpTexture(maxAnisotropy);

  const cortexMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#c8d5e8'),
    roughness: 0.46,
    metalness: 0.04,
    clearcoat: 0.35,
    clearcoatRoughness: 0.38,
    bumpMap: bumpTexture,
    bumpScale: 0.035,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    side: THREE.FrontSide,
  });

  const cerebellumMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#b6c5dc'),
    roughness: 0.56,
    metalness: 0.04,
    bumpMap: bumpTexture,
    bumpScale: 0.025,
    transparent: true,
    opacity: 0.32,
    depthWrite: false,
  });

  const brainstemMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#bac8dc'),
    roughness: 0.5,
    metalness: 0.05,
    transparent: true,
    opacity: 0.44,
    depthWrite: false,
  });

  const deepMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#8ea5c4'),
    roughness: 0.62,
    metalness: 0.04,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
  });

  const leftHemi = new THREE.Mesh(buildHemisphereGeometry(1), cortexMaterial);
  leftHemi.name = 'left_hemisphere';
  leftHemi.renderOrder = 3;

  const rightHemi = new THREE.Mesh(buildHemisphereGeometry(-1), cortexMaterial);
  rightHemi.name = 'right_hemisphere';
  rightHemi.renderOrder = 3;

  root.add(leftHemi);
  root.add(rightHemi);
  root.add(buildCerebellumGroup(cerebellumMaterial));
  root.add(buildBrainstemGroup(brainstemMaterial));
  root.add(buildDeepStructuresGroup(deepMaterial));

  return {
    root,
    cortexMaterial,
    cerebellumMaterial,
    brainstemMaterial,
    deepMaterial,
    bumpTexture,
  };
}
