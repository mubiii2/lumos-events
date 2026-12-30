import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useEventStore, BackdropPanel } from '../store/useEventStore';
import { Signage3D } from './Signage3D';

/** Smooth extruded Chiara arch shape */
function createArchGeometry(width: number, height: number, depth = 0.2): THREE.ExtrudeGeometry {
  const r = width / 2;
  const straightH = Math.max(0.5, height - r);
  const shape = new THREE.Shape();
  shape.moveTo(-r, 0);
  shape.lineTo(-r, straightH);
  shape.absarc(0, straightH, r, Math.PI, 0, true);
  shape.lineTo(r, 0);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.03,
    bevelSegments: 3,
    curveSegments: 36,
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

/** Sculpted W-Arch / Double-Wave Top Panel */
function createWaveArchGeometry(width: number, height: number, depth = 0.2): THREE.ExtrudeGeometry {
  const hw = width / 2;
  const waveBase = Math.max(1.2, height - width * 0.24);
  const shape = new THREE.Shape();
  shape.moveTo(-hw, 0);
  shape.lineTo(-hw, waveBase);
  // Twin graceful W-scallop curves across the top
  shape.bezierCurveTo(-hw, height + 0.12, -hw * 0.22, height + 0.12, 0, waveBase + width * 0.08);
  shape.bezierCurveTo(hw * 0.22, height + 0.12, hw, height + 0.12, hw, waveBase);
  shape.lineTo(hw, 0);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.03,
    bevelSegments: 3,
    curveSegments: 32,
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

/** Modern Half-Arch Sail Panel (quarter-circle sweeping crest) */
function createHalfArchGeometry(
  width: number,
  height: number,
  flip = false,
  depth = 0.2
): THREE.ExtrudeGeometry {
  const hw = width / 2;
  const r = Math.min(width, height * 0.55);
  const shape = new THREE.Shape();
  if (!flip) {
    shape.moveTo(-hw, 0);
    shape.lineTo(-hw, height - r);
    shape.quadraticCurveTo(-hw, height, hw, height);
    shape.lineTo(hw, 0);
  } else {
    shape.moveTo(-hw, 0);
    shape.lineTo(-hw, height);
    shape.quadraticCurveTo(hw, height, hw, height - r);
    shape.lineTo(hw, 0);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.03,
    bevelSegments: 3,
    curveSegments: 28,
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

const ShimmerWallTiles: React.FC<{ width: number; height: number; color: string }> = ({
  width,
  height,
  color,
}) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const cols = Math.max(8, Math.round(width * 2.2));
  const rows = Math.max(8, Math.round(height * 2.2));
  const count = cols * rows;
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame(({ clock }) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const t = clock.getElapsedTime();
    const dx = width / cols;
    const dy = height / rows;
    let idx = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = -width / 2 + dx * (c + 0.5);
        const y = dy * (r + 0.5);
        const wave = Math.sin(t * 2.2 + c * 0.65 + r * 0.45) * 0.16;
        dummy.position.set(x, y, 0.08);
        dummy.rotation.set(wave, wave * 0.75, 0);
        dummy.scale.set(dx * 0.84, dy * 0.84, 1);
        dummy.updateMatrix();
        mesh.setMatrixAt(idx++, dummy.matrix);
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} castShadow>
      <boxGeometry args={[1, 1, 0.04]} />
      <meshStandardMaterial
        color={color}
        metalness={0.94}
        roughness={0.14}
        emissive={color}
        emissiveIntensity={0.12}
      />
    </instancedMesh>
  );
};

/** Realistic sculpted 3D chiffon/fabric drape on circular ring: 'flowing' (free hang) or 'clipped' (swept & tied to side rail) */
const RingFabricDrape: React.FC<{
  radius: number;
  color: string;
  style: 'flowing' | 'clipped';
}> = ({ radius, color, style }) => {
  const { clothGeo, tiePos } = useMemo(() => {
    const segX = 48;
    const segY = 36;
    const geo = new THREE.PlaneGeometry(1, 1, segX, segY);
    const pos = geo.attributes.position;

    const cy = radius + 0.12;
    const isClipped = style === 'clipped';

    // Top edge wraps smoothly along the upper-left curve of the gold ring
    const arcStart = isClipped ? Math.PI * 0.54 : Math.PI * 0.55;
    const arcEnd = isClipped ? Math.PI * 0.88 : Math.PI * 0.9;

    // Clipped side-tie sits neatly on the outer-left ring rail (~8 o'clock)
    const clipAngle = Math.PI * 1.12;
    const clipX = Math.cos(clipAngle) * radius;
    const clipY = cy + Math.sin(clipAngle) * radius;

    for (let i = 0; i < pos.count; i++) {
      // u in [0, 1] across width; v in [0, 1] from stage floor (0) to ring top (1)
      const u = pos.getX(i) + 0.5;
      const v = pos.getY(i) + 0.5;

      const topAngle = arcStart + u * (arcEnd - arcStart);
      const topX = Math.cos(topAngle) * (radius - 0.02);
      const topY = cy + Math.sin(topAngle) * (radius - 0.02);

      let x: number;
      let y: number;
      let pleatDepth: number;
      let zOffset: number;

      if (!isClipped) {
        // FREE FLOWING: Hangs naturally straight down cleanly IN FRONT of the gold ring (ring front = +0.12)
        const bottomFlare = (u - 0.5) * 0.35;
        const botX = topX + bottomFlare;
        x = botX + (topX - botX) * v;
        y = 0.02 + (topY - 0.02) * v;
        pleatDepth = 0.08 + (1 - v) * 0.04;
        const floorPool = Math.pow(1 - v, 3.0) * 0.34;
        // Keep even the deepest pleat trough strictly in front of the +0.12 ring tube!
        zOffset = 0.16 + pleatDepth + floorPool;
      } else {
        // CLIPPED TO SIDE: Sweeps cleanly OVER the front of the ring -> pinched at outer-left rail -> cascades to floor
        const clipV = Math.max(0.22, Math.min(0.42, clipY / Math.max(1, topY)));
        const botX = clipX - 0.22 + (u - 0.5) * (radius * 0.62);

        if (v >= clipV) {
          const t = (v - clipV) / (1 - clipV);
          const ease = Math.pow(t, 0.85);
          const pinchedX = clipX + (u - 0.5) * 0.16;
          const swagSag = Math.sin(t * Math.PI) * (1 - u) * 0.32;
          x = pinchedX + (topX - pinchedX) * ease;
          y = clipY + (topY - clipY) * t - swagSag;
          pleatDepth = 0.04 + ease * 0.065;
          zOffset = 0.16 + pleatDepth + Math.sin(t * Math.PI) * 0.05;
        } else {
          const t = v / clipV;
          const pinchedX = clipX + (u - 0.5) * 0.16;
          x = botX + (pinchedX - botX) * Math.pow(t, 0.85);
          y = 0.02 + (clipY - 0.02) * t;
          pleatDepth = 0.04 + (1 - t) * 0.075;
          const floorPool = Math.pow(1 - t, 2.8) * 0.36;
          zOffset = 0.16 + pleatDepth + floorPool;
        }
      }

      // Silky, smooth broad chiffon pleats — always strictly on top of the ring frame
      const pleat = Math.sin(u * Math.PI * 2 * 4.5) * pleatDepth;
      const microFold = Math.cos(u * Math.PI * 2 * 2.25 + v * 1.4) * (pleatDepth * 0.2);
      // Gently hug the top edge over the ring crest without piercing through
      const topHug = Math.pow(v, 5) * -0.06;
      const z = Math.max(0.145, zOffset + pleat + microFold + topHug);

      pos.setXYZ(i, x, Math.max(0.02, y), z);
    }

    geo.computeVertexNormals();
    return {
      clothGeo: geo,
      tiePos: [clipX, clipY, 0.19] as [number, number, number],
    };
  }, [radius, style]);

  return (
    <group>
      <mesh geometry={clothGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={color}
          roughness={0.78}
          metalness={0.03}
          sheen={0.6}
          sheenRoughness={0.55}
          sheenColor="#ffffff"
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Subtle, slim matching-fabric tie band ONLY when clipped to side */}
      {style === 'clipped' && (
        <mesh position={tiePos} rotation={[0, 0, -0.45]}>
          <torusGeometry args={[0.13, 0.026, 10, 24]} />
          <meshStandardMaterial color={color} roughness={0.68} metalness={0.08} />
        </mesh>
      )}
    </group>
  );
};

/** Renders an individual user-added Modular Backdrop Panel */
const ModularPanelMesh: React.FC<{
  panel: BackdropPanel;
  isSelected: boolean;
  onSelect: () => void;
}> = ({ panel, isSelected, onSelect }) => {
  const geo = useMemo(() => {
    if (panel.kind === 'chiara-arch') return createArchGeometry(panel.width, panel.height, 0.2);
    if (panel.kind === 'wave-arch') return createWaveArchGeometry(panel.width, panel.height, 0.2);
    if (panel.kind === 'half-arch') return createHalfArchGeometry(panel.width, panel.height, panel.x > 0, 0.2);
    return null;
  }, [panel.kind, panel.width, panel.height, panel.x]);

  const roughness = panel.finish === 'metallic' ? 0.22 : panel.finish === 'fluted' ? 0.48 : 0.56;
  const metalness = panel.finish === 'metallic' ? 0.88 : 0.06;

  return (
    <group
      position={[panel.x, 0, panel.z]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      {/* Subtle golden selection indicator along floor */}
      {isSelected && (
        <mesh position={[0, 0.04, 0.24]}>
          <boxGeometry args={[panel.width + 0.25, 0.06, 0.08]} />
          <meshBasicMaterial color="#f5d27a" />
        </mesh>
      )}

      {(panel.kind === 'chiara-arch' || panel.kind === 'wave-arch' || panel.kind === 'half-arch') && geo && (
        <mesh geometry={geo} castShadow receiveShadow>
          <meshStandardMaterial color={panel.color} roughness={roughness} metalness={metalness} />
        </mesh>
      )}

      {panel.kind === 'square-panel' && (
        <group>
          <mesh position={[0, panel.height / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[panel.width, panel.height, 0.2]} />
            <meshStandardMaterial color={panel.color} roughness={roughness} metalness={metalness} />
          </mesh>
          {panel.finish === 'fluted' &&
            Array.from({ length: Math.max(8, Math.round(panel.width * 3.5)) }).map((_, i, arr) => {
              const rx = -panel.width / 2 + 0.14 + (i / (arr.length - 1)) * (panel.width - 0.28);
              return (
                <mesh key={i} position={[rx, panel.height / 2, 0.11]}>
                  <cylinderGeometry args={[0.06, 0.06, panel.height - 0.1, 8]} />
                  <meshStandardMaterial color={panel.color} roughness={0.44} metalness={0.08} />
                </mesh>
              );
            })}
        </group>
      )}

      {panel.kind === 'square-frame' && (
        <group>
          <mesh position={[0, panel.height, 0]} castShadow>
            <boxGeometry args={[panel.width + 0.16, 0.16, 0.16]} />
            <meshStandardMaterial color={panel.color} metalness={0.9} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.08, 0]} castShadow>
            <boxGeometry args={[panel.width + 0.16, 0.16, 0.7]} />
            <meshStandardMaterial color={panel.color} metalness={0.9} roughness={0.2} />
          </mesh>
          {[-panel.width / 2, panel.width / 2].map((px, i) => (
            <mesh key={i} position={[px, panel.height / 2, 0]} castShadow>
              <boxGeometry args={[0.16, panel.height, 0.16]} />
              <meshStandardMaterial color={panel.color} metalness={0.9} roughness={0.2} />
            </mesh>
          ))}
        </group>
      )}

      {panel.kind === 'ring' && (
        <group>
          <mesh position={[0, panel.height / 2 + 0.12, 0]} castShadow>
            <torusGeometry args={[panel.height / 2, 0.11, 18, 64]} />
            <meshStandardMaterial color={panel.color} metalness={0.9} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.07, 0]}>
            <boxGeometry args={[panel.height * 0.55, 0.14, 1.0]} />
            <meshStandardMaterial color={panel.color} metalness={0.85} roughness={0.25} />
          </mesh>
        </group>
      )}

      {panel.kind === 'shimmer-panel' && (
        <group>
          <mesh position={[0, panel.height / 2, -0.06]} castShadow>
            <boxGeometry args={[panel.width, panel.height, 0.1]} />
            <meshStandardMaterial color="#121218" roughness={0.6} />
          </mesh>
          <ShimmerWallTiles width={panel.width * 0.96} height={panel.height * 0.96} color={panel.color} />
        </group>
      )}
    </group>
  );
};

export const Backdrop3D: React.FC = () => {
  const stageHeight = useEventStore((s) => s.stageHeight);
  const stageDepth = useEventStore((s) => s.stageDepth);
  const backdropType = useEventStore((s) => s.backdropType);
  const backdropSizeFt = useEventStore((s) => s.backdropSizeFt);
  const backdropFrameColor = useEventStore((s) => s.backdropFrameColor);
  const backdropPanelColor = useEventStore((s) => s.backdropPanelColor);
  const backdropAccentColor = useEventStore((s) => s.backdropAccentColor);
  const backdropInnerFill = useEventStore((s) => s.backdropInnerFill);
  const ringDrapeEnabled = useEventStore((s) => s.ringDrapeEnabled);
  const ringDrapeStyle = useEventStore((s) => s.ringDrapeStyle);
  const ringDrapeColor = useEventStore((s) => s.ringDrapeColor);
  const customPanels = useEventStore((s) => s.customPanels);
  const selectedPanelId = useEventStore((s) => s.selectedPanelId);
  const selectPanel = useEventStore((s) => s.selectPanel);

  const backdropZ = -10 - stageDepth / 2 + 1.8;
  const radius = backdropSizeFt / 2;

  const comboGeos = useMemo(() => {
    const h = backdropSizeFt;
    return {
      centerArch: createArchGeometry(h * 0.54, h, 0.2),
      leftArch: createArchGeometry(h * 0.44, h * 0.85, 0.18),
      rightArch: createArchGeometry(h * 0.44, h * 0.8, 0.18),
      waveCenter: createWaveArchGeometry(h * 0.56, h * 0.96, 0.18),
      waveSide: createWaveArchGeometry(h * 0.46, h * 0.86, 0.18),
      sailLeft: createHalfArchGeometry(h * 0.46, h * 0.86, false, 0.18),
      sailRight: createHalfArchGeometry(h * 0.44, h * 0.78, true, 0.18),
    };
  }, [backdropSizeFt]);

  const hexPoints = useMemo(() => {
    const r = radius;
    const pts: [number, number][] = [];
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i + Math.PI / 6;
      pts.push([Math.cos(a) * r, Math.sin(a) * r + r]);
    }
    return pts;
  }, [radius]);

  return (
    <group position={[0, stageHeight, backdropZ]}>
      {backdropType === 'none' ? null : (
        <>
          {/* ==================== 1. CIRCULAR RING ==================== */}
      {backdropType === 'ring' && (
        <group>
          <mesh position={[0, radius + 0.12, 0]} castShadow>
            <torusGeometry args={[radius, 0.12, 20, 72]} />
            <meshStandardMaterial color={backdropFrameColor} metalness={0.9} roughness={0.2} />
          </mesh>
          {[-radius * 0.55, radius * 0.55].map((x, idx) => (
            <mesh key={idx} position={[x, 0.08, 0]} castShadow>
              <boxGeometry args={[0.9, 0.14, 1.3]} />
              <meshStandardMaterial color={backdropFrameColor} metalness={0.85} roughness={0.25} />
            </mesh>
          ))}
          {ringDrapeEnabled && (
            <RingFabricDrape radius={radius} color={ringDrapeColor} style={ringDrapeStyle} />
          )}
          {backdropInnerFill && (
            <mesh position={[0, radius + 0.12, -0.06]} receiveShadow>
              <circleGeometry args={[radius - 0.08, 64]} />
              <meshStandardMaterial
                color={backdropPanelColor}
                roughness={0.48}
                metalness={0.12}
                side={THREE.DoubleSide}
              />
            </mesh>
          )}
        </group>
      )}

      {/* ==================== 2. DOUBLE RING ==================== */}
      {backdropType === 'double-ring' && (
        <group>
          <mesh position={[0, radius + 0.15, 0]} castShadow>
            <torusGeometry args={[radius, 0.11, 20, 72]} />
            <meshStandardMaterial color={backdropFrameColor} metalness={0.92} roughness={0.18} />
          </mesh>
          <mesh position={[0, radius + 0.15, 0.04]} castShadow>
            <torusGeometry args={[radius * 0.84, 0.075, 18, 64]} />
            <meshStandardMaterial color={backdropFrameColor} metalness={0.92} roughness={0.18} />
          </mesh>
          <mesh position={[0, 0.08, 0]}>
            <boxGeometry args={[radius * 1.45, 0.14, 1.2]} />
            <meshStandardMaterial color={backdropFrameColor} metalness={0.85} roughness={0.25} />
          </mesh>
          {ringDrapeEnabled && (
            <RingFabricDrape radius={radius} color={ringDrapeColor} style={ringDrapeStyle} />
          )}
          {backdropInnerFill && (
            <mesh position={[0, radius + 0.15, -0.06]}>
              <circleGeometry args={[radius * 0.82, 64]} />
              <meshStandardMaterial color={backdropPanelColor} roughness={0.5} side={THREE.DoubleSide} />
            </mesh>
          )}
        </group>
      )}

      {/* ==================== 3. TRIPLE CHIARA ARCHES ==================== */}
      {backdropType === 'chiara-triple' && (
        <group>
          <mesh geometry={comboGeos.centerArch} position={[0, 0, 0]} castShadow receiveShadow>
            <meshStandardMaterial color={backdropPanelColor} roughness={0.55} metalness={0.05} />
          </mesh>
          <mesh
            geometry={comboGeos.leftArch}
            position={[-backdropSizeFt * 0.36, 0, -0.18]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial color={backdropFrameColor} roughness={0.52} metalness={0.08} />
          </mesh>
          <mesh
            geometry={comboGeos.rightArch}
            position={[backdropSizeFt * 0.36, 0, -0.18]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial color={backdropAccentColor} roughness={0.55} metalness={0.06} />
          </mesh>
        </group>
      )}

      {/* ==================== 3B. ARCH + SQUARE IN MIDDLE + ARCH ==================== */}
      {backdropType === 'arch-square-arch' && (
        <group>
          {/* Tall center square panel with subtle gold frame border */}
          <mesh position={[0, backdropSizeFt * 0.48, 0]} castShadow receiveShadow>
            <boxGeometry args={[backdropSizeFt * 0.56, backdropSizeFt * 0.96, 0.2]} />
            <meshStandardMaterial color={backdropPanelColor} roughness={0.52} metalness={0.06} />
          </mesh>
          {/* Left flanking Chiara Arch */}
          <mesh
            geometry={comboGeos.leftArch}
            position={[-backdropSizeFt * 0.42, 0, -0.16]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial color={backdropFrameColor} roughness={0.5} metalness={0.08} />
          </mesh>
          {/* Right flanking Chiara Arch */}
          <mesh
            geometry={comboGeos.rightArch}
            position={[backdropSizeFt * 0.42, 0, -0.16]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial color={backdropAccentColor} roughness={0.5} metalness={0.08} />
          </mesh>
        </group>
      )}

      {/* ==================== 3C. W-ARCH / WAVE + CENTER SQUARE ==================== */}
      {backdropType === 'wave-square' && (
        <group>
          {/* Crisp Center Square Panel */}
          <mesh position={[0, backdropSizeFt * 0.48, 0.02]} castShadow receiveShadow>
            <boxGeometry args={[backdropSizeFt * 0.54, backdropSizeFt * 0.96, 0.2]} />
            <meshStandardMaterial color={backdropPanelColor} roughness={0.52} metalness={0.06} />
          </mesh>
          {/* Left W-Wave Arch Panel */}
          <mesh
            geometry={comboGeos.waveSide}
            position={[-backdropSizeFt * 0.44, 0, -0.16]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial color={backdropFrameColor} roughness={0.5} metalness={0.08} />
          </mesh>
          {/* Right W-Wave Arch Panel */}
          <mesh
            geometry={comboGeos.waveSide}
            position={[backdropSizeFt * 0.44, 0, -0.16]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial color={backdropAccentColor} roughness={0.5} metalness={0.08} />
          </mesh>
        </group>
      )}

      {/* ==================== 3D. RING IN FRONT OF SHIMMER WALL ==================== */}
      {backdropType === 'ring-shimmer' && (
        <group>
          {/* Shimmer Sequin Wall behind */}
          <group position={[0, 0, -0.26]}>
            <mesh position={[0, backdropSizeFt / 2, -0.08]} castShadow receiveShadow>
              <boxGeometry args={[backdropSizeFt * 1.25, backdropSizeFt, 0.12]} />
              <meshStandardMaterial color="#121218" roughness={0.6} />
            </mesh>
            <ShimmerWallTiles
              width={backdropSizeFt * 1.22}
              height={backdropSizeFt * 0.96}
              color={backdropPanelColor}
            />
          </group>
          {/* Metallic Gold Ring layered cleanly in front */}
          <mesh position={[0, radius + 0.14, 0.06]} castShadow>
            <torusGeometry args={[radius * 0.92, 0.11, 20, 72]} />
            <meshStandardMaterial color={backdropFrameColor} metalness={0.92} roughness={0.18} />
          </mesh>
        </group>
      )}

      {/* ==================== 3E. HALF-ARCH SAIL + TALL ARCH COMBO ==================== */}
      {backdropType === 'sail-arch-combo' && (
        <group>
          <mesh geometry={comboGeos.centerArch} position={[0, 0, 0]} castShadow receiveShadow>
            <meshStandardMaterial color={backdropPanelColor} roughness={0.52} metalness={0.06} />
          </mesh>
          <mesh
            geometry={comboGeos.sailLeft}
            position={[-backdropSizeFt * 0.4, 0, -0.16]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial color={backdropFrameColor} roughness={0.5} metalness={0.08} />
          </mesh>
          <mesh
            geometry={comboGeos.sailRight}
            position={[backdropSizeFt * 0.4, 0, -0.16]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial color={backdropAccentColor} roughness={0.5} metalness={0.08} />
          </mesh>
        </group>
      )}

      {/* ==================== 4. SQUARE FRAME ==================== */}
      {backdropType === 'square-frame' && (
        <group>
          {(() => {
            const w = backdropSizeFt * 1.15;
            const h = backdropSizeFt;
            const t = 0.16;
            return (
              <>
                <mesh position={[0, h, 0]} castShadow>
                  <boxGeometry args={[w + t, t, t]} />
                  <meshStandardMaterial color={backdropFrameColor} metalness={0.9} roughness={0.2} />
                </mesh>
                <mesh position={[0, t / 2, 0]} castShadow>
                  <boxGeometry args={[w + t, t, 0.8]} />
                  <meshStandardMaterial color={backdropFrameColor} metalness={0.9} roughness={0.2} />
                </mesh>
                {[-w / 2, w / 2].map((x, i) => (
                  <mesh key={i} position={[x, h / 2, 0]} castShadow>
                    <boxGeometry args={[t, h, t]} />
                    <meshStandardMaterial color={backdropFrameColor} metalness={0.9} roughness={0.2} />
                  </mesh>
                ))}
                {backdropInnerFill && (
                  <mesh position={[0, h / 2, -0.06]} receiveShadow>
                    <boxGeometry args={[w - 0.12, h - 0.12, 0.08]} />
                    <meshStandardMaterial color={backdropPanelColor} roughness={0.55} metalness={0.08} />
                  </mesh>
                )}
              </>
            );
          })()}
        </group>
      )}

      {/* ==================== 5. HEXAGONAL ARCH ==================== */}
      {backdropType === 'hex-arch' && (
        <group>
          {hexPoints.map((pt, i) => {
            const next = hexPoints[(i + 1) % 6];
            const dx = next[0] - pt[0];
            const dy = next[1] - pt[1];
            const len = Math.hypot(dx, dy);
            const mx = (pt[0] + next[0]) / 2;
            const my = (pt[1] + next[1]) / 2;
            const angle = Math.atan2(dy, dx);
            return (
              <mesh key={i} position={[mx, my, 0]} rotation={[0, 0, angle]} castShadow>
                <boxGeometry args={[len + 0.14, 0.15, 0.15]} />
                <meshStandardMaterial color={backdropFrameColor} metalness={0.92} roughness={0.18} />
              </mesh>
            );
          })}
          <mesh position={[0, 0.07, 0]}>
            <boxGeometry args={[radius * 1.2, 0.14, 1.2]} />
            <meshStandardMaterial color={backdropFrameColor} metalness={0.85} roughness={0.25} />
          </mesh>
        </group>
      )}

      {/* ==================== 6. SHIMMER SEQUIN WALL ==================== */}
      {backdropType === 'shimmer-wall' && (
        <group>
          <mesh position={[0, backdropSizeFt / 2, -0.08]} castShadow receiveShadow>
            <boxGeometry args={[backdropSizeFt * 1.25, backdropSizeFt, 0.12]} />
            <meshStandardMaterial color="#121218" roughness={0.6} metalness={0.3} />
          </mesh>
          <ShimmerWallTiles
            width={backdropSizeFt * 1.22}
            height={backdropSizeFt * 0.96}
            color={backdropPanelColor}
          />
          <mesh position={[0, backdropSizeFt + 0.06, 0]}>
            <boxGeometry args={[backdropSizeFt * 1.28, 0.14, 0.2]} />
            <meshStandardMaterial color={backdropFrameColor} metalness={0.9} roughness={0.2} />
          </mesh>
        </group>
      )}

      {/* ==================== 7. PLEATED DRAPE CURTAIN WALL ==================== */}
      {backdropType === 'drape-wall' && (
        <group>
          {(() => {
            const w = backdropSizeFt * 1.45;
            const h = backdropSizeFt + 0.5;
            const folds = 16;
            const foldW = w / folds;
            return (
              <>
                <mesh position={[0, h, 0]} castShadow>
                  <boxGeometry args={[w + 0.4, 0.16, 0.2]} />
                  <meshStandardMaterial color={backdropFrameColor} metalness={0.9} roughness={0.2} />
                </mesh>
                {Array.from({ length: folds }).map((_, idx) => {
                  const x = -w / 2 + foldW * (idx + 0.5);
                  return (
                    <mesh
                      key={idx}
                      position={[x, h / 2, idx % 2 === 0 ? 0.05 : -0.05]}
                      castShadow
                      receiveShadow
                    >
                      <cylinderGeometry args={[foldW * 0.56, foldW * 0.6, h, 12]} />
                      <meshStandardMaterial color={backdropPanelColor} roughness={0.82} metalness={0.05} />
                    </mesh>
                  );
                })}
              </>
            );
          })()}
        </group>
      )}

          {/* ==================== CENTER SIGNAGE (CONTOUR NEON / DIE-CUT VINYL) ==================== */}
          <Signage3D backdropSizeFt={backdropSizeFt} />
        </>
      )}

      {/* ==================== USER-ADDED MODULAR BACKDROP PANELS ==================== */}
      {customPanels.map((panel) => (
        <ModularPanelMesh
          key={panel.id}
          panel={panel}
          isSelected={selectedPanelId === panel.id}
          onSelect={() => selectPanel(panel.id)}
        />
      ))}

      {/* Render Center Signage even if main backdrop is 'none' when custom panels exist */}
      {backdropType === 'none' && customPanels.length > 0 && (
        <Signage3D backdropSizeFt={backdropSizeFt} />
      )}
    </group>
  );
};
