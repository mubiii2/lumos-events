import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  useEventStore,
  BalloonLayout,
  BalloonSlotType,
  BalloonFullness,
  BalloonSizeMix,
  BackdropType,
  BackdropPanel,
  BalloonCluster,
} from '../store/useEventStore';
import { BalloonAttachments3D, AttachmentAnchor } from './BalloonAttachments3D';

/** Deterministic PRNG */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Seamless, silky latex balloon profile (rounded plump top at +Y, tapered neck/mouth at -Y) */
function createBalloonGeometry(): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -1.16),
    new THREE.Vector2(0.1, -1.14),
    new THREE.Vector2(0.065, -1.04),
    new THREE.Vector2(0.24, -0.95),
    new THREE.Vector2(0.46, -0.82),
    new THREE.Vector2(0.68, -0.62),
    new THREE.Vector2(0.86, -0.35),
    new THREE.Vector2(0.97, -0.04),
    new THREE.Vector2(1.0, 0.25),
    new THREE.Vector2(0.95, 0.54),
    new THREE.Vector2(0.81, 0.78),
    new THREE.Vector2(0.58, 0.96),
    new THREE.Vector2(0.3, 1.06),
    new THREE.Vector2(0.0, 1.09),
  ];
  const segments = 32;
  const geo = new THREE.LatheGeometry(pts, segments);

  // Explicitly weld normals across the 0 / 2π seam so clearcoat reflections are 100% seamless
  const normalAttr = geo.attributes.normal;
  const ringLen = pts.length;
  const nA = new THREE.Vector3();
  const nB = new THREE.Vector3();
  for (let j = 0; j < ringLen; j++) {
    const idxStart = j;
    const idxEnd = segments * ringLen + j;
    nA.fromBufferAttribute(normalAttr, idxStart);
    nB.fromBufferAttribute(normalAttr, idxEnd);
    nA.add(nB).normalize();
    normalAttr.setXYZ(idxStart, nA.x, nA.y, nA.z);
    normalAttr.setXYZ(idxEnd, nA.x, nA.y, nA.z);
  }
  normalAttr.needsUpdate = true;
  return geo;
}

/** Pillowed 3D 5-point Mylar Foil Star Balloon geometry */
function createFoilStarGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const outer = 1.15;
  const inner = 0.52;
  for (let i = 0; i < 10; i++) {
    const ang = (i * Math.PI) / 5 + Math.PI / 2;
    const r = i % 2 === 0 ? outer : inner;
    const x = Math.cos(ang) * r;
    const y = Math.sin(ang) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.28,
    bevelSize: 0.22,
    bevelSegments: 5,
    curveSegments: 12,
  });
  geo.center();
  return geo;
}

/** Pillowed 3D Mylar Foil Heart Balloon geometry */
function createFoilHeartGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, -0.95);
  s.bezierCurveTo(0.18, -0.78, 0.98, -0.22, 0.98, 0.36);
  s.bezierCurveTo(0.98, 0.85, 0.52, 1.04, 0.16, 0.84);
  s.bezierCurveTo(0.06, 0.78, 0.02, 0.68, 0, 0.58);
  s.bezierCurveTo(-0.02, 0.68, -0.06, 0.78, -0.16, 0.84);
  s.bezierCurveTo(-0.52, 1.04, -0.98, 0.85, -0.98, 0.36);
  s.bezierCurveTo(-0.98, -0.22, -0.18, -0.78, 0, -0.95);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.28,
    bevelSize: 0.2,
    bevelSegments: 5,
    curveSegments: 18,
  });
  geo.center();
  return geo;
}

const FULLNESS_COUNT: Record<BalloonFullness, number> = {
  minimal: 56,
  classic: 90,
  lush: 128,
  grand: 168,
};

interface PackedBalloon {
  x: number;
  y: number;
  z: number;
  anchorX: number;
  anchorY: number;
  anchorZ: number;
  radius: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  color: string;
  slotType: BalloonSlotType;
  seed: number;
}

const UP_AXIS = new THREE.Vector3(0, 1, 0);

/** Compute orientation so the balloon's mouth (-Y) ALWAYS points inward toward the frame/backdrop */
function computeInwardMouthRotation(
  x: number,
  y: number,
  z: number,
  anchorX: number,
  anchorY: number,
  anchorZ: number,
  slotType: BalloonSlotType,
  seed: number
): [number, number, number] {
  // Foil stars & hearts face outward toward the viewer with a gentle organic tilt
  if (slotType === 'foil-star' || slotType === 'foil-heart') {
    const tiltZ = ((seed % 100) / 100 - 0.5) * 0.55;
    const tiltY = (((seed * 7) % 100) / 100 - 0.5) * 0.4;
    const tiltX = (((seed * 13) % 100) / 100 - 0.5) * 0.25;
    return [tiltX, tiltY, tiltZ];
  }

  // Vector pointing FROM the frame/backdrop anchor OUTWARD through the balloon center
  // +Y (plump dome) aligns with outDir -> -Y (mouth/knot) points STRICTLY INWARD toward the frame/backdrop!
  const dx = x - anchorX;
  const dy = y - anchorY;
  const dz = Math.max(0.32, z - anchorZ) * 1.15;
  const outDir = new THREE.Vector3(dx, dy, dz);
  if (outDir.lengthSq() < 0.0001) {
    outDir.set(0, 0.2, 1);
  }
  outDir.normalize();

  const quat = new THREE.Quaternion().setFromUnitVectors(UP_AXIS, outDir);
  const euler = new THREE.Euler().setFromQuaternion(quat, 'XYZ');
  return [euler.x, euler.y, euler.z];
}

function getLatexMaterialProps(slotType: BalloonSlotType): {
  roughness: number;
  metalness: number;
  clearcoat: number;
  clearcoatRoughness: number;
} {
  switch (slotType) {
    case 'matte':
      return { roughness: 0.68, metalness: 0.02, clearcoat: 0.08, clearcoatRoughness: 0.4 };
    case 'pearl':
      return { roughness: 0.24, metalness: 0.18, clearcoat: 0.72, clearcoatRoughness: 0.16 };
    case 'chrome':
      return { roughness: 0.09, metalness: 0.88, clearcoat: 1.0, clearcoatRoughness: 0.06 };
    case 'foil-orb':
    case 'foil-star':
    case 'foil-heart':
      return { roughness: 0.13, metalness: 0.94, clearcoat: 1.0, clearcoatRoughness: 0.08 };
    default:
      return { roughness: 0.3, metalness: 0.1, clearcoat: 0.5, clearcoatRoughness: 0.18 };
  }
}

/** Sample a point along a polyline */
function samplePolyline(
  pts: [number, number][],
  u: number
): { x: number; y: number; nx: number; ny: number } {
  const clamped = Math.max(0, Math.min(1, u));
  const segLens: number[] = [];
  let total = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
    segLens.push(l);
    total += l;
  }
  let target = clamped * total;
  for (let i = 0; i < segLens.length; i++) {
    if (target <= segLens[i] || i === segLens.length - 1) {
      const lt = segLens[i] > 0 ? target / segLens[i] : 0;
      const x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * lt;
      const y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * lt;
      const dx = pts[i + 1][0] - pts[i][0];
      const dy = pts[i + 1][1] - pts[i][1];
      const len = Math.hypot(dx, dy) || 1;
      return { x, y, nx: -dy / len, ny: dx / len };
    }
    target -= segLens[i];
  }
  return { x: pts[0][0], y: pts[0][1], nx: 0, ny: 1 };
}

/** Builds a dynamic connected silhouette from left-to-right customPanels */
function buildCustomPanelsSilhouette(panels: BackdropPanel[]): [number, number][] {
  const sorted = [...panels].sort((a, b) => a.x - b.x);
  const pts: [number, number][] = [];
  const isSquareKind = (k: BackdropPanel['kind']) =>
    k === 'square-panel' || k === 'square-frame' || k === 'shimmer-panel';

  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  const firstHalfW = first.kind === 'ring' ? first.height * 0.5 : first.width / 2;
  const lastHalfW = last.kind === 'ring' ? last.height * 0.5 : last.width / 2;
  const lx = first.x - firstHalfW - 0.14;
  const rx = last.x + lastHalfW + 0.14;

  if (isSquareKind(first.kind)) {
    pts.push([lx, 0.42], [lx, first.height * 0.52], [lx, first.height + 0.1]);
  } else {
    pts.push(
      [lx - 0.22, 0.42],
      [lx - 0.08, first.height * 0.36],
      [lx + 0.08, first.height * 0.72],
      [first.x - firstHalfW * 0.45, first.height + 0.02],
      [first.x, first.height + 0.14]
    );
  }

  for (let i = 1; i < sorted.length - 1; i++) {
    const p = sorted[i];
    const hw = p.kind === 'ring' ? p.height * 0.5 : p.width / 2;
    if (isSquareKind(p.kind)) {
      pts.push([p.x - hw * 0.65, p.height + 0.12], [p.x + hw * 0.65, p.height + 0.12]);
    } else {
      pts.push(
        [p.x - hw * 0.55, p.height * 0.94],
        [p.x, p.height + 0.22],
        [p.x + hw * 0.55, p.height * 0.94]
      );
    }
  }

  if (sorted.length > 1) {
    if (isSquareKind(last.kind)) {
      pts.push(
        [last.x - lastHalfW * 0.35, last.height + 0.14],
        [rx, last.height + 0.14],
        [rx, last.height * 0.55],
        [rx + 0.06, 0.42]
      );
    } else {
      pts.push(
        [last.x, last.height + 0.14],
        [last.x + lastHalfW * 0.45, last.height + 0.02],
        [rx - 0.08, last.height * 0.72],
        [rx + 0.08, last.height * 0.36],
        [rx + 0.22, 0.42]
      );
    }
  } else {
    if (isSquareKind(first.kind)) {
      pts.push([rx, first.height + 0.1], [rx, first.height * 0.52], [rx, 0.42]);
    } else {
      pts.push(
        [first.x + firstHalfW * 0.45, first.height + 0.02],
        [rx - 0.08, first.height * 0.72],
        [rx + 0.08, first.height * 0.36],
        [rx + 0.22, 0.42]
      );
    }
  }

  return pts;
}

/** Evaluates a point along the exact silhouette of the active backdrop */
function sampleBackdropSilhouette(
  backdropType: BackdropType,
  sizeFt: number,
  s: number,
  fullCircle = false,
  customPanels: BackdropPanel[] = []
): { x: number; y: number; nx: number; ny: number } {
  if (backdropType === 'none' && customPanels.length > 0) {
    return samplePolyline(buildCustomPanelsSilhouette(customPanels), s);
  }
  const r = sizeFt / 2;

  if (backdropType === 'ring' || backdropType === 'double-ring') {
    const cy = r + 0.14;
    const rad = r + 0.08;
    const angle = fullCircle
      ? -Math.PI / 2 - s * Math.PI * 2
      : Math.PI * 1.18 - s * Math.PI * 1.36;
    const nx = Math.cos(angle);
    const ny = Math.sin(angle);
    return {
      x: nx * rad,
      y: Math.max(0.36, cy + ny * rad),
      nx,
      ny,
    };
  }

  if (backdropType === 'hex-arch') {
    const cy = r + 0.05;
    const rad = r + 0.08;
    const angles = [
      (7 * Math.PI) / 6,
      (5 * Math.PI) / 6,
      Math.PI / 2,
      Math.PI / 6,
      -Math.PI / 6,
      -Math.PI / 2,
      (7 * Math.PI) / 6,
    ];
    const verts: [number, number][] = (fullCircle ? angles : angles.slice(0, 5)).map((a) => [
      Math.cos(a) * rad,
      Math.max(0.35, cy + Math.sin(a) * rad),
    ]);
    return samplePolyline(verts, s);
  }

  if (
    backdropType === 'chiara-triple' ||
    backdropType === 'arch-square-arch' ||
    backdropType === 'wave-square' ||
    backdropType === 'sail-arch-combo' ||
    backdropType === 'none'
  ) {
    const halfW = sizeFt * 0.62;
    const sideH = sizeFt * 0.76;
    const peakH = sizeFt + 0.08;
    const pts: [number, number][] = [
      [-halfW, 0.4],
      [-halfW, sideH * 0.65],
      [-halfW * 0.85, sideH * 1.05],
      [-halfW * 0.48, peakH * 0.96],
      [0, peakH],
      [halfW * 0.48, peakH * 0.96],
      [halfW * 0.85, sideH * 1.02],
      [halfW, sideH * 0.62],
      [halfW, 0.4],
    ];
    return samplePolyline(pts, s);
  }

  if (backdropType === 'ring-shimmer') {
    const cy = r + 0.14;
    const rad = r * 0.95 + 0.08;
    const angle = fullCircle
      ? -Math.PI / 2 - s * Math.PI * 2
      : Math.PI * 1.18 - s * Math.PI * 1.36;
    const nx = Math.cos(angle);
    const ny = Math.sin(angle);
    return { x: nx * rad, y: Math.max(0.36, cy + ny * rad), nx, ny };
  }

  const widthFactor =
    backdropType === 'drape-wall' ? 1.42 : backdropType === 'shimmer-wall' ? 1.24 : 1.15;
  const halfW = (sizeFt * widthFactor) / 2;
  const topY = sizeFt + (backdropType === 'drape-wall' ? 0.45 : 0.05);
  const rectPts: [number, number][] = fullCircle
    ? [
        [-halfW, 0.4],
        [-halfW, topY],
        [halfW, topY],
        [halfW, 0.4],
        [-halfW, 0.4],
      ]
    : [
        [-halfW, 0.4],
        [-halfW, topY],
        [halfW, topY],
        [halfW, 0.4],
      ];
  return samplePolyline(rectPts, s);
}

/** Maps Garland Layout + normalized `t` + user's Start/End/Shift freedom parameters */
function computeDynamicSpinePoint(
  layout: BalloonLayout,
  rawT: number,
  sizeFt: number,
  backdropType: BackdropType,
  customPanels: BackdropPanel[],
  garlandStart: number,
  garlandEnd: number,
  garlandShift: number
): { x: number; y: number; nx: number; ny: number } {
  const isCircular =
    backdropType === 'ring' || backdropType === 'double-ring' || backdropType === 'hex-arch';

  // Apply user's easy trim (Start..End) and slide/rotate (Shift)
  const span = Math.max(0.12, garlandEnd - garlandStart);
  let t = garlandStart + rawT * span + garlandShift;
  if (isCircular && (layout === 'full-360' || layout === 'crescent-half')) {
    t = ((t % 1) + 1) % 1;
  } else {
    t = Math.max(0, Math.min(1, t));
  }

  switch (layout) {
    case 'full-360':
      return sampleBackdropSilhouette(backdropType, sizeFt, t, isCircular, customPanels);

    case 'full-arch':
      return sampleBackdropSilhouette(backdropType, sizeFt, t, false, customPanels);

    case 'asymmetric-arch':
      return sampleBackdropSilhouette(backdropType, sizeFt, 0.02 + t * 0.74, false, customPanels);

    case 'crescent-half':
      if (isCircular) {
        const r = sizeFt / 2;
        const cy = r + 0.14;
        const rad = r + 0.08;
        const angle = Math.PI * 1.42 - t * Math.PI * 1.05 - garlandShift * Math.PI * 2;
        return {
          x: Math.cos(angle) * rad,
          y: Math.max(0.38, cy + Math.sin(angle) * rad),
          nx: Math.cos(angle),
          ny: Math.sin(angle),
        };
      }
      return sampleBackdropSilhouette(backdropType, sizeFt, t * 0.56, false, customPanels);

    case 'top-crown': {
      const sStart = isCircular ? 0.24 : 0.28;
      const sEnd = isCircular ? 0.76 : 0.72;
      return sampleBackdropSilhouette(
        backdropType,
        sizeFt,
        sStart + t * (sEnd - sStart),
        false,
        customPanels
      );
    }

    case 'opposite-clusters': {
      const isFirst = t < 0.55;
      const localT = isFirst ? t / 0.55 : (t - 0.55) / 0.45;
      const s = isFirst ? 0.16 + localT * 0.3 : 0.74 + localT * 0.24;
      return sampleBackdropSilhouette(backdropType, sizeFt, s, false, customPanels);
    }

    case 'left-cascade':
      return sampleBackdropSilhouette(backdropType, sizeFt, t * 0.48, false, customPanels);

    case 'right-cascade':
      return sampleBackdropSilhouette(backdropType, sizeFt, 1 - t * 0.48, false, customPanels);

    case 'double-pillars': {
      const isLeft = t < 0.5;
      const localT = isLeft ? t * 2 : (t - 0.5) * 2;
      const side = isLeft ? -1 : 1;
      const spanX =
        backdropType === 'ring' || backdropType === 'double-ring' || backdropType === 'hex-arch'
          ? sizeFt * 0.56
          : sizeFt * 0.65;
      const x = side * spanX + Math.sin(localT * Math.PI) * side * 0.16;
      const y = 0.42 + localT * (sizeFt * 0.9);
      return { x, y, nx: side, ny: 0.2 };
    }
  }
}

function pickBalloonRadius(rRoll: number, sizeMix: BalloonSizeMix, scale: number, jitter: number): number {
  let baseR = 0.36;
  if (sizeMix === 'uniform') {
    baseR = rRoll < 0.25 ? 0.38 : rRoll > 0.75 ? 0.32 : 0.35;
  } else if (sizeMix === 'jumbo') {
    baseR = rRoll < 0.3 ? 0.62 : rRoll < 0.62 ? 0.42 : 0.23;
  } else {
    // 'organic'
    baseR = rRoll < 0.18 ? 0.52 : rRoll > 0.72 ? 0.22 : 0.36;
  }
  return baseR * scale * (0.9 + jitter * 0.2);
}

/** Confetti dot positions tucked inside a clear Bobo confetti balloon */
const CONFETTI_OFFSETS: [number, number, number, number, number][] = [
  [0.52, 0.36, 0.48, 0.4, 0.2],
  [-0.48, 0.42, 0.52, -0.5, 0.6],
  [0.18, -0.52, 0.56, 0.8, -0.3],
  [-0.58, -0.18, 0.44, 0.2, 0.9],
  [0.56, -0.28, 0.42, -0.7, 0.4],
  [-0.22, 0.64, 0.42, 0.5, -0.5],
  [0.34, 0.56, -0.38, -0.3, 0.7],
  [-0.36, -0.54, 0.38, 0.6, 0.3],
  [0.05, 0.12, 0.74, 0.1, 0.2],
  [-0.14, -0.18, -0.68, -0.4, -0.2],
];

/** Renders a single balloon based on its per-color BalloonSlotType */
const BalloonMesh: React.FC<{
  b: PackedBalloon;
  latexGeo: THREE.LatheGeometry;
  orbGeo: THREE.SphereGeometry;
  starGeo: THREE.ExtrudeGeometry;
  heartGeo: THREE.ExtrudeGeometry;
  confettiGeo: THREE.CircleGeometry;
}> = ({ b, latexGeo, orbGeo, starGeo, heartGeo, confettiGeo }) => {
  // 1. Crystal-Clear Transparent Bobo Balloon
  if (b.slotType === 'transparent') {
    return (
      <group
        position={[b.x, b.y, b.z]}
        rotation={[b.rotX, b.rotY, b.rotZ]}
        scale={[b.radius, b.radius, b.radius]}
      >
        <mesh geometry={orbGeo} renderOrder={2}>
          <meshPhysicalMaterial
            color="#ffffff"
            emissive={b.color}
            emissiveIntensity={0.08}
            transparent
            opacity={0.32}
            roughness={0.05}
            metalness={0.12}
            clearcoat={1.0}
            clearcoatRoughness={0.04}
            depthWrite={false}
          />
        </mesh>
        {/* Subtle internal rim sheen bubble */}
        <mesh scale={[0.92, 0.92, 0.92]}>
          <sphereGeometry args={[0.95, 16, 12]} />
          <meshPhysicalMaterial
            color={b.color}
            transparent
            opacity={0.14}
            roughness={0.08}
            metalness={0.15}
            depthWrite={false}
          />
        </mesh>
      </group>
    );
  }

  // 2. Clear Bobo Confetti Balloon (transparent crystal shell + fluttering metallic confetti dots inside!)
  if (b.slotType === 'confetti') {
    return (
      <group
        position={[b.x, b.y, b.z]}
        rotation={[b.rotX, b.rotY, b.rotZ]}
        scale={[b.radius, b.radius, b.radius]}
      >
        {/* Confetti dots inside */}
        {CONFETTI_OFFSETS.map(([cx, cy, cz, rx, ry], ci) => (
          <mesh
            key={ci}
            geometry={confettiGeo}
            position={[cx, cy, cz]}
            rotation={[rx, ry, ci * 0.7]}
          >
            <meshStandardMaterial
              color={ci % 3 === 0 ? '#f7df94' : b.color}
              metalness={0.92}
              roughness={0.18}
              side={THREE.DoubleSide}
            />
          </mesh>
        ))}
        {/* Crystal clear outer shell */}
        <mesh geometry={orbGeo} renderOrder={2}>
          <meshPhysicalMaterial
            color="#ffffff"
            transparent
            opacity={0.3}
            roughness={0.05}
            metalness={0.1}
            clearcoat={1.0}
            clearcoatRoughness={0.03}
            depthWrite={false}
          />
        </mesh>
      </group>
    );
  }

  // 3. 4D Spherical Mylar Foil Orb (glossy chrome sphere + subtle equatorial seam)
  if (b.slotType === 'foil-orb') {
    const props = getLatexMaterialProps('foil-orb');
    return (
      <group
        position={[b.x, b.y, b.z]}
        rotation={[b.rotX, b.rotY, b.rotZ]}
        scale={[b.radius, b.radius, b.radius]}
      >
        <mesh geometry={orbGeo} castShadow>
          <meshPhysicalMaterial color={b.color} {...props} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.955, 0.022, 6, 28]} />
          <meshStandardMaterial color={b.color} metalness={0.95} roughness={0.22} />
        </mesh>
      </group>
    );
  }

  // 4. Pillowed 3D Mylar Foil Star Balloon
  if (b.slotType === 'foil-star') {
    const props = getLatexMaterialProps('foil-star');
    const sc = b.radius * 1.18;
    return (
      <mesh
        geometry={starGeo}
        position={[b.x, b.y, b.z]}
        rotation={[b.rotX, b.rotY, b.rotZ]}
        scale={[sc, sc, sc]}
        castShadow
      >
        <meshPhysicalMaterial color={b.color} {...props} />
      </mesh>
    );
  }

  // 5. Pillowed 3D Mylar Foil Heart Balloon
  if (b.slotType === 'foil-heart') {
    const props = getLatexMaterialProps('foil-heart');
    const sc = b.radius * 1.12;
    return (
      <mesh
        geometry={heartGeo}
        position={[b.x, b.y, b.z]}
        rotation={[b.rotX, b.rotY, b.rotZ]}
        scale={[sc, sc, sc]}
        castShadow
      >
        <meshPhysicalMaterial color={b.color} {...props} />
      </mesh>
    );
  }

  // 6. Standard Seamless Latex Balloon (Matte / Pearl / Chrome) with mouth strictly inward!
  const props = getLatexMaterialProps(b.slotType);
  return (
    <mesh
      geometry={latexGeo}
      position={[b.x, b.y, b.z]}
      rotation={[b.rotX, b.rotY, b.rotZ]}
      scale={[b.radius, b.radius, b.radius]}
      castShadow
    >
      <meshPhysicalMaterial color={b.color} {...props} />
    </mesh>
  );
};

export const BalloonGarland3D: React.FC = () => {
  const stageHeight = useEventStore((s) => s.stageHeight);
  const stageDepth = useEventStore((s) => s.stageDepth);
  const backdropType = useEventStore((s) => s.backdropType);
  const backdropSizeFt = useEventStore((s) => s.backdropSizeFt);
  const customPanels = useEventStore((s) => s.customPanels);

  const balloonsEnabled = useEventStore((s) => s.balloonsEnabled);
  const balloonColorCount = useEventStore((s) => s.balloonColorCount);
  const balloonColors = useEventStore((s) => s.balloonColors);
  const balloonSlotTypes = useEventStore((s) => s.balloonSlotTypes);
  const balloonFullness = useEventStore((s) => s.balloonFullness);
  const balloonLayout = useEventStore((s) => s.balloonLayout);
  const balloonScale = useEventStore((s) => s.balloonScale);
  const garlandStart = useEventStore((s) => s.garlandStart);
  const garlandEnd = useEventStore((s) => s.garlandEnd);
  const garlandShift = useEventStore((s) => s.garlandShift);
  const garlandSpread = useEventStore((s) => s.garlandSpread);
  const balloonSizeMix = useEventStore((s) => s.balloonSizeMix);
  const balloonClusters = useEventStore((s) => s.balloonClusters);
  const balloonAttachments = useEventStore((s) => s.balloonAttachments);
  const attachmentColor = useEventStore((s) => s.attachmentColor);

  const backdropZ = -10 - stageDepth / 2 + 1.8;

  const latexGeo = useMemo(() => createBalloonGeometry(), []);
  const orbGeo = useMemo(() => new THREE.SphereGeometry(0.95, 22, 16), []);
  const starGeo = useMemo(() => createFoilStarGeometry(), []);
  const heartGeo = useMemo(() => createFoilHeartGeometry(), []);
  const confettiGeo = useMemo(() => new THREE.CircleGeometry(0.11, 8), []);

  const { balloons, anchorSpots } = useMemo(() => {
    if (!balloonsEnabled) {
      return { balloons: [] as PackedBalloon[], anchorSpots: [] as AttachmentAnchor[] };
    }

    const activeCount = Math.max(1, Math.min(5, balloonColorCount));
    const activePalette = balloonColors.slice(0, activeCount);
    const activeTypes: BalloonSlotType[] = Array.from({ length: activeCount }).map(
      (_, i) => balloonSlotTypes[i] || 'matte'
    );

    const baseCount = FULLNESS_COUNT[balloonFullness];
    const trimScale = Math.max(0.35, garlandEnd - garlandStart);
    const count = Math.round(
      (balloonLayout === 'full-360' ? baseCount * 1.28 : baseCount) * trimScale
    );
    const rand = mulberry32(88421 + count * 17 + activeCount * 31);

    const frontFaceZ =
      backdropType === 'ring' || backdropType === 'double-ring' || backdropType === 'hex-arch'
        ? 0.16
        : 0.24;

    const items: PackedBalloon[] = [];
    const clusterSegments = Math.max(4, activeCount * 2);

    // 1. Main Backdrop Garland
    for (let i = 0; i < count; i++) {
      const t = i / Math.max(1, count - 1);
      const spine = computeDynamicSpinePoint(
        balloonLayout,
        t,
        backdropSizeFt,
        backdropType,
        customPanels,
        garlandStart,
        garlandEnd,
        garlandShift
      );

      const rRoll = rand();
      const radius = pickBalloonRadius(rRoll, balloonSizeMix, balloonScale, rand());

      const envelope =
        balloonLayout === 'full-360' ? 0.92 : 0.7 + Math.sin(t * Math.PI) * 0.36;
      const radialSpread = (rRoll > 0.72 ? 0.62 : 0.42) * envelope * balloonScale * garlandSpread;
      const ang = rand() * Math.PI * 2;
      const dist = 0.1 + rand() * radialSpread;

      const x = spine.x + Math.cos(ang) * dist;
      const y = Math.max(radius * 1.04, spine.y + Math.sin(ang) * dist * 0.9);
      const zLayer = rRoll > 0.72 ? 0.42 : 0.18;
      const z = frontFaceZ + radius * 0.95 + rand() * zLayer;

      const pocketIdx = Math.floor(t * clusterSegments + (rand() - 0.5) * 0.65);
      const slotIdx = ((pocketIdx % activeCount) + activeCount) % activeCount;
      const color = activePalette[slotIdx];
      const slotType = activeTypes[slotIdx];

      items.push({
        x,
        y,
        z,
        anchorX: spine.x,
        anchorY: spine.y,
        anchorZ: frontFaceZ * 0.35,
        radius,
        rotX: 0,
        rotY: 0,
        rotZ: 0,
        color,
        slotType,
        seed: Math.floor(rand() * 10000),
      });
    }

    // 2. Extra User-Placed Custom Clusters (Easy Freedom!)
    balloonClusters.forEach((cl: BalloonCluster, cIdx) => {
      const cRand = mulberry32(4109 + cIdx * 733);
      const cCount = Math.round(13 * cl.size);
      for (let k = 0; k < cCount; k++) {
        const rRoll = cRand();
        const radius = pickBalloonRadius(rRoll, balloonSizeMix, balloonScale * cl.size, cRand());
        const ang = cRand() * Math.PI * 2;
        const dist = (0.12 + cRand() * 0.72) * cl.size;
        const x = cl.x + Math.cos(ang) * dist;
        const y = Math.max(radius * 1.04, cl.y + Math.sin(ang) * dist * 0.85);
        const z = frontFaceZ + radius * 0.98 + cRand() * 0.48;

        const slotIdx =
          cl.colorIndex >= 0 && cl.colorIndex < activeCount
            ? cl.colorIndex
            : k % activeCount;

        items.push({
          x,
          y,
          z,
          anchorX: cl.x,
          anchorY: cl.y,
          anchorZ: frontFaceZ * 0.35,
          radius,
          rotX: 0,
          rotY: 0,
          rotZ: 0,
          color: activePalette[slotIdx],
          slotType: activeTypes[slotIdx],
          seed: Math.floor(cRand() * 10000),
        });
      }
    });

    // 3. Deterministic collision-relaxation pass
    for (let iter = 0; iter < 14; iter++) {
      for (let i = 0; i < items.length; i++) {
        const a = items[i];
        for (let j = i + 1; j < items.length; j++) {
          const b = items[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dz = b.z - a.z;
          const distSq = dx * dx + dy * dy + dz * dz;
          const minDist = (a.radius + b.radius) * 0.88;
          if (distSq < minDist * minDist && distSq > 0.0001) {
            const dist = Math.sqrt(distSq);
            const push = (minDist - dist) * 0.42;
            const nx = dx / dist;
            const ny = dy / dist;
            const nz = dz / dist;

            a.x -= nx * push;
            a.y -= ny * push;
            a.z -= nz * push * 0.65;

            b.x += nx * push;
            b.y += ny * push;
            b.z += nz * push * 0.65;
          }
        }
        if (a.y < a.radius * 1.04) a.y = a.radius * 1.04;
        const minZ = frontFaceZ + a.radius * 0.92;
        if (a.z < minZ) a.z = minZ;
        if (a.z > frontFaceZ + 1.65) a.z = frontFaceZ + 1.65;
      }
    }

    // 4. Compute exact inward-facing mouth rotations AFTER relaxation!
    for (let i = 0; i < items.length; i++) {
      const a = items[i];
      const [rx, ry, rz] = computeInwardMouthRotation(
        a.x,
        a.y,
        a.z,
        a.anchorX,
        a.anchorY,
        a.anchorZ,
        a.slotType,
        a.seed
      );
      a.rotX = rx;
      a.rotY = ry;
      a.rotZ = rz;
    }

    // 5. Attachment anchors along the trimmed garland
    const anchorSpots: AttachmentAnchor[] = [];
    const spotCount = Math.max(6, Math.round(count * 0.14));
    for (let k = 0; k < spotCount; k++) {
      const t = (k + 0.5) / spotCount;
      const spine = computeDynamicSpinePoint(
        balloonLayout,
        t,
        backdropSizeFt,
        backdropType,
        customPanels,
        garlandStart,
        garlandEnd,
        garlandShift
      );
      const side = k % 2 === 0 ? 1 : -1;
      anchorSpots.push({
        pos: [
          spine.x + spine.nx * 0.42 * side,
          Math.max(0.65, spine.y + spine.ny * 0.38),
          frontFaceZ + 0.92 + (k % 3) * 0.1,
        ],
        rot: [
          0.18 + (k % 3) * 0.1,
          side * 0.38,
          Math.atan2(spine.ny, spine.nx) - Math.PI / 2 + side * 0.38,
        ],
        scale: (0.78 + (k % 3) * 0.16) * balloonScale,
      });
    }

    return { balloons: items, anchorSpots };
  }, [
    balloonsEnabled,
    balloonColorCount,
    balloonColors,
    balloonSlotTypes,
    balloonFullness,
    balloonLayout,
    balloonScale,
    garlandStart,
    garlandEnd,
    garlandShift,
    garlandSpread,
    balloonSizeMix,
    balloonClusters,
    backdropSizeFt,
    backdropType,
    customPanels,
  ]);

  if (!balloonsEnabled) return null;

  return (
    <group position={[0, stageHeight, backdropZ]}>
      {balloons.map((b, idx) => (
        <BalloonMesh
          key={idx}
          b={b}
          latexGeo={latexGeo}
          orbGeo={orbGeo}
          starGeo={starGeo}
          heartGeo={heartGeo}
          confettiGeo={confettiGeo}
        />
      ))}

      {/* Realistic sculpted 3D Balloon Attachments */}
      <BalloonAttachments3D
        attachments={balloonAttachments}
        anchorSpots={anchorSpots}
        attachmentColor={attachmentColor}
      />
    </group>
  );
};
