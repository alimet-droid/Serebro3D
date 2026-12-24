import * as THREE from 'three';

export interface ProceduralBrainRig {
  root: THREE.Group;
  bumpTexture: THREE.CanvasTexture;
  cortexMaterial: THREE.MeshPhysicalMaterial;
  cerebellumMaterial: THREE.MeshPhysicalMaterial;
  brainstemMaterial: THREE.MeshPhysicalMaterial;
  deepMaterial: THREE.MeshStandardMaterial;
}

/**
 * Generates a tileable procedural cortical gyri/sulci bump texture on an offscreen canvas.
 */
function createGyriBumpTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const img = ctx.createImageData(size, size);
    const data = img.data;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const u = (x / size) * Math.PI * 2;
        const v = (y / size) * Math.PI * 2;
        const fold1 = Math.sin(u * 5 + Math.cos(v * 4) * 1.4);
        const fold2 = Math.cos(v * 6 + Math.sin(u * 5) * 1.2);
        const ridge = 1 - Math.abs(fold1 * 0.55 + fold2 * 0.45);
        const val = Math.max(0, Math.min(255, Math.round(ridge * 225 + 25)));
        const idx = (y * size + x) * 4;
        data[idx] = val;
        data[idx + 1] = val;
        data[idx + 2] = val;
        data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Sculpts an anatomically proportioned cerebral hemisphere (left: side=+1, right: side=-1)
 * with frontal, parietal, occipital, and temporal lobe contours and organic gyral undulation.
 */
function createHemisphereGeometry(side: 1 | -1): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, 56, 42);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const ux = v.x;
    const uy = v.y;
    const uz = v.z;

    // Flatten medial interhemispheric wall while preserving lateral convexity
    let x = ux * 0.82;
    if (ux * side < 0) {
      x *= 0.16;
    }

    // Elongate anteroposterior axis (frontal pole +z, occipital pole -z)
    let z = uz * 1.92;
    let y = uy * 1.08;

    // Subtle narrowing anteriorly (frontal pole) & posteriorly (occipital pole)
    const polePinch = 1 - 0.18 * Math.pow(uz, 2);
    x *= polePinch;

    // Temporal lobe inferior-lateral bulge
    if (uy < -0.1 && uz > -0.45 && uz < 0.55 && ux * side > 0.15) {
      const tempWeight = Math.exp(-Math.pow((uz - 0.05) / 0.42, 2)) * Math.min(1, (-uy - 0.1) * 1.6);
      x += side * 0.14 * tempWeight;
      y -= 0.18 * tempWeight;
    }

    // Sylvian fissure indentation laterally
    if (ux * side > 0.55 && Math.abs(uy + 0.08 - uz * 0.22) < 0.16 && uz > -0.35 && uz < 0.65) {
      const sylWeight = 1 - Math.abs(uy + 0.08 - uz * 0.22) / 0.16;
      x -= side * 0.075 * sylWeight;
    }

    // Concave inferior orbital / tentorial base
    if (uy < -0.45) {
      y += (-uy - 0.45) * 0.24;
    }

    // Organic gyral / sulcal surface relief
    const gyri =
      (1 - Math.abs(Math.sin(x * 7.5 + z * 4.2) * Math.cos(y * 7.2 - z * 5.0))) * 0.036;
    x += Math.sign(ux || side) * gyri * 0.6;
    y += Math.sign(uy || 1) * gyri * 0.6;
    z += Math.sign(uz || 1) * gyri * 0.45;

    // Offset hemisphere laterally and slightly superiorly
    pos.setXYZ(i, x + side * 0.72, y + 0.56, z);
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Sculpts the bilateral cerebellar hemispheres with fine horizontal folia ridges.
 */
function createCerebellumGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, 44, 30);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const x = v.x * 0.96;
    const y = v.y * 0.52;
    const z = v.z * 0.66;

    // Central vermis cleft
    const cleft = Math.exp(-Math.pow(v.x / 0.18, 2)) * 0.1;
    // Horizontal cerebellar folia striations
    const folia = Math.sin(v.y * 28) * 0.016;

    pos.setXYZ(i, x, y - 0.74 + folia, z - 1.12 + cleft);
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds the procedural translucent 3D brain rig (left/right cortex, cerebellum,
 * midbrain-pons-medulla brainstem, and deep basal ganglia / thalamus reference).
 */
export function createProceduralBrain(maxAnisotropy: number): ProceduralBrainRig {
  const root = new THREE.Group();
  root.name = 'procedural_brain';

  const bumpTexture = createGyriBumpTexture(maxAnisotropy);

  const cortexMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#c8d8ee'),
    emissive: new THREE.Color('#132238'),
    emissiveIntensity: 0.25,
    roughness: 0.42,
    metalness: 0.04,
    clearcoat: 0.35,
    clearcoatRoughness: 0.35,
    bumpMap: bumpTexture,
    bumpScale: 0.032,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    side: THREE.FrontSide,
  });

  const leftGeo = createHemisphereGeometry(1);
  const rightGeo = createHemisphereGeometry(-1);
  const leftMesh = new THREE.Mesh(leftGeo, cortexMaterial);
  const rightMesh = new THREE.Mesh(rightGeo, cortexMaterial);
  leftMesh.renderOrder = 1;
  rightMesh.renderOrder = 1;
  root.add(leftMesh, rightMesh);

  // Cerebellum
  const cerebellumMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#b6cae3'),
    emissive: new THREE.Color('#112036'),
    emissiveIntensity: 0.2,
    roughness: 0.52,
    metalness: 0.04,
    transparent: true,
    opacity: 0.33,
    depthWrite: false,
  });
  const cerebellumMesh = new THREE.Mesh(createCerebellumGeometry(), cerebellumMaterial);
  cerebellumMesh.renderOrder = 1;
  root.add(cerebellumMesh);

  // Brainstem (Midbrain -> Ventral Pons bulge -> Medulla)
  const brainstemMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#c2d3e8'),
    emissive: new THREE.Color('#162438'),
    emissiveIntensity: 0.22,
    roughness: 0.48,
    metalness: 0.04,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });

  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.22, -0.24),
    new THREE.Vector3(0, -0.68, -0.34),
    new THREE.Vector3(0, -1.24, -0.46),
    new THREE.Vector3(0, -1.72, -0.52),
  ]);
  const stemGeo = new THREE.TubeGeometry(stemCurve, 24, 0.24, 18, false);
  const stemMesh = new THREE.Mesh(stemGeo, brainstemMaterial);
  stemMesh.renderOrder = 1;
  root.add(stemMesh);

  const ponsGeo = new THREE.SphereGeometry(0.38, 22, 18);
  const ponsMesh = new THREE.Mesh(ponsGeo, brainstemMaterial);
  ponsMesh.position.set(0, -0.74, -0.28);
  ponsMesh.scale.set(1.06, 0.88, 0.92);
  ponsMesh.renderOrder = 1;
  root.add(ponsMesh);

  // Deep Nuclei (Paired Thalami & Lentiform silhouettes for internal anatomical context)
  const deepMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#7c98b6'),
    emissive: new THREE.Color('#102033'),
    emissiveIntensity: 0.25,
    roughness: 0.55,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
  });

  const nucGeo = new THREE.SphereGeometry(0.26, 18, 14);
  for (const side of [1, -1] as const) {
    const thalamus = new THREE.Mesh(nucGeo, deepMaterial);
    thalamus.position.set(side * 0.28, 0.12, -0.32);
    thalamus.scale.set(0.85, 0.82, 1.35);
    thalamus.renderOrder = 1;
    root.add(thalamus);

    const lentiform = new THREE.Mesh(nucGeo, deepMaterial);
    lentiform.position.set(side * 0.64, 0.22, 0.16);
    lentiform.scale.set(0.75, 0.92, 1.25);
    lentiform.renderOrder = 1;
    root.add(lentiform);
  }

  return {
    root,
    bumpTexture,
    cortexMaterial,
    cerebellumMaterial,
    brainstemMaterial,
    deepMaterial,
  };
}

/**
 * Creates a clean clinical reference ring pedestal beneath the brainstem.
 */
export function createAnatomicalPedestal(maxAnisotropy: number): THREE.Group {
  const group = new THREE.Group();
  group.name = 'anatomical_pedestal';
  group.position.set(0, -2.05, -0.15);

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    const cx = size / 2;
    const cy = size / 2;

    const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, 240);
    grad.addColorStop(0, 'rgba(56, 189, 248, 0.10)');
    grad.addColorStop(0.7, 'rgba(15, 23, 42, 0.08)');
    grad.addColorStop(1, 'rgba(9, 14, 23, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, 240, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    ctx.lineWidth = 2;
    [95, 165, 230].forEach((r) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    });

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.beginPath();
    ctx.moveTo(cx - 236, cy);
    ctx.lineTo(cx + 236, cy);
    ctx.moveTo(cx, cy - 236);
    ctx.lineTo(cx, cy + 236);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = Math.min(8, maxAnisotropy);
  const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(5.2, 5.2),
    new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
    }),
  );
  plane.rotation.x = -Math.PI / 2;
  plane.renderOrder = 0;
  group.add(plane);

  return group;
}
