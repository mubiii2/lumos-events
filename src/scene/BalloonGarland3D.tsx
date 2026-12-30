import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  useEventStore,
  BalloonLayout,
  BalloonFinish,
  BalloonFullness,
  BackdropType,
  BackdropPanel,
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

/** Seamless, silky latex balloon profile (rounded plump top, tapered neck, tiny knot — zero UV/normal seam) */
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
  radius: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  color: string;
  roughness: number;
  metalness: number;
  clearcoat: number;
}

interface LeafAccent {
  pos: [number, number, number];
  rot: [number, number, number];
  scale: number;
}

function getFinishProps(
  finish: BalloonFinish,
  idx: number
): { roughness: number; metalness: number; clearcoat: number } {
  if (finish === 'matte') return { roughness: 0.62, metalness: 0.02, clearcoat: 0.12 };
  if (finish === 'pearl') return { roughness: 0.24, metalness: 0.18, clearcoat: 0.72 };
  if (finish === 'chrome') return { roughness: 0.12, metalness: 0.86, clearcoat: 0.9 };
  const m = idx % 5;
  if (m === 0) return { roughness: 0.12, metalness: 0.85, clearcoat: 0.9 };
  if (m === 1 || m === 2) return { roughness: 0.24, metalness: 0.16, clearcoat: 0.7 };
  return { roughness: 0.48, metalness: 0.04, clearcoat: 0.35 };
}

/** Sample a point along a polyline (used for Square, Shimmer, Drape & Hexagon perimeters) */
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
      // Outward normal (rotated 90deg left of clockwise path)
      return { x, y, nx: -dy / len, ny: dx / len };
    }
    target -= segLens[i];
  }
  return { x: pts[0][0], y: pts[0][1], nx: 0, ny: 1 };
}

/** Builds a dynamic connected silhouette from left-to-right customPanels (curved on arches/waves, crisp square corners on square panels!) */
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

  // 1. Left climb (curved cascade on arch/wave, straight vertical on square)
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

  // 2. Connect smoothly across middle panels' tops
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

  // 3. Right descent (crisp square corner + straight vertical drop on square, curved cascade on arch/wave)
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

/**
 * Evaluates a point along the EXACT silhouette of the active backdrop.
 * `s` in [0, 1] traces clockwise from bottom-left -> up left -> across top -> down right -> bottom-right.
 * For closed shapes (Ring, Double Ring, Hex), `fullCircle` wraps all 360° around the bottom too!
 */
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

  // 1. CIRCULAR RING & DOUBLE RING — true circular arc!
  if (backdropType === 'ring' || backdropType === 'double-ring') {
    const cy = r + 0.14;
    const rad = r + 0.08;
    // fullCircle: 0..1 -> 270deg (bottom) clockwise full 360deg
    // open arch: 0..1 -> 215deg (bottom-left) clockwise to -35deg (bottom-right)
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

  // 2. HEXAGONAL ARCH — traces exact 6-sided polygon perimeter!
  if (backdropType === 'hex-arch') {
    const cy = r + 0.05;
    const rad = r + 0.08;
    // Clockwise from bottom-left vertex -> left -> top-left -> top-right -> right -> bottom-right -> bottom-left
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

  // 3. MULTI-PANEL ARCH COMBOS (Triple Chiara, Arch+Square+Arch, W-Arch+Square, Sail Combo, or Custom Panels)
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

  // 4. RING + SHIMMER WALL — wraps around the front circular ring cleanly!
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

  // 4. SQUARE FRAME / SHIMMER WALL / PLEATED DRAPE — crisp architectural rectangle!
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

/** Maps a Garland Layout + normalized parameter `t` in [0, 1] onto the active backdrop's exact silhouette */
function computeDynamicSpinePoint(
  layout: BalloonLayout,
  t: number,
  sizeFt: number,
  backdropType: BackdropType,
  customPanels: BackdropPanel[] = []
): { x: number; y: number; nx: number; ny: number } {
  const isCircular = backdropType === 'ring' || backdropType === 'double-ring' || backdropType === 'hex-arch';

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
        const angle = Math.PI * 1.42 - t * Math.PI * 1.05;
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
      return sampleBackdropSilhouette(backdropType, sizeFt, sStart + t * (sEnd - sStart), false, customPanels);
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
      const span =
        backdropType === 'ring' || backdropType === 'double-ring' || backdropType === 'hex-arch'
          ? sizeFt * 0.56
          : sizeFt * 0.65;
      const x = side * span + Math.sin(localT * Math.PI) * side * 0.16;
      const y = 0.42 + localT * (sizeFt * 0.9);
      return { x, y, nx: side, ny: 0.2 };
    }
  }
}

export const BalloonGarland3D: React.FC = () => {
  const stageHeight = useEventStore((s) => s.stageHeight);
  const stageDepth = useEventStore((s) => s.stageDepth);
  const backdropType = useEventStore((s) => s.backdropType);
  const backdropSizeFt = useEventStore((s) => s.backdropSizeFt);
  const customPanels = useEventStore((s) => s.customPanels);

  const balloonsEnabled = useEventStore((s) => s.balloonsEnabled);
  const balloonColorCount = useEventStore((s) => s.balloonColorCount);
  const balloonColors = useEventStore((s) => s.balloonColors);
  const balloonFullness = useEventStore((s) => s.balloonFullness);
  const balloonFinish = useEventStore((s) => s.balloonFinish);
  const balloonLayout = useEventStore((s) => s.balloonLayout);
  const balloonScale = useEventStore((s) => s.balloonScale);
  const balloonAttachments = useEventStore((s) => s.balloonAttachments);
  const attachmentColor = useEventStore((s) => s.attachmentColor);

  const backdropZ = -10 - stageDepth / 2 + 1.8;
  const balloonGeo = useMemo(() => createBalloonGeometry(), []);

  const { balloons, anchorSpots } = useMemo(() => {
    if (!balloonsEnabled) return { balloons: [] as PackedBalloon[], anchorSpots: [] as AttachmentAnchor[] };

    // Full 360° wrap gets ~28% extra balloons so the complete circle looks richly covered!
    const baseCount = FULLNESS_COUNT[balloonFullness];
    const count = balloonLayout === 'full-360' ? Math.round(baseCount * 1.28) : baseCount;
    const activePalette = balloonColors.slice(0, Math.max(1, Math.min(5, balloonColorCount)));
    const rand = mulberry32(88421 + count * 17 + activePalette.length * 31);

    const frontFaceZ =
      backdropType === 'ring' || backdropType === 'double-ring' || backdropType === 'hex-arch'
        ? 0.16
        : 0.24;

    const items: PackedBalloon[] = [];
    const clusterSegments = Math.max(4, activePalette.length * 2);

    for (let i = 0; i < count; i++) {
      const t = i / Math.max(1, count - 1);
      const spine = computeDynamicSpinePoint(balloonLayout, t, backdropSizeFt, backdropType, customPanels);

      const rRoll = rand();
      let baseR = 0.36;
      if (rRoll < 0.18) baseR = 0.52;
      else if (rRoll > 0.72) baseR = 0.22;
      const radius = baseR * balloonScale * (0.9 + rand() * 0.2);

      // Even fullness for 360° ring, gently tapered tails for sweeping arches
      const envelope =
        balloonLayout === 'full-360' ? 0.92 : 0.7 + Math.sin(t * Math.PI) * 0.36;
      const radialSpread = (rRoll > 0.72 ? 0.62 : 0.42) * envelope * balloonScale;
      const ang = rand() * Math.PI * 2;
      const dist = 0.1 + rand() * radialSpread;

      const x = spine.x + Math.cos(ang) * dist;
      const y = Math.max(radius * 1.04, spine.y + Math.sin(ang) * dist * 0.9);
      const zLayer = rRoll > 0.72 ? 0.38 : 0.16;
      const z = frontFaceZ + radius * 0.95 + rand() * zLayer;

      const pocketIdx = Math.floor(t * clusterSegments + (rand() - 0.5) * 0.65);
      const color =
        activePalette[((pocketIdx % activePalette.length) + activePalette.length) % activePalette.length];

      const { roughness, metalness, clearcoat } = getFinishProps(balloonFinish, i);
      const outAngle = Math.atan2(spine.ny, spine.nx) - Math.PI / 2;

      items.push({
        x,
        y,
        z,
        radius,
        rotX: (rand() - 0.5) * 0.65 + 0.15,
        rotY: (rand() - 0.5) * 0.7,
        rotZ: outAngle + (rand() - 0.5) * 0.8,
        color,
        roughness,
        metalness,
        clearcoat,
      });
    }

    // Deterministic collision-relaxation pass so balloons pack naturally without clipping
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
        if (a.z > frontFaceZ + 1.55) a.z = frontFaceZ + 1.55;
      }
    }

    // Surface anchor spots along the outer front of the balloon garland for attachments
    const anchorSpots: AttachmentAnchor[] = [];
    const spotCount = Math.max(8, Math.round(count * 0.14));
    for (let k = 0; k < spotCount; k++) {
      const t = (k + 0.5) / spotCount;
      const spine = computeDynamicSpinePoint(balloonLayout, t, backdropSizeFt, backdropType, customPanels);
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
    balloonFullness,
    balloonFinish,
    balloonLayout,
    balloonScale,
    backdropSizeFt,
    backdropType,
    customPanels,
  ]);

  if (!balloonsEnabled) return null;

  return (
    <group position={[0, stageHeight, backdropZ]}>
      {balloons.map((b, idx) => (
        <mesh
          key={idx}
          geometry={balloonGeo}
          position={[b.x, b.y, b.z]}
          rotation={[b.rotX, b.rotY, b.rotZ]}
          scale={[b.radius, b.radius, b.radius]}
          castShadow
        >
          <meshPhysicalMaterial
            color={b.color}
            roughness={b.roughness}
            metalness={b.metalness}
            clearcoat={b.clearcoat}
            clearcoatRoughness={0.18}
          />
        </mesh>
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
