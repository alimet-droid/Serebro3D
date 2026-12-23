import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ChevronDown,
  ChevronUp,
  Eye,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import {
  ARTERIES,
  ArteryId,
  BRAIN_REGIONS,
  CAMERA_PRESETS,
  TERRITORY_VOLUMES,
  TerritoryId,
  computeOccludedCascade,
} from '../data/neurovascularData';
import { createAnatomicalPedestal, createProceduralBrain } from '../three/proceduralBrain';

interface CerebralViewport3DProps {
  mode: 'vascular' | 'map';
  selectedArteryId: ArteryId | null;
  occludedArteries: Set<ArteryId>;
  selectedRegionId: string | null;
  highlightedRegionIds: string[];
  highlightedArteryId: ArteryId | null;
  cameraTargetPreset: {
    position: [number, number, number];
    target: [number, number, number];
    nonce: number;
  } | null;
  onSelectArtery: (id: ArteryId) => void;
  onSelectRegion: (id: string) => void;
}

interface FlowParticleSpec {
  arteryId: ArteryId;
  curve: THREE.CatmullRomCurve3;
  t: number;
  speed: number;
  baseRadius: number;
  isBranch: boolean;
  clotT: number;
}

interface ArteryVisualRig {
  id: ArteryId;
  mainMesh: THREE.Mesh;
  branchMeshes: THREE.Mesh[];
  material: THREE.MeshPhysicalMaterial;
  clotGroup: THREE.Group;
  mainCurve: THREE.CatmullRomCurve3;
}

interface TerritoryVisualRig {
  id: TerritoryId;
  group: THREE.Group;
  coreMaterials: THREE.MeshStandardMaterial[];
  penumbraMaterials: THREE.MeshStandardMaterial[];
}

interface RegionMarkerRig {
  id: string;
  mesh: THREE.Mesh;
  ringMesh: THREE.Mesh;
  material: THREE.MeshStandardMaterial;
  ringMaterial: THREE.MeshBasicMaterial;
  baseColor: THREE.Color;
}

// Pre-allocated math objects for zero-GC render loop
const _pos = new THREE.Vector3();
const _tan = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _color = new THREE.Color();
const _camGoalPos = new THREE.Vector3();
const _camGoalTarget = new THREE.Vector3();
const _colorNormalBlood = new THREE.Color('#ff8a80');
const _colorPulseBlood = new THREE.Color('#ffd6d2');
const _colorStagnantBlood = new THREE.Color('#6b4c7a');
const _colorArteryNormal = new THREE.Color('#d92638');
const _colorArterySelected = new THREE.Color('#38bdf8');
const _colorArteryHovered = new THREE.Color('#fb7185');
const _colorArteryOccluded = new THREE.Color('#7f1d2d');
const _colorArteryDownstream = new THREE.Color('#4a3c58');
const _colorEmissiveNormal = new THREE.Color('#3b070e');
const _colorEmissiveSelected = new THREE.Color('#0c4a6e');
const _colorEmissiveOccluded = new THREE.Color('#450a0a');

export const CerebralViewport3D: React.FC<CerebralViewport3DProps> = ({
  mode,
  selectedArteryId,
  occludedArteries,
  selectedRegionId,
  highlightedRegionIds,
  highlightedArteryId,
  cameraTargetPreset,
  onSelectArtery,
  onSelectRegion,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [brainOpacity, setBrainOpacity] = useState<number>(0.24);
  const [flowSpeed, setFlowSpeed] = useState<number>(1.0);
  const [flowPlaying, setFlowPlaying] = useState<boolean>(true);
  const [showRegionMarkers, setShowRegionMarkers] = useState<boolean>(true);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false,
  );
  const [activePresetId, setActivePresetId] = useState<string>('lateral_l');
  const [hoverInfo, setHoverInfo] = useState<{
    title: string;
    subtitle: string;
    x: number;
    y: number;
  } | null>(null);
  const [contextLost, setContextLost] = useState<boolean>(false);

  // Sync default brain opacity softly when switching modes
  useEffect(() => {
    setBrainOpacity(mode === 'map' ? 0.56 : 0.24);
  }, [mode]);

  // Mutable ref bridge so Three.js loop reads live React state without recreating WebGL context
  const stateRef = useRef({
    mode,
    selectedArteryId,
    occludedArteries,
    selectedRegionId,
    highlightedRegionIds,
    highlightedArteryId,
    brainOpacity,
    flowSpeed,
    flowPlaying,
    showRegionMarkers,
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
    brainOpacity,
    flowSpeed,
    flowPlaying,
    showRegionMarkers,
    onSelectArtery,
    onSelectRegion,
  };

  // Camera animation ref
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

    // Software WebGL detection via GPU renderer string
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

    // Studio environment reflection map
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmremGenerator.dispose();

    // Balanced 3-point warm/cool clinical lighting rig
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

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS[0].target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 2.6;
    controls.maxDistance = 12.0;
    controls.maxPolarAngle = Math.PI * 0.92;
    controls.update();

    const cancelCameraTransition = () => {
      camTransitionRef.current.active = false;
    };
    controls.addEventListener('start', cancelCameraTransition);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    // 1. Procedural 3D Brain & Anatomical Ground Pedestal
    const brainRig = createProceduralBrain(maxAnisotropy);
    scene.add(brainRig.root);

    const pedestal = createAnatomicalPedestal(maxAnisotropy);
    scene.add(pedestal);

    // 2. Cerebral Arterial Tree + Thrombus Clots + Flow Particle Definitions
    const vesselGroup = new THREE.Group();
    vesselGroup.name = 'arterial_tree';
    scene.add(vesselGroup);

    const arteryRigs = new Map<ArteryId, ArteryVisualRig>();
    const clickableArteryMeshes: THREE.Object3D[] = [];
    const flowParticles: FlowParticleSpec[] = [];

    const clotGeo = new THREE.SphereGeometry(1, 16, 12);
    const clotMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#f59e0b'),
      emissive: new THREE.Color('#dc2626'),
      emissiveIntensity: 0.9,
      roughness: 0.35,
      metalness: 0.15,
    });
    const clotHaloGeo = new THREE.RingGeometry(1.25, 1.85, 24);
    const clotHaloMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#fbbf24'),
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    for (const art of ARTERIES) {
      const vecPoints = art.points.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
      const mainCurve = new THREE.CatmullRomCurve3(vecPoints, false, 'catmullrom', 0.45);
      const tubularSegs = Math.max(24, art.points.length * 10);
      const mainGeo = new THREE.TubeGeometry(mainCurve, tubularSegs, art.radius, 12, false);

      const mat = new THREE.MeshPhysicalMaterial({
        color: _colorArteryNormal.clone(),
        emissive: _colorEmissiveNormal.clone(),
        emissiveIntensity: 0.55,
        roughness: 0.24,
        metalness: 0.08,
        clearcoat: 0.85,
        clearcoatRoughness: 0.18,
      });

      const mainMesh = new THREE.Mesh(mainGeo, mat);
      mainMesh.userData = { type: 'artery', arteryId: art.id, title: art.name, subtitle: `${art.code} · ${art.circulationLabel}` };
      mainMesh.renderOrder = 4;
      vesselGroup.add(mainMesh);
      clickableArteryMeshes.push(mainMesh);

      const branchMeshes: THREE.Mesh[] = [];
      if (art.branches) {
        for (const br of art.branches) {
          const bPoints = br.points.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
          const bCurve = new THREE.CatmullRomCurve3(bPoints, false, 'catmullrom', 0.45);
          const bGeo = new THREE.TubeGeometry(bCurve, 20, art.radius * br.radiusScale, 10, false);
          const bMesh = new THREE.Mesh(bGeo, mat);
          bMesh.userData = { type: 'artery', arteryId: art.id, title: art.name, subtitle: `${art.code} · Kortikal Dal` };
          bMesh.renderOrder = 4;
          vesselGroup.add(bMesh);
          branchMeshes.push(bMesh);
          clickableArteryMeshes.push(bMesh);

          const branchParticleCount = 6;
          for (let k = 0; k < branchParticleCount; k++) {
            flowParticles.push({
              arteryId: art.id,
              curve: bCurve,
              t: k / branchParticleCount,
              speed: 0.28 + Math.min(0.22, art.normalFlowMlMin / 900),
              baseRadius: Math.max(0.014, art.radius * br.radiusScale * 0.72),
              isBranch: true,
              clotT: art.clotT,
            });
          }
        }
      }

      // Thrombus / embolus visual marker positioned at clotT along the artery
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
        branchMeshes,
        material: mat,
        clotGroup,
        mainCurve,
      });

      // Spawn animated blood flow particles along main segment
      const count = Math.max(8, Math.min(22, Math.round(mainCurve.getLength() * 8.5)));
      const speed = 0.25 + Math.min(0.32, art.normalFlowMlMin / 700);
      for (let k = 0; k < count; k++) {
        flowParticles.push({
          arteryId: art.id,
          curve: mainCurve,
          t: k / count,
          speed,
          baseRadius: Math.max(0.018, art.radius * 0.76),
          isBranch: false,
          clotT: art.clotT,
        });
      }
    }

    // 3. InstancedMesh for Real-Time Animated Blood Flow Boluses
    const particleGeo = new THREE.CapsuleGeometry(0.65, 1.5, 4, 8);
    const particleMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.94,
      depthWrite: false,
    });
    const flowInstancedMesh = new THREE.InstancedMesh(
      particleGeo,
      particleMat,
      flowParticles.length,
    );
    flowInstancedMesh.frustumCulled = false;
    flowInstancedMesh.renderOrder = 5;
    flowInstancedMesh.instanceColor = new THREE.InstancedBufferAttribute(
      new Float32Array(flowParticles.length * 3),
      3,
    );
    scene.add(flowInstancedMesh);

    // 4. 3D Ischemic Territory Volumes (Core + Penumbra)
    const territoryGroup = new THREE.Group();
    territoryGroup.name = 'ischemic_territories';
    scene.add(territoryGroup);

    const territoryRigs = new Map<TerritoryId, TerritoryVisualRig>();
    const unitSphereGeo = new THREE.SphereGeometry(1, 24, 20);

    for (const key of Object.keys(TERRITORY_VOLUMES) as TerritoryId[]) {
      const vol = TERRITORY_VOLUMES[key];
      const grp = new THREE.Group();
      grp.visible = false;
      const coreMaterials: THREE.MeshStandardMaterial[] = [];
      const penumbraMaterials: THREE.MeshStandardMaterial[] = [];

      for (const lobe of vol.lobes) {
        const coreMat = new THREE.MeshStandardMaterial({
          color: new THREE.Color(vol.coreColor),
          emissive: new THREE.Color('#dc2626'),
          emissiveIntensity: 0.8,
          roughness: 0.45,
          transparent: true,
          opacity: 0.42,
          depthWrite: false,
        });
        const coreMesh = new THREE.Mesh(unitSphereGeo, coreMat);
        coreMesh.position.set(...lobe.center);
        coreMesh.scale.set(lobe.scale[0] * 0.78, lobe.scale[1] * 0.78, lobe.scale[2] * 0.78);
        if (lobe.rotation) coreMesh.rotation.set(...lobe.rotation);
        coreMesh.renderOrder = 2;
        grp.add(coreMesh);
        coreMaterials.push(coreMat);

        const penMat = new THREE.MeshStandardMaterial({
          color: new THREE.Color(vol.penumbraColor),
          emissive: new THREE.Color('#ea580c'),
          emissiveIntensity: 0.45,
          roughness: 0.6,
          transparent: true,
          opacity: 0.19,
          depthWrite: false,
        });
        const penMesh = new THREE.Mesh(unitSphereGeo, penMat);
        penMesh.position.set(...lobe.center);
        penMesh.scale.set(lobe.scale[0] * 1.1, lobe.scale[1] * 1.1, lobe.scale[2] * 1.1);
        if (lobe.rotation) penMesh.rotation.set(...lobe.rotation);
        penMesh.renderOrder = 2;
        grp.add(penMesh);
        penumbraMaterials.push(penMat);
      }

      territoryGroup.add(grp);
      territoryRigs.set(key, {
        id: key,
        group: grp,
        coreMaterials,
        penumbraMaterials,
      });
    }

    // 5. Clickable 3D Anatomical / Neurological Brain Region Markers
    const regionGroup = new THREE.Group();
    regionGroup.name = 'neurological_regions';
    scene.add(regionGroup);

    const regionRigs = new Map<string, RegionMarkerRig>();
    const clickableRegionMeshes: THREE.Object3D[] = [];
    const markerGeo = new THREE.SphereGeometry(0.115, 18, 14);
    const markerRingGeo = new THREE.RingGeometry(0.145, 0.195, 24);

    for (const region of BRAIN_REGIONS) {
      const baseColor = new THREE.Color(region.color);
      const mat = new THREE.MeshStandardMaterial({
        color: baseColor.clone(),
        emissive: baseColor.clone(),
        emissiveIntensity: 0.55,
        roughness: 0.3,
        metalness: 0.1,
        transparent: true,
        opacity: 0.9,
      });
      const mesh = new THREE.Mesh(markerGeo, mat);
      mesh.position.set(...region.pos3D);
      mesh.userData = {
        type: 'region',
        regionId: region.id,
        title: region.shortName,
        subtitle: `${region.primaryArteryName}${region.brodmann ? ` · ${region.brodmann}` : ''}`,
      };
      mesh.renderOrder = 7;
      regionGroup.add(mesh);
      clickableRegionMeshes.push(mesh);

      const ringMat = new THREE.MeshBasicMaterial({
        color: baseColor.clone(),
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const ringMesh = new THREE.Mesh(markerRingGeo, ringMat);
      ringMesh.position.set(...region.pos3D);
      ringMesh.renderOrder = 7;
      regionGroup.add(ringMesh);

      regionRigs.set(region.id, {
        id: region.id,
        mesh,
        ringMesh,
        material: mat,
        ringMaterial: ringMat,
        baseColor,
      });
    }

    // Pre-warm shaders on GPU
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycasting & Pointer Interactions
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let hoveredArteryId: ArteryId | null = null;
    let hoveredRegionId: string | null = null;
    let pointerDownPos = { x: 0, y: 0 };
    let lastMoveCheck = 0;

    const getPickTargets = () => {
      const s = stateRef.current;
      if (s.mode === 'map' && s.showRegionMarkers) {
        return [...clickableRegionMeshes, ...clickableArteryMeshes];
      }
      if (s.showRegionMarkers) {
        return [...clickableArteryMeshes, ...clickableRegionMeshes];
      }
      return clickableArteryMeshes;
    };

    const updatePointerNdc = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      return {
        localX: e.clientX - rect.left,
        localY: e.clientY - rect.top,
      };
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastMoveCheck < 45) return;
      lastMoveCheck = now;

      const { localX, localY } = updatePointerNdc(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(getPickTargets(), false);

      if (hits.length > 0) {
        const hitObj = hits[0].object;
        const ud = hitObj.userData;
        renderer.domElement.style.cursor = 'pointer';
        if (ud.type === 'artery') {
          hoveredArteryId = ud.arteryId;
          hoveredRegionId = null;
        } else if (ud.type === 'region') {
          hoveredRegionId = ud.regionId;
          hoveredArteryId = null;
        }
        setHoverInfo({
          title: ud.title,
          subtitle: ud.subtitle,
          x: localX,
          y: localY,
        });
      } else {
        hoveredArteryId = null;
        hoveredRegionId = null;
        renderer.domElement.style.cursor = 'grab';
        setHoverInfo(null);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const dx = e.clientX - pointerDownPos.x;
      const dy = e.clientY - pointerDownPos.y;
      if (dx * dx + dy * dy > 36) return; // Ignore orbit drags

      updatePointerNdc(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(getPickTargets(), false);
      if (hits.length === 0) return;

      const ud = hits[0].object.userData;
      if (ud.type === 'region') {
        stateRef.current.onSelectRegion(ud.regionId);
      } else if (ud.type === 'artery') {
        stateRef.current.onSelectArtery(ud.arteryId);
      }
    };

    const onPointerLeave = () => {
      hoveredArteryId = null;
      hoveredRegionId = null;
      setHoverInfo(null);
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);

    // ResizeObserver for crisp container tracking
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(200, Math.floor(entry.contentRect.width));
        const h = Math.max(200, Math.floor(entry.contentRect.height));
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    // Animation loop (paced via afterDraw on software WebGL, rAF on GPU)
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

    function tick() {
      if (disposed) return;

      const now = performance.now();
      const delta = Math.min(0.08, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += delta;

      const s = stateRef.current;

      // Smooth damped camera transitions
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

      // Update translucent brain shell opacities smoothly
      brainRig.cortexMaterial.opacity = THREE.MathUtils.damp(
        brainRig.cortexMaterial.opacity,
        s.brainOpacity,
        8,
        delta,
      );
      brainRig.cerebellumMaterial.opacity = Math.min(0.88, brainRig.cortexMaterial.opacity + 0.09);
      brainRig.brainstemMaterial.opacity = Math.min(0.92, brainRig.cortexMaterial.opacity + 0.18);
      brainRig.deepMaterial.opacity = Math.max(0.08, Math.min(0.32, 0.36 - brainRig.cortexMaterial.opacity * 0.45));

      // Compute occlusion cascade & active ischemic territories
      const cascade = computeOccludedCascade(s.occludedArteries);

      // Add territories from highlighted regions (when in neurological map / finding matcher)
      const activeTerritories = new Set<TerritoryId>(cascade.affectedTerritories);
      if (s.mode === 'map') {
        for (const rId of s.highlightedRegionIds) {
          const reg = BRAIN_REGIONS.find((r) => r.id === rId);
          if (reg) activeTerritories.add(reg.territoryId);
        }
        if (s.selectedRegionId) {
          const reg = BRAIN_REGIONS.find((r) => r.id === s.selectedRegionId);
          if (reg) activeTerritories.add(reg.territoryId);
        }
      }

      // Realistic cardiac systolic/diastolic pulse wave (~72 bpm => 1.2 Hz)
      const cardiacPhase = (elapsed * 1.2) % 1.0;
      const systolicPulse =
        Math.exp(-Math.pow((cardiacPhase - 0.18) / 0.11, 2)) +
        0.35 * Math.exp(-Math.pow((cardiacPhase - 0.46) / 0.16, 2));

      // Update arterial materials & thrombus clots
      for (const [id, rig] of arteryRigs) {
        const isDirectOccluded = cascade.directOccluded.has(id);
        const isDownstream = cascade.downstreamAffected.has(id);
        const isSelected = id === s.selectedArteryId || id === s.highlightedArteryId;
        const isHovered = id === hoveredArteryId;

        rig.clotGroup.visible = isDirectOccluded;
        if (isDirectOccluded) {
          const pulseScale = 1 + Math.sin(elapsed * 5) * 0.12;
          rig.clotGroup.scale.setScalar(pulseScale);
        }

        if (isDirectOccluded) {
          rig.material.color.lerp(_colorArteryOccluded, 0.18);
          rig.material.emissive.lerp(_colorEmissiveOccluded, 0.18);
          rig.material.emissiveIntensity = 0.75 + systolicPulse * 0.25;
        } else if (isDownstream) {
          rig.material.color.lerp(_colorArteryDownstream, 0.16);
          rig.material.emissive.lerp(_colorEmissiveOccluded, 0.16);
          rig.material.emissiveIntensity = 0.25;
        } else if (isSelected) {
          rig.material.color.lerp(_colorArterySelected, 0.22);
          rig.material.emissive.lerp(_colorEmissiveSelected, 0.22);
          rig.material.emissiveIntensity = 0.95 + systolicPulse * 0.35;
        } else if (isHovered) {
          rig.material.color.lerp(_colorArteryHovered, 0.25);
          rig.material.emissive.lerp(_colorEmissiveNormal, 0.25);
          rig.material.emissiveIntensity = 0.85;
        } else {
          rig.material.color.lerp(_colorArteryNormal, 0.15);
          rig.material.emissive.lerp(_colorEmissiveNormal, 0.15);
          rig.material.emissiveIntensity = 0.45 + systolicPulse * 0.28;
        }
      }

      // Update animated blood flow particles along curves
      const flowMul = s.flowPlaying ? s.flowSpeed * (0.65 + systolicPulse * 0.95) : 0;
      for (let i = 0; i < flowParticles.length; i++) {
        const p = flowParticles[i];
        const isDirectOccluded = cascade.directOccluded.has(p.arteryId);
        const isDownstream = cascade.downstreamAffected.has(p.arteryId);

        let blocked = isDownstream || (isDirectOccluded && (p.isBranch || p.t >= p.clotT - 0.03));

        if (!blocked) {
          p.t += delta * p.speed * flowMul;
          if (isDirectOccluded && !p.isBranch && p.t >= p.clotT - 0.03) {
            // Upstream particles stack/stall at clot then recycle from proximal entry
            p.t = 0.01;
          } else if (p.t > 1) {
            p.t -= 1;
          }
        } else if (s.flowPlaying) {
          // Very sluggish stagnant micro-drift in ischemic vessel
          p.t = (p.t + delta * 0.015) % 1;
        }

        const clampedT = Math.max(0.001, Math.min(0.999, p.t));
        p.curve.getPoint(clampedT, _pos);
        p.curve.getTangent(clampedT, _tan).normalize();
        _quat.setFromUnitVectors(_up, _tan);

        const r = blocked ? p.baseRadius * 0.48 : p.baseRadius * (0.95 + systolicPulse * 0.22);
        const stretch = blocked ? r * 0.9 : r * 1.45;
        _scale.set(r, stretch, r);
        _mat4.compose(_pos, _quat, _scale);
        flowInstancedMesh.setMatrixAt(i, _mat4);

        if (blocked) {
          _color.copy(_colorStagnantBlood);
        } else {
          _color.copy(_colorNormalBlood).lerp(_colorPulseBlood, systolicPulse * 0.65);
          if (p.arteryId === s.selectedArteryId || p.arteryId === s.highlightedArteryId) {
            _color.set('#e0f2fe');
          }
        }
        flowInstancedMesh.setColorAt(i, _color);
      }
      flowInstancedMesh.instanceMatrix.needsUpdate = true;
      if (flowInstancedMesh.instanceColor) flowInstancedMesh.instanceColor.needsUpdate = true;

      // Update 3D ischemic territory volumes
      const breath = 0.85 + Math.sin(elapsed * 2.6) * 0.15;
      for (const [tid, trig] of territoryRigs) {
        const show = activeTerritories.has(tid);
        trig.group.visible = show;
        if (show) {
          const isRealOcclusion = cascade.affectedTerritories.has(tid);
          for (const cm of trig.coreMaterials) {
            cm.opacity = (isRealOcclusion ? 0.42 : 0.28) * breath;
            cm.emissiveIntensity = isRealOcclusion ? 0.85 * breath : 0.55;
          }
          for (const pm of trig.penumbraMaterials) {
            pm.opacity = (isRealOcclusion ? 0.18 : 0.12) * breath;
          }
        }
      }

      // Update clickable 3D brain region markers
      const markersVisible = s.showRegionMarkers && (s.mode === 'map' || s.highlightedRegionIds.length > 0 || s.selectedRegionId !== null);
      regionGroup.visible = markersVisible;
      if (markersVisible) {
        for (const [rid, mrig] of regionRigs) {
          const isSelected = rid === s.selectedRegionId;
          const isHighlighted = s.highlightedRegionIds.includes(rid);
          const isHovered = rid === hoveredRegionId;

          const active = isSelected || isHighlighted || isHovered;
          const targetScale = isSelected ? 1.45 : isHighlighted ? 1.3 : isHovered ? 1.25 : s.mode === 'map' ? 0.92 : 0.001;
          const nextS = THREE.MathUtils.damp(mrig.mesh.scale.x, targetScale, 10, delta);
          mrig.mesh.scale.setScalar(nextS);

          const ringScale = active ? nextS * (1.15 + Math.sin(elapsed * 4.2) * 0.1) : nextS * 0.95;
          mrig.ringMesh.scale.setScalar(ringScale);
          mrig.ringMesh.lookAt(camera.position);

          mrig.material.emissiveIntensity = active ? 1.25 : 0.45;
          mrig.material.opacity = active ? 0.98 : 0.65;
          mrig.ringMaterial.opacity = active ? 0.92 : 0.28;
        }
      }

      renderer.render(scene, camera);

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
      controls.removeEventListener('start', cancelCameraTransition);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      // Dispose all GPU resources
      envRT.dispose();
      brainRig.bumpTexture.dispose();
      brainRig.cortexMaterial.dispose();
      brainRig.cerebellumMaterial.dispose();
      brainRig.brainstemMaterial.dispose();
      brainRig.deepMaterial.dispose();
      particleGeo.dispose();
      particleMat.dispose();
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

  const cascadeSummary = computeOccludedCascade(occludedArteries);
  const flowPercent = Math.round(
    (cascadeSummary.totalCurrentFlow / cascadeSummary.totalNormalFlow) * 100,
  );

  return (
    <div className="relative w-full h-full bg-[#090e17] overflow-hidden select-none">
      {/* Dedicated WebGL Mount Container */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* WebGL Context Lost Fallback */}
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

      {/* Minimal Top-Left Hemodynamic Telemetry Readout (Unboxed clinical text, no backdrop-filter) */}
      <div className="pointer-events-none absolute top-4 left-5 z-10 flex flex-col gap-1">
        <div className="flex items-center gap-3 text-xs text-slate-400">
          <span>Toplam Serebral Perfüzyon</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums text-slate-100 font-semibold">
            {cascadeSummary.totalCurrentFlow} mL/dk
          </span>
          <span aria-hidden="true">/</span>
          <span
            className={`font-mono tabular-nums font-medium ${
              flowPercent < 80 ? 'text-rose-400' : 'text-cyan-400'
            }`}
          >
            %{flowPercent}
          </span>
        </div>
        <div className="flex items-center gap-2 text-[11px] text-slate-500">
          <span>
            {mode === 'map'
              ? '3D beyin noktalarına veya damarlara tıklayarak lezyon-arter ilişkisini inceleyin'
              : 'Damarlara tıklayın, sürükleyerek döndürün, kaydırarak yakınlaştırın'}
          </span>
        </div>
      </div>

      {/* Hover Tooltip */}
      {hoverInfo && (
        <div
          className="pointer-events-none absolute z-20 px-3 py-1.5 rounded-md bg-[#0f172a] border border-slate-700/80 shadow-lg max-w-[260px]"
          style={{
            left: Math.min(hoverInfo.x + 14, 520),
            top: Math.max(12, hoverInfo.y - 36),
          }}
        >
          <p className="text-xs font-semibold text-slate-100 truncate">{hoverInfo.title}</p>
          <p className="text-[11px] text-slate-400 truncate">{hoverInfo.subtitle}</p>
        </div>
      )}

      {/* Collapsible Bottom Control Dock (Zero Viewport Occlusion, solid opaque-ish dark surface, NO backdrop-filter) */}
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
            {/* Camera Presets */}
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

            {/* Cortex Opacity Slider */}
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

            {/* Blood Flow Speed & Play/Pause */}
            <div className="flex items-center gap-2 whitespace-nowrap shrink-0">
              <button
                type="button"
                onClick={() => setFlowPlaying((p) => !p)}
                title={flowPlaying ? 'Akışı Duraklat' : 'Akışı Başlat'}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#131b2c] border border-slate-800 text-xs font-medium text-slate-200 hover:border-slate-700 transition-colors cursor-pointer"
              >
                {flowPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{flowPlaying ? 'Akış' : 'Durdu'}</span>
              </button>
              <input
                type="range"
                min={0.3}
                max={2.2}
                step={0.1}
                value={flowSpeed}
                onChange={(e) => setFlowSpeed(parseFloat(e.target.value))}
                className="clinical-slider w-16"
                aria-label="Kan akış hızı"
              />
            </div>

            {/* Region Markers Toggle */}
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
              <span>Bölge İşaretleri</span>
            </button>

            {/* Reset View */}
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
    </div>
  );
};
