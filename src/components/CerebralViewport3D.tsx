import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ChevronDown,
  ChevronUp,
  Eye,
  RotateCcw,
  Tag,
} from 'lucide-react';
import {
  ARTERIES,
  ArteryId,
  BRAIN_REGIONS,
  BrainRegion,
  CAMERA_PRESETS,
  TERRITORY_VOLUMES,
  TerritoryId,
  computeOccludedCascade,
} from '../data/neurovascularData';
import { createAnatomicalPedestal, createProceduralBrain } from '../three/proceduralBrain';
import {
  buildDetailedArteryGeometry,
  createArterialWallBumpTexture,
} from '../three/vascularGeometry';

interface CerebralViewport3DProps {
  mode: 'vascular' | 'map';
  selectedArteryId: ArteryId | null;
  occludedArteries: Set<ArteryId>;
  selectedRegionId: string | null;
  highlightedRegionIds: string[];
  highlightedArteryId: ArteryId | null;
  focusedTerritoryId?: TerritoryId | null;
  /** Multiple focused territories when user marks more than one area on MR */
  focusedTerritoryIds?: TerritoryId[];
  /** Exact direct occluded vessel name (including perforating/cortical branch) for 3D callout */
  culpritArteryName?: string | null;
  /** Per-artery exact occluded vessel names when multiple MR areas/arteries are marked */
  culpritArteryNames?: Partial<Record<ArteryId, string>>;
  /** Explicit affected functional region IDs for the current MR or Clinical selection */
  affectedRegionIds?: string[];
  /** Optional per-region side map for multi-hemisphere MR selections */
  affectedRegionSides?: Record<string, 'Sol' | 'Sağ' | 'Orta Hat'>;
  /** When true, marks focal perforator/branch origin on the parent artery without coloring the entire trunk occluded or cascading downstream vessels */
  perforatorOnly?: boolean;
  /** Optional custom parameter t (0..1) along the parent artery curve where the perforator originates */
  focalClotT?: number | null;
  cameraTargetPreset: {
    position: [number, number, number];
    target: [number, number, number];
    nonce: number;
  } | null;
  onSelectArtery: (id: ArteryId) => void;
  onSelectRegion: (id: string) => void;
  compact?: boolean;
}

interface ArteryVisualRig {
  id: ArteryId;
  mainMesh: THREE.Mesh;
  material: THREE.MeshPhysicalMaterial;
  clotGroup: THREE.Group;
  clotPos: THREE.Vector3;
  mainCurve: THREE.CatmullRomCurve3;
}

interface TerritoryVisualRig {
  id: TerritoryId;
  group: THREE.Group;
  materials: THREE.MeshStandardMaterial[];
}

interface RegionMarkerRig {
  id: string;
  mesh: THREE.Mesh;
  ringMesh: THREE.Mesh;
  material: THREE.MeshStandardMaterial;
  ringMaterial: THREE.MeshBasicMaterial;
  baseColor: THREE.Color;
  basePos: THREE.Vector3;
}

interface Active3DAnnotation {
  key: string;
  kind: 'artery' | 'region';
  title: string;
  badge: string;
  explanation: string;
  arteryId?: ArteryId;
  regionId?: string;
}

const _up = new THREE.Vector3(0, 1, 0);
const _camGoalPos = new THREE.Vector3();
const _camGoalTarget = new THREE.Vector3();
const _projVec = new THREE.Vector3();
const _colorArteryNormal = new THREE.Color('#d92638');
const _colorArteryMuted = new THREE.Color('#b54759');
const _colorArterySelected = new THREE.Color('#38bdf8');
const _colorArteryOccluded = new THREE.Color('#2563eb');
const _colorArteryDownstream = new THREE.Color('#38bdf8');
const _colorEmissiveNormal = new THREE.Color('#3b070e');
const _colorEmissiveMuted = new THREE.Color('#3b121b');
const _colorEmissiveSelected = new THREE.Color('#0c4a6e');
const _colorEmissiveOccluded = new THREE.Color('#1d4ed8');
const _colorEmissiveDownstream = new THREE.Color('#0284c7');

export const CerebralViewport3D: React.FC<CerebralViewport3DProps> = ({
  mode,
  selectedArteryId,
  occludedArteries,
  selectedRegionId,
  highlightedRegionIds,
  highlightedArteryId,
  focusedTerritoryId = null,
  focusedTerritoryIds,
  culpritArteryName = null,
  culpritArteryNames,
  affectedRegionIds,
  affectedRegionSides,
  perforatorOnly = false,
  focalClotT = null,
  cameraTargetPreset,
  onSelectArtery,
  onSelectRegion,
  compact = false,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const labelRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const dotRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const [brainOpacity, setBrainOpacity] = useState<number>(0.22);
  const [showRegionMarkers, setShowRegionMarkers] = useState<boolean>(true);
  const [showAnnotations, setShowAnnotations] = useState<boolean>(true);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false,
  );
  const [activePresetId, setActivePresetId] = useState<string>('lateral_l');
  const [contextLost, setContextLost] = useState<boolean>(false);
  const [expandedAnnKey, setExpandedAnnKey] = useState<string | null>(null);

  useEffect(() => {
    setBrainOpacity(mode === 'map' ? 0.56 : 0.22);
  }, [mode]);

  const hasActiveOcclusion = occludedArteries.size > 0;

  // Determine the occluded hemisphere side so mirrored Right-hemisphere functional regions align accurately
  const occludedSide = useMemo<'Sol' | 'Sağ' | 'Orta Hat' | null>(() => {
    if (occludedArteries.size === 0) return null;
    const firstId = Array.from(occludedArteries)[0];
    const art = ARTERIES.find((a) => a.id === firstId);
    return art?.side ?? null;
  }, [occludedArteries]);

  // Exact set of affected functional regions for the current MR or Clinical selection
  const resolvedAffectedRegions = useMemo<BrainRegion[]>(() => {
    if (!hasActiveOcclusion) return [];

    const idSet = new Set<string>();
    if (affectedRegionIds && affectedRegionIds.length > 0) {
      for (const id of affectedRegionIds) idSet.add(id);
    } else {
      if (selectedRegionId) idSet.add(selectedRegionId);
      for (const id of highlightedRegionIds) idSet.add(id);
      if (idSet.size === 0) {
        for (const aid of occludedArteries) {
          const art = ARTERIES.find((a) => a.id === aid);
          if (art) {
            for (const rid of art.affectedRegionIds) idSet.add(rid);
          }
        }
      }
    }

    const regions: BrainRegion[] = [];
    for (const rid of idSet) {
      const reg = BRAIN_REGIONS.find((r) => r.id === rid);
      if (reg) regions.push(reg);
    }
    return regions.slice(0, 4);
  }, [hasActiveOcclusion, affectedRegionIds, selectedRegionId, highlightedRegionIds, occludedArteries]);

  const affectedRegionIdSet = useMemo(
    () => new Set(resolvedAffectedRegions.map((r) => r.id)),
    [resolvedAffectedRegions],
  );

  // Build focused 3D annotations ONLY for affected artery(s) and affected functional regions
  const activeAnnotations = useMemo<Active3DAnnotation[]>(() => {
    if (!hasActiveOcclusion) return [];

    const cascade = computeOccludedCascade(occludedArteries);
    const items: Active3DAnnotation[] = [];

    const occludedIds = Array.from(occludedArteries).slice(0, 4);
    for (const aid of occludedIds) {
      const art = ARTERIES.find((a) => a.id === aid);
      if (!art) continue;

      const downstreamNames = perforatorOnly
        ? []
        : art.downstreamIds
            .filter((cid) => cascade.downstreamAffected.has(cid))
            .map((id) => ARTERIES.find((a) => a.id === id)?.code)
            .filter((c): c is string => Boolean(c));

      const arteryTitle =
        culpritArteryNames?.[aid] ||
        (occludedIds.length === 1 ? culpritArteryName : null) ||
        art.name;
      const arteryDesc = perforatorOnly
        ? `Ana arter gövdesi açık (${art.code}) · Fokal perforan dal tutulumu`
        : downstreamNames.length > 0
          ? `Etkilenen distal dallar: ${downstreamNames.join(', ')} · ${art.suppliedStructures.slice(0, 2).join(', ')}`
          : art.suppliedStructures.slice(0, 2).join(', ');

      items.push({
        key: `artery:${art.id}`,
        kind: 'artery',
        arteryId: art.id,
        badge: perforatorOnly ? 'Perforan / Dal Tıkanıklığı' : 'Tıkalı Arter',
        title: arteryTitle,
        explanation: arteryDesc,
      });
    }

    for (const reg of resolvedAffectedRegions) {
      const regSide = affectedRegionSides?.[reg.id] ?? occludedSide;
      const sideLabel =
        regSide === 'Sağ' && reg.hemisphere.startsWith('Sol')
          ? reg.shortName.replace(/^Sol\s+/i, 'Sağ ')
          : reg.shortName;
      items.push({
        key: `region:${reg.id}`,
        kind: 'region',
        regionId: reg.id,
        badge: 'Etkilenen Fonksiyonel Alan',
        title: sideLabel,
        explanation: reg.clinicalEffect,
      });
    }

    return items;
  }, [
    hasActiveOcclusion,
    occludedArteries,
    perforatorOnly,
    culpritArteryName,
    culpritArteryNames,
    resolvedAffectedRegions,
    affectedRegionSides,
    occludedSide,
  ]);

  const stateRef = useRef({
    mode,
    selectedArteryId,
    occludedArteries,
    selectedRegionId,
    highlightedRegionIds,
    highlightedArteryId,
    focusedTerritoryId,
    focusedTerritoryIds,
    occludedSide,
    affectedRegionIdSet,
    affectedRegionSides,
    perforatorOnly,
    focalClotT,
    activeAnnotations,
    brainOpacity,
    showRegionMarkers,
    showAnnotations,
    compact,
    onSelectArtery,
    onSelectRegion,
  });

  stateRef.current = {
    mode,
    selectedArteryId,
    occludedArteries,
    selectedRegionId,
    highlightedRegionIds,
    highlightedArteryId,
    focusedTerritoryId,
    focusedTerritoryIds,
    occludedSide,
    affectedRegionIdSet,
    affectedRegionSides,
    perforatorOnly,
    focalClotT,
    activeAnnotations,
    brainOpacity,
    showRegionMarkers,
    showAnnotations,
    compact,
    onSelectArtery,
    onSelectRegion,
  };

  const camTransitionRef = useRef<{
    active: boolean;
    position: [number, number, number];
    target: [number, number, number];
  }>({
    active: false,
    position: CAMERA_PRESETS[0].position,
    target: CAMERA_PRESETS[0].target,
  });

  useEffect(() => {
    if (cameraTargetPreset) {
      camTransitionRef.current = {
        active: true,
        position: cameraTargetPreset.position,
        target: cameraTargetPreset.target,
      };
      setActivePresetId('');
    }
  }, [cameraTargetPreset]);

  const handlePresetClick = (preset: (typeof CAMERA_PRESETS)[number]) => {
    setActivePresetId(preset.id);
    camTransitionRef.current = {
      active: true,
      position: preset.position,
      target: preset.target,
    };
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#090e17');
    scene.fog = new THREE.FogExp2('#090e17', 0.045);

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 600;
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
    camera.position.set(...CAMERA_PRESETS[0].position);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmremGenerator.dispose();

    const hemiLight = new THREE.HemisphereLight(0xcbe2ff, 0x1e293b, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff3e0, 1.55);
    keyLight.position.set(6, 7.5, 5.5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.camera.left = -4;
    keyLight.shadow.camera.right = 4;
    keyLight.shadow.camera.top = 4;
    keyLight.shadow.camera.bottom = -4;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x7dd3fc, 0.65);
    fillLight.position.set(-6, 2, -4);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xfda4af, 0.55);
    rimLight.position.set(0, -5, -5);
    scene.add(rimLight);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS[0].target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 2.6;
    controls.maxDistance = 12.0;
    controls.maxPolarAngle = Math.PI * 0.92;
    controls.update();

    const onControlsStart = () => {
      camTransitionRef.current.active = false;
    };
    controls.addEventListener('start', onControlsStart);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    const brainRig = createProceduralBrain(maxAnisotropy);
    scene.add(brainRig.root);

    const pedestal = createAnatomicalPedestal(maxAnisotropy);
    scene.add(pedestal);

    const vesselGroup = new THREE.Group();
    vesselGroup.name = 'arterial_tree';
    scene.add(vesselGroup);

    const arteryRigs = new Map<ArteryId, ArteryVisualRig>();
    const arteryMeshById = new Map<ArteryId, THREE.Mesh>();

    const clotGeo = new THREE.SphereGeometry(1, 16, 12);
    const clotMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#60a5fa'),
      emissive: new THREE.Color('#1d4ed8'),
      emissiveIntensity: 1.15,
      roughness: 0.3,
      metalness: 0.15,
    });
    const clotHaloGeo = new THREE.RingGeometry(1.25, 1.85, 24);
    const clotHaloMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#38bdf8'),
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    const arteryBumpTex = createArterialWallBumpTexture(maxAnisotropy);
    const sheenColor = new THREE.Color('#fecdd3');

    for (const art of ARTERIES) {
      const { geometry: mainGeo, mainCurve } = buildDetailedArteryGeometry(art);

      const mat = new THREE.MeshPhysicalMaterial({
        color: _colorArteryNormal.clone(),
        emissive: _colorEmissiveNormal.clone(),
        emissiveIntensity: 0.52,
        roughness: 0.22,
        metalness: 0.06,
        clearcoat: 0.9,
        clearcoatRoughness: 0.16,
        sheen: 0.35,
        sheenRoughness: 0.55,
        sheenColor,
        bumpMap: arteryBumpTex,
        bumpScale: 0.008,
        transparent: true,
        opacity: 1,
      });

      const mainMesh = new THREE.Mesh(mainGeo, mat);
      mainMesh.userData = {
        type: 'artery',
        arteryId: art.id,
      };
      mainMesh.renderOrder = 4;
      vesselGroup.add(mainMesh);
      arteryMeshById.set(art.id, mainMesh);

      const clotGroup = new THREE.Group();
      const clotPos = mainCurve.getPoint(art.clotT);
      const clotTan = mainCurve.getTangent(art.clotT).normalize();
      clotGroup.position.copy(clotPos);
      clotGroup.visible = false;

      const clotCore = new THREE.Mesh(clotGeo, clotMat);
      clotCore.scale.set(art.radius * 1.9, art.radius * 2.5, art.radius * 1.9);
      clotCore.quaternion.setFromUnitVectors(_up, clotTan);
      clotCore.renderOrder = 6;
      clotGroup.add(clotCore);

      const halo = new THREE.Mesh(clotHaloGeo, clotHaloMat);
      halo.scale.setScalar(art.radius * 2.4);
      halo.lookAt(clotPos.clone().add(clotTan));
      halo.renderOrder = 6;
      clotGroup.add(halo);

      vesselGroup.add(clotGroup);

      arteryRigs.set(art.id, {
        id: art.id,
        mainMesh,
        material: mat,
        clotGroup,
        clotPos: clotPos.clone(),
        mainCurve,
      });
    }

    const territoryGroup = new THREE.Group();
    territoryGroup.name = 'ischemic_territories';
    scene.add(territoryGroup);

    const territoryRigs = new Map<TerritoryId, TerritoryVisualRig>();
    const unitSphereGeo = new THREE.SphereGeometry(1, 24, 20);

    for (const key of Object.keys(TERRITORY_VOLUMES) as TerritoryId[]) {
      const vol = TERRITORY_VOLUMES[key];
      const grp = new THREE.Group();
      grp.visible = false;
      const materials: THREE.MeshStandardMaterial[] = [];

      for (const lobe of vol.lobes) {
        const areaMat = new THREE.MeshStandardMaterial({
          color: new THREE.Color('#f43f5e'),
          emissive: new THREE.Color('#e11d48'),
          emissiveIntensity: 1.1,
          roughness: 0.35,
          transparent: true,
          opacity: 0.56,
          depthWrite: false,
        });
        const areaMesh = new THREE.Mesh(unitSphereGeo, areaMat);
        areaMesh.position.set(...lobe.center);
        areaMesh.scale.set(lobe.scale[0] * 0.96, lobe.scale[1] * 0.96, lobe.scale[2] * 0.96);
        if (lobe.rotation) areaMesh.rotation.set(...lobe.rotation);
        areaMesh.renderOrder = 3;
        grp.add(areaMesh);
        materials.push(areaMat);
      }

      territoryGroup.add(grp);
      territoryRigs.set(key, {
        id: key,
        group: grp,
        materials,
      });
    }

    const regionGroup = new THREE.Group();
    regionGroup.name = 'neurological_regions';
    scene.add(regionGroup);

    const regionRigs = new Map<string, RegionMarkerRig>();
    const regionMeshById = new Map<string, THREE.Mesh>();
    const markerGeo = new THREE.SphereGeometry(0.115, 18, 14);
    const markerRingGeo = new THREE.RingGeometry(0.145, 0.2, 24);

    for (const region of BRAIN_REGIONS) {
      const baseColor = new THREE.Color(region.color);
      const mat = new THREE.MeshStandardMaterial({
        color: baseColor.clone(),
        emissive: baseColor.clone(),
        emissiveIntensity: 0.65,
        roughness: 0.3,
        metalness: 0.1,
        transparent: true,
        opacity: 0.95,
      });
      const mesh = new THREE.Mesh(markerGeo, mat);
      mesh.position.set(...region.pos3D);
      mesh.visible = false;
      mesh.userData = {
        type: 'region',
        regionId: region.id,
      };
      mesh.renderOrder = 7;
      regionGroup.add(mesh);
      regionMeshById.set(region.id, mesh);

      const ringMat = new THREE.MeshBasicMaterial({
        color: baseColor.clone(),
        transparent: true,
        opacity: 0.72,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const ringMesh = new THREE.Mesh(markerRingGeo, ringMat);
      ringMesh.position.set(...region.pos3D);
      ringMesh.visible = false;
      ringMesh.renderOrder = 7;
      regionGroup.add(ringMesh);

      regionRigs.set(region.id, {
        id: region.id,
        mesh,
        ringMesh,
        material: mat,
        ringMaterial: ringMat,
        baseColor,
        basePos: new THREE.Vector3(...region.pos3D),
      });
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Minimal, distraction-free interaction: NO hover popups over unaffected areas
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const getFocusedPickTargets = () => {
      const s = stateRef.current;
      if (s.occludedArteries.size > 0) {
        // When an occlusion is active from MR or Clinical selection, ONLY affected arteries & affected regions are interactive
        const cascade = computeOccludedCascade(s.occludedArteries);
        const targets: THREE.Object3D[] = [];
        for (const rid of s.affectedRegionIdSet) {
          const m = regionMeshById.get(rid);
          if (m && m.visible) targets.push(m);
        }
        for (const aid of cascade.directOccluded) {
          const m = arteryMeshById.get(aid);
          if (m) targets.push(m);
        }
        for (const aid of cascade.downstreamAffected) {
          const m = arteryMeshById.get(aid);
          if (m) targets.push(m);
        }
        return targets;
      }
      // Without active occlusion, allow deliberate clicking on arteries without hover popups
      return Array.from(arteryMeshById.values());
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const dx = e.clientX - pointerDownPos.x;
      const dy = e.clientY - pointerDownPos.y;
      if (dx * dx + dy * dy > 36) return;

      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(getFocusedPickTargets(), false);
      if (hits.length === 0) return;

      const ud = hits[0].object.userData;
      if (ud.type === 'region') {
        stateRef.current.onSelectRegion(ud.regionId);
      } else if (ud.type === 'artery') {
        stateRef.current.onSelectArtery(ud.arteryId);
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    let viewportW = width;
    let viewportH = height;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(200, Math.floor(entry.contentRect.width));
        const h = Math.max(200, Math.floor(entry.contentRect.height));
        viewportW = w;
        viewportH = h;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let elapsed = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function updateProjectedAnnotations(
      s: typeof stateRef.current,
    ) {
      if (!s.showAnnotations || s.activeAnnotations.length === 0) return;

      const projected: {
        key: string;
        sx: number;
        sy: number;
        visible: boolean;
      }[] = [];

      for (const ann of s.activeAnnotations) {
        let worldPos: THREE.Vector3 | null = null;
        if (ann.kind === 'artery' && ann.arteryId) {
          const rig = arteryRigs.get(ann.arteryId);
          if (rig) worldPos = rig.clotGroup.position;
        } else if (ann.kind === 'region' && ann.regionId) {
          const mrig = regionRigs.get(ann.regionId);
          if (mrig) worldPos = mrig.mesh.position;
        }

        if (!worldPos) {
          projected.push({ key: ann.key, sx: 0, sy: 0, visible: false });
          continue;
        }

        _projVec.copy(worldPos).project(camera);
        const inFront = _projVec.z >= -1 && _projVec.z <= 1;
        const sx = ((_projVec.x + 1) * 0.5) * viewportW;
        const sy = ((-_projVec.y + 1) * 0.5) * viewportH;
        const inBounds = sx >= 8 && sx <= viewportW - 8 && sy >= 8 && sy <= viewportH - 8;

        projected.push({
          key: ann.key,
          sx,
          sy,
          visible: inFront && inBounds,
        });
      }

      // Vertical de-overlap pass for compact collapsed title chips
      const cardW = s.compact ? 148 : 186;
      const cardH = s.compact ? 24 : 28;
      const placedRects: { x: number; y: number }[] = [];

      for (const item of projected) {
        const dotEl = dotRefs.current.get(item.key);
        const labelEl = labelRefs.current.get(item.key);

        if (!item.visible) {
          if (dotEl) dotEl.style.opacity = '0';
          if (labelEl) labelEl.style.opacity = '0';
          continue;
        }

        if (dotEl) {
          dotEl.style.opacity = '1';
          dotEl.style.transform = `translate3d(${item.sx - 4}px, ${item.sy - 4}px, 0)`;
        }

        if (labelEl) {
          // Place chip to the right if on left half, or left if on right half
          const preferLeft = item.sx > viewportW * 0.58;
          let lx = preferLeft ? item.sx - cardW - 12 : item.sx + 12;
          let ly = item.sy - cardH * 0.5;

          const minY = s.compact ? 26 : 44;
          const maxY = s.compact ? viewportH - cardH - 10 : viewportH - cardH - 88;
          lx = Math.max(8, Math.min(lx, viewportW - cardW - 8));
          ly = Math.max(minY, Math.min(ly, Math.max(minY, maxY)));

          for (const prev of placedRects) {
            const overlapX = Math.abs(lx - prev.x) < cardW - 8;
            const overlapY = Math.abs(ly - prev.y) < cardH + 6;
            if (overlapX && overlapY) {
              ly = Math.min(maxY, prev.y + cardH + 6);
            }
          }
          placedRects.push({ x: lx, y: ly });

          labelEl.style.opacity = '1';
          labelEl.style.transform = `translate3d(${lx}px, ${ly}px, 0)`;
        }
      }
    }

    function tick() {
      if (disposed) return;

      const now = performance.now();
      const delta = Math.min(0.08, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += delta;

      const s = stateRef.current;

      if (camTransitionRef.current.active) {
        _camGoalPos.set(...camTransitionRef.current.position);
        _camGoalTarget.set(...camTransitionRef.current.target);
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camGoalPos.x, 6, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camGoalPos.y, 6, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camGoalPos.z, 6, delta);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _camGoalTarget.x, 6, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _camGoalTarget.y, 6, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _camGoalTarget.z, 6, delta);

        if (
          camera.position.distanceTo(_camGoalPos) < 0.04 &&
          controls.target.distanceTo(_camGoalTarget) < 0.03
        ) {
          camTransitionRef.current.active = false;
        }
      }
      controls.update();

      brainRig.cortexMaterial.opacity = THREE.MathUtils.damp(
        brainRig.cortexMaterial.opacity,
        s.brainOpacity,
        8,
        delta,
      );
      brainRig.cerebellumMaterial.opacity = Math.min(0.88, brainRig.cortexMaterial.opacity + 0.09);
      brainRig.brainstemMaterial.opacity = Math.min(0.92, brainRig.cortexMaterial.opacity + 0.18);
      brainRig.deepMaterial.opacity = Math.max(0.08, Math.min(0.32, 0.36 - brainRig.cortexMaterial.opacity * 0.45));

      const cascade = computeOccludedCascade(s.occludedArteries);
      const isFocusedOcclusion = s.occludedArteries.size > 0;

      const activeTerritories =
        isFocusedOcclusion && s.focusedTerritoryIds && s.focusedTerritoryIds.length > 0
          ? new Set<TerritoryId>(s.focusedTerritoryIds)
          : s.focusedTerritoryId && isFocusedOcclusion
            ? new Set<TerritoryId>([s.focusedTerritoryId])
            : new Set<TerritoryId>(cascade.affectedTerritories);

      // Highlight ONLY affected arteries when MR/Clinical occlusion is active; mute unaffected arteries
      // For focal brainstem/thalamic perforators (perforatorOnly), keep the parent main trunk PATENT (red)
      // and show only a localized blue perforator-takeoff marker without cascading downstream vessels!
      for (const [id, rig] of arteryRigs) {
        const isDirectOccluded = cascade.directOccluded.has(id);
        const isDownstream = !s.perforatorOnly && cascade.downstreamAffected.has(id);
        const isPerforatorParent = s.perforatorOnly && isDirectOccluded;
        const isSelected = !isFocusedOcclusion && (id === s.selectedArteryId || id === s.highlightedArteryId);

        rig.clotGroup.visible = isDirectOccluded;
        if (isDirectOccluded) {
          if (isPerforatorParent && typeof s.focalClotT === 'number') {
            const clampedT = Math.max(0.05, Math.min(0.97, s.focalClotT));
            rig.clotGroup.position.copy(rig.mainCurve.getPoint(clampedT));
          } else {
            rig.clotGroup.position.copy(rig.clotPos);
          }
          const baseScale = isPerforatorParent ? 0.78 : 1;
          const pulseScale = baseScale * (1 + Math.sin(elapsed * 4.2) * 0.09);
          rig.clotGroup.scale.setScalar(pulseScale);
        }

        if (isPerforatorParent) {
          // Parent major artery (Basilar / VA / PCA) stays PATENT (warm red), NOT completely occluded blue
          rig.material.color.lerp(_colorArteryNormal, 0.22);
          rig.material.emissive.lerp(_colorEmissiveNormal, 0.22);
          rig.material.emissiveIntensity = 0.62;
          rig.material.opacity = THREE.MathUtils.damp(rig.material.opacity, 0.98, 10, delta);
          rig.material.depthWrite = true;
          rig.mainMesh.renderOrder = 5;
        } else if (isDirectOccluded) {
          rig.material.color.lerp(_colorArteryOccluded, 0.22);
          rig.material.emissive.lerp(_colorEmissiveOccluded, 0.22);
          rig.material.emissiveIntensity = 1.25;
          rig.material.opacity = THREE.MathUtils.damp(rig.material.opacity, 1.0, 10, delta);
          rig.material.depthWrite = true;
          rig.mainMesh.renderOrder = 6;
        } else if (isDownstream) {
          rig.material.color.lerp(_colorArteryDownstream, 0.2);
          rig.material.emissive.lerp(_colorEmissiveDownstream, 0.2);
          rig.material.emissiveIntensity = 0.78;
          rig.material.opacity = THREE.MathUtils.damp(rig.material.opacity, 0.96, 10, delta);
          rig.material.depthWrite = true;
          rig.mainMesh.renderOrder = 5;
        } else if (isFocusedOcclusion) {
          // Keep unaffected vessels (especially Circle of Willis) clearly readable while foregrounding the occluded artery
          const isWillisCore =
            id === 'acom' ||
            id === 'pcom_l' ||
            id === 'pcom_r' ||
            id === 'ica_l' ||
            id === 'ica_r' ||
            id === 'basilar' ||
            id === 'va_l' ||
            id === 'va_r';
          rig.material.color.lerp(_colorArteryMuted, 0.18);
          rig.material.emissive.lerp(_colorEmissiveMuted, 0.18);
          rig.material.emissiveIntensity = isWillisCore ? 0.34 : 0.26;
          rig.material.opacity = THREE.MathUtils.damp(
            rig.material.opacity,
            isWillisCore ? 0.76 : 0.64,
            10,
            delta,
          );
          rig.material.depthWrite = true;
          rig.mainMesh.renderOrder = 4;
        } else if (isSelected) {
          rig.material.color.lerp(_colorArterySelected, 0.22);
          rig.material.emissive.lerp(_colorEmissiveSelected, 0.22);
          rig.material.emissiveIntensity = 0.95;
          rig.material.opacity = THREE.MathUtils.damp(rig.material.opacity, 1.0, 10, delta);
          rig.material.depthWrite = true;
          rig.mainMesh.renderOrder = 5;
        } else {
          rig.material.color.lerp(_colorArteryNormal, 0.15);
          rig.material.emissive.lerp(_colorEmissiveNormal, 0.15);
          rig.material.emissiveIntensity = 0.48;
          rig.material.opacity = THREE.MathUtils.damp(rig.material.opacity, 0.96, 10, delta);
          rig.material.depthWrite = true;
          rig.mainMesh.renderOrder = 4;
        }
      }

      const breath = 0.92 + Math.sin(elapsed * 2.4) * 0.08;
      for (const [tid, trig] of territoryRigs) {
        const show = activeTerritories.has(tid);
        trig.group.visible = show;
        if (show) {
          for (const mat of trig.materials) {
            mat.opacity = 0.56 * breath;
            mat.emissiveIntensity = 1.15 * breath;
          }
        }
      }

      // Show ONLY affected functional region markers when occlusion is active
      const markersVisible = s.showRegionMarkers && isFocusedOcclusion && s.affectedRegionIdSet.size > 0;
      regionGroup.visible = markersVisible;

      for (const [rid, mrig] of regionRigs) {
        const isAffected = markersVisible && s.affectedRegionIdSet.has(rid);
        mrig.mesh.visible = isAffected;
        mrig.ringMesh.visible = isAffected;

        if (isAffected) {
          // Mirror X coordinate accurately per region when right-hemisphere vessel is occluded
          const regionSide = s.affectedRegionSides?.[rid] ?? s.occludedSide;
          const targetX =
            regionSide === 'Sağ' && mrig.basePos.x > 0
              ? -mrig.basePos.x
              : regionSide === 'Sol' && mrig.basePos.x < 0
                ? -mrig.basePos.x
                : mrig.basePos.x;
          mrig.mesh.position.set(targetX, mrig.basePos.y, mrig.basePos.z);
          mrig.ringMesh.position.set(targetX, mrig.basePos.y, mrig.basePos.z);

          const targetScale = rid === s.selectedRegionId ? 1.4 : 1.22;
          const nextS = THREE.MathUtils.damp(mrig.mesh.scale.x, targetScale, 10, delta);
          mrig.mesh.scale.setScalar(nextS);

          const ringScale = nextS * (1.15 + Math.sin(elapsed * 3.8) * 0.08);
          mrig.ringMesh.scale.setScalar(ringScale);
          mrig.ringMesh.lookAt(camera.position);

          mrig.material.emissiveIntensity = 1.25;
          mrig.material.opacity = 0.98;
          mrig.ringMaterial.opacity = 0.92;
        }
      }

      renderer.render(scene, camera);
      updateProjectedAnnotations(s);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlsStart);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      envRT.dispose();
      arteryBumpTex.dispose();
      brainRig.bumpTexture.dispose();
      brainRig.cortexMaterial.dispose();
      brainRig.cerebellumMaterial.dispose();
      brainRig.brainstemMaterial.dispose();
      brainRig.deepMaterial.dispose();
      clotGeo.dispose();
      clotMat.dispose();
      clotHaloGeo.dispose();
      clotHaloMat.dispose();
      unitSphereGeo.dispose();
      markerGeo.dispose();
      markerRingGeo.dispose();

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) {
            m.material.forEach((mt) => mt.dispose());
          } else {
            m.material?.dispose();
          }
        }
      });

      renderer.dispose();
    };
  }, []);

  return (
    <div className="relative w-full h-full bg-[#090e17] overflow-hidden select-none">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {contextLost && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#090e17] text-slate-200 p-6">
          <div className="max-w-sm text-center space-y-2 border border-slate-800 bg-[#0d131f] p-6 rounded-lg">
            <p className="text-sm font-semibold">3D Grafik Bağlamı Kesildi</p>
            <p className="text-xs text-slate-400">
              Tarayıcı WebGL bağlamını yeniden başlatıyor. Lütfen birkaç saniye bekleyin.
            </p>
          </div>
        </div>
      )}

      {/* Minimal Translucent Top Hint */}
      <div className={`pointer-events-none absolute ${compact ? 'top-1.5 left-2' : 'top-2.5 sm:top-3.5 left-2.5 sm:left-4'} z-10 max-w-[calc(100%-1rem)]`}>
        <p className="text-[9px] sm:text-[11px] text-slate-300/90 bg-[#090e17]/55 backdrop-blur-[2px] px-2 sm:px-2.5 py-0.5 sm:py-1 rounded border border-slate-700/50 leading-tight truncate">
          {hasActiveOcclusion
            ? perforatorOnly
              ? compact
                ? 'Fokal perforan tıkanıklığı (ana gövde açık)'
                : 'Fokal perforan / dal tıkanıklığı (ana gövde açık) · Etiket üzerine gelin'
              : compact
                ? 'Tıkalı arter işaretli · Detay için üzerine gelin'
                : 'Etkilenen arter ve alanlar işaretli · Detay için etiket üzerine gelin'
            : 'MR veya Klinik seçimi sonrası etkilenen damarlar vurgulanır'}
        </p>
      </div>

      {/* Projected 3D Callout Title Chips (Collapsed by Default, Expand on Hover/Tap with High Transparency) */}
      {showAnnotations && hasActiveOcclusion && activeAnnotations.length > 0 && (
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          {activeAnnotations.map((ann) => {
            const isArtery = ann.kind === 'artery';
            const isExpanded = expandedAnnKey === ann.key;
            return (
              <React.Fragment key={ann.key}>
                {/* 3D Anchor Point */}
                <div
                  ref={(el) => {
                    if (el) dotRefs.current.set(ann.key, el);
                    else dotRefs.current.delete(ann.key);
                  }}
                  style={{ opacity: 0, willChange: 'transform' }}
                  className={`pointer-events-none absolute top-0 left-0 w-2 h-2 rounded-full border border-white/90 ${
                    isArtery ? 'bg-blue-500' : 'bg-rose-400'
                  }`}
                />

                {/* Translucent Title Chip -> Expands smoothly on hover/tap and collapses back on leave */}
                <div
                  ref={(el) => {
                    if (el) labelRefs.current.set(ann.key, el);
                    else labelRefs.current.delete(ann.key);
                  }}
                  onMouseEnter={() => setExpandedAnnKey(ann.key)}
                  onMouseLeave={() =>
                    setExpandedAnnKey((prev) => (prev === ann.key ? null : prev))
                  }
                  onClick={(e) => {
                    e.stopPropagation();
                    setExpandedAnnKey((prev) => (prev === ann.key ? null : ann.key));
                  }}
                  style={{ opacity: 0, willChange: 'transform' }}
                  className={`pointer-events-auto cursor-pointer absolute top-0 left-0 rounded-md border backdrop-blur-[2px] transition-[width,padding,background-color,box-shadow] duration-150 ${
                    isExpanded
                      ? `${compact ? 'w-[205px] px-2.5 py-2' : 'w-[248px] px-3 py-2'} z-30 shadow-xl ${
                          isArtery
                            ? 'bg-[#0a1529]/62 border-blue-400/75'
                            : 'bg-[#1a0d16]/62 border-rose-400/70'
                        }`
                      : `${compact ? 'w-[148px] px-2 py-1' : 'w-[186px] px-2.5 py-1'} z-10 shadow-sm ${
                          isArtery
                            ? 'bg-[#0a1529]/50 border-blue-400/45 hover:border-blue-300/70'
                            : 'bg-[#1a0d16]/50 border-rose-400/45 hover:border-rose-300/70'
                        }`
                  }`}
                >
                  {isExpanded ? (
                    <>
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                            isArtery ? 'bg-blue-400' : 'bg-rose-400'
                          }`}
                        />
                        <p
                          className={`text-[9px] sm:text-[10px] font-semibold leading-none ${
                            isArtery ? 'text-blue-200' : 'text-rose-200'
                          }`}
                        >
                          {ann.badge}
                        </p>
                      </div>
                      <p
                        className={`mt-1 font-semibold text-white leading-snug ${
                          compact ? 'text-[10px]' : 'text-xs'
                        }`}
                      >
                        {ann.title}
                      </p>
                      {ann.explanation && (
                        <p className="mt-1 text-[10px] sm:text-[11px] text-slate-200/95 leading-snug">
                          {ann.explanation}
                        </p>
                      )}
                    </>
                  ) : (
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span
                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                          isArtery ? 'bg-blue-400' : 'bg-rose-400'
                        }`}
                      />
                      <p
                        className={`font-semibold text-white/95 leading-tight truncate ${
                          compact ? 'text-[10px]' : 'text-[11px]'
                        }`}
                      >
                        {ann.title}
                      </p>
                    </div>
                  )}
                </div>
              </React.Fragment>
            );
          })}
        </div>
      )}

      {/* Compact Camera & Cortex Controls Dock */}
      {!compact && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center max-w-[96%]">
          <button
            type="button"
            onClick={() => setDockCollapsed((c) => !c)}
            className="mb-1.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#0d131f] border border-slate-800 text-[11px] font-medium text-slate-300 hover:text-white hover:border-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {dockCollapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            <span>{dockCollapsed ? '3D Kontrolleri Göster' : 'Kontrolleri Gizle'}</span>
          </button>

          {!dockCollapsed && (
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 px-4 py-2.5 rounded-lg bg-[#0d131f]/95 border border-slate-800 shadow-xl">
              <div className="flex items-center gap-1 bg-[#131b2c] p-1 rounded-md">
                {CAMERA_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handlePresetClick(preset)}
                    className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      activePresetId === preset.id
                        ? 'bg-cyan-500/20 text-cyan-200'
                        : 'text-slate-400 hover:text-slate-100'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div className="h-5 w-px bg-slate-800 hidden sm:block" />

              <label className="flex items-center gap-2 text-xs text-slate-400 whitespace-nowrap shrink-0">
                <span>Korteks</span>
                <input
                  type="range"
                  min={0.08}
                  max={0.86}
                  step={0.02}
                  value={brainOpacity}
                  onChange={(e) => setBrainOpacity(parseFloat(e.target.value))}
                  className="clinical-slider w-20"
                />
                <span className="font-mono tabular-nums text-[11px] text-slate-300 w-8">
                  %{Math.round(brainOpacity * 100)}
                </span>
              </label>

              <button
                type="button"
                onClick={() => setShowRegionMarkers((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  showRegionMarkers
                    ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-200'
                    : 'bg-[#131b2c] border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Alan İşaretleri</span>
              </button>

              <button
                type="button"
                onClick={() => setShowAnnotations((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  showAnnotations
                    ? 'bg-rose-500/15 border-rose-500/40 text-rose-200'
                    : 'bg-[#131b2c] border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <Tag className="w-3.5 h-3.5" />
                <span>Açıklamalar</span>
              </button>

              <button
                type="button"
                onClick={() => handlePresetClick(CAMERA_PRESETS[0])}
                title="Kamerayı Sıfırla"
                className="p-1.5 rounded-md bg-[#131b2c] border border-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
