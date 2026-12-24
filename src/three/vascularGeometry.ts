import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ArteryDefinition } from '../data/neurovascularData';

/**
 * Generates an indexed tapered tube BufferGeometry along a 3D curve with
 * smooth proximal-to-distal radius tapering and matching (position, normal, uv) attributes.
 */
export function createTaperedTubeGeometry(
  curve: THREE.Curve<THREE.Vector3>,
  tubularSegments: number,
  radiusStart: number,
  radiusEnd: number,
  radialSegments = 14,
): THREE.BufferGeometry {
  const frames = curve.computeFrenetFrames(tubularSegments, false);
  const ringStride = radialSegments + 1;
  const vertexCount = (tubularSegments + 1) * ringStride;

  const positions = new Float32Array(vertexCount * 3);
  const normals = new Float32Array(vertexCount * 3);
  const uvs = new Float32Array(vertexCount * 2);

  const P = new THREE.Vector3();
  const N = new THREE.Vector3();
  const B = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const vertex = new THREE.Vector3();

  let vIdx = 0;
  let uvIdx = 0;

  for (let i = 0; i <= tubularSegments; i++) {
    const u = i / tubularSegments;
    curve.getPointAt(u, P);
    N.copy(frames.normals[i]);
    B.copy(frames.binormals[i]);

    // Smooth physiological arterial taper from proximal to distal
    const taper = Math.pow(u, 0.88);
    const r = radiusStart + (radiusEnd - radiusStart) * taper;

    for (let j = 0; j <= radialSegments; j++) {
      const v = (j / radialSegments) * Math.PI * 2;
      const sin = Math.sin(v);
      const cos = -Math.cos(v);

      normal.x = cos * N.x + sin * B.x;
      normal.y = cos * N.y + sin * B.y;
      normal.z = cos * N.z + sin * B.z;
      normal.normalize();

      vertex.x = P.x + r * normal.x;
      vertex.y = P.y + r * normal.y;
      vertex.z = P.z + r * normal.z;

      positions[vIdx] = vertex.x;
      positions[vIdx + 1] = vertex.y;
      positions[vIdx + 2] = vertex.z;

      normals[vIdx] = normal.x;
      normals[vIdx + 1] = normal.y;
      normals[vIdx + 2] = normal.z;
      vIdx += 3;

      uvs[uvIdx] = u * 4;
      uvs[uvIdx + 1] = j / radialSegments;
      uvIdx += 2;
    }
  }

  const indices: number[] = [];
  for (let i = 1; i <= tubularSegments; i++) {
    for (let j = 1; j <= radialSegments; j++) {
      const a = ringStride * (i - 1) + (j - 1);
      const b = ringStride * i + (j - 1);
      const c = ringStride * i + j;
      const d = ringStride * (i - 1) + j;
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

/**
 * Creates a small spherical junction / terminal cap translated to `pos`.
 */
function createJunctionCap(pos: THREE.Vector3, radius: number): THREE.BufferGeometry {
  const cap = new THREE.SphereGeometry(radius, 10, 8);
  cap.translate(pos.x, pos.y, pos.z);
  return cap;
}

/**
 * Generates a subtle procedural smooth-muscle / tunica media bump texture for cerebral arteries.
 */
export function createArterialWallBumpTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle circumferential arterial wall micro-bands (tunica media texture)
    for (let x = 0; x < canvas.width; x += 2) {
      const wave =
        Math.sin((x / canvas.width) * Math.PI * 28) * 14 +
        Math.sin((x / canvas.width) * Math.PI * 11) * 7;
      const shade = Math.max(96, Math.min(168, Math.round(128 + wave)));
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(x, 0, 2, canvas.height);
    }

    // Fine longitudinal fiber grain
    for (let i = 0; i < 420; i++) {
      const x = ((i * 73) % 256);
      const y = ((i * 41) % 128);
      const w = 10 + (i % 24);
      const v = i % 2 === 0 ? 142 : 114;
      ctx.fillStyle = `rgba(${v},${v},${v},0.22)`;
      ctx.fillRect(x, y, w, 1.5);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

/**
 * Builds one high-detail merged BufferGeometry per artery containing:
 * - Tapered main trunk with smooth origin & terminal caps
 * - All defined anatomical branches (cortical, cerebellar, perforating) with tapering & bifurcation collars
 * - Fine distal dichotomous pial forks on longer branches for authentic angiographic fidelity
 */
export function buildDetailedArteryGeometry(art: ArteryDefinition): {
  geometry: THREE.BufferGeometry;
  mainCurve: THREE.CatmullRomCurve3;
} {
  const parts: THREE.BufferGeometry[] = [];

  const vecPoints = art.points.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
  const mainCurve = new THREE.CatmullRomCurve3(vecPoints, false, 'catmullrom', 0.45);
  const mainSegs = Math.max(36, art.points.length * 14);

  // Main trunk tapers naturally (except bridging communicating arteries)
  const isBridge = art.id === 'acom' || art.id === 'pcom_l' || art.id === 'pcom_r';
  const mainStartR = art.radius * (isBridge ? 1.0 : 1.06);
  const mainEndR = art.radius * (isBridge ? 1.0 : 0.74);

  parts.push(createTaperedTubeGeometry(mainCurve, mainSegs, mainStartR, mainEndR, 14));
  parts.push(createJunctionCap(vecPoints[0], mainStartR * 1.04));
  parts.push(createJunctionCap(vecPoints[vecPoints.length - 1], mainEndR * 1.02));

  if (art.branches && art.branches.length > 0) {
    for (let bi = 0; bi < art.branches.length; bi++) {
      const br = art.branches[bi];
      if (br.points.length < 2) continue;

      const bPts = br.points.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
      const bCurve = new THREE.CatmullRomCurve3(bPts, false, 'catmullrom', 0.45);
      const bSegs = Math.max(22, bPts.length * 10);
      const bStartR = Math.max(0.011, art.radius * br.radiusScale);
      const bEndR = Math.max(0.007, bStartR * 0.48);

      parts.push(createTaperedTubeGeometry(bCurve, bSegs, bStartR, bEndR, 10));
      // Smooth bifurcation junction bulb where branch originates
      parts.push(createJunctionCap(bPts[0], bStartR * 1.12));
      parts.push(createJunctionCap(bPts[bPts.length - 1], bEndR));

      // Add organic distal pial bifurcation fork on longer cortical/cerebellar branches
      const curveLen = bCurve.getLength();
      if (curveLen >= 0.42 && bStartR >= 0.014) {
        const splitPt = bCurve.getPointAt(0.68);
        const endPt = bPts[bPts.length - 1];
        const tan = bCurve.getTangentAt(0.68).normalize();

        // Compute tangent perpendicular roughly parallel to cortical surface
        const radialOut = splitPt.clone().normalize();
        const lateralDir = new THREE.Vector3().crossVectors(tan, radialOut).normalize();
        if (lateralDir.lengthSq() > 0.01) {
          const sign = bi % 2 === 0 ? 1 : -1;
          const forkLen = Math.min(0.28, curveLen * 0.34);
          const midPt = splitPt
            .clone()
            .addScaledVector(tan, forkLen * 0.52)
            .addScaledVector(lateralDir, sign * forkLen * 0.34);
          const tipPt = splitPt
            .clone()
            .addScaledVector(tan, forkLen)
            .addScaledVector(lateralDir, sign * forkLen * 0.54)
            .lerp(endPt, 0.14);

          const forkCurve = new THREE.CatmullRomCurve3([splitPt, midPt, tipPt]);
          const forkStartR = Math.max(0.0085, bStartR * 0.56);
          const forkEndR = Math.max(0.0055, forkStartR * 0.52);

          parts.push(createTaperedTubeGeometry(forkCurve, 12, forkStartR, forkEndR, 8));
          parts.push(createJunctionCap(tipPt, forkEndR));
        }
      }
    }
  }

  const merged = mergeGeometries(parts, false);
  for (const g of parts) {
    g.dispose();
  }

  if (!merged) {
    // Fallback should never happen, but guarantees non-null BufferGeometry
    return {
      geometry: new THREE.TubeGeometry(mainCurve, mainSegs, art.radius, 12, false),
      mainCurve,
    };
  }

  merged.computeBoundingSphere();
  return { geometry: merged, mainCurve };
}
