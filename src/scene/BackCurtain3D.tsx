import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useEventStore } from '../store/useEventStore';

/** Generates a smooth 3D wavy pleated curtain geometry with realistic fabric folds */
function createPleatedCurtainGeometry(
  width: number,
  height: number,
  pleats: number,
  depth = 0.22
): THREE.BufferGeometry {
  const segX = Math.max(48, pleats * 5);
  const segY = 12;
  const geo = new THREE.PlaneGeometry(width, height, segX, segY);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const u = (x + width / 2) / width;
    const v = (y + height / 2) / height;

    const primaryFold = Math.sin(u * Math.PI * 2 * pleats) * depth;
    const secondaryFold = Math.cos(u * Math.PI * 2 * (pleats * 0.5) + 0.6) * (depth * 0.25);
    const hemFlare = 1 + (1 - v) * 0.22;
    pos.setZ(i, (primaryFold + secondaryFold) * hemFlare);
  }

  geo.computeVertexNormals();
  return geo;
}

/** Vertical LED hang lights draped cleanly across the front of the back curtain */
const CurtainLedHangLights: React.FC<{ width: number; height: number }> = ({ width, height }) => {
  const strands = Math.max(10, Math.round(width * 0.9));
  const bulbsPerStrand = Math.max(10, Math.round(height * 1.1));
  const span = width - 0.8;

  return (
    <group position={[0, 0, 0.28]}>
      {Array.from({ length: strands }).map((_, s) => {
        const x = -span / 2 + (s / (strands - 1)) * span;
        return (
          <group key={s} position={[x, 0, 0]}>
            {/* Fine wire strand */}
            <mesh position={[0, height / 2, 0]}>
              <cylinderGeometry args={[0.007, 0.007, height - 0.3, 4]} />
              <meshBasicMaterial color="#b8a57d" transparent opacity={0.35} />
            </mesh>
            {/* Warm glowing LED hang bulbs */}
            {Array.from({ length: bulbsPerStrand }).map((__, b) => {
              const y = 0.45 + (b / (bulbsPerStrand - 1)) * (height - 0.75);
              return (
                <mesh key={b} position={[0, y, 0.02]}>
                  <sphereGeometry args={[0.044, 8, 8]} />
                  <meshStandardMaterial
                    color="#fff8dc"
                    emissive="#ffd275"
                    emissiveIntensity={3.2}
                    toneMapped={false}
                  />
                </mesh>
              );
            })}
          </group>
        );
      })}
    </group>
  );
};

export const BackCurtain3D: React.FC = () => {
  const stageWidth = useEventStore((s) => s.stageWidth);
  const stageDepth = useEventStore((s) => s.stageDepth);
  const stageHeight = useEventStore((s) => s.stageHeight);
  const backCurtainType = useEventStore((s) => s.backCurtainType);
  const backCurtainColor = useEventStore((s) => s.backCurtainColor);
  const backCurtainHeight = useEventStore((s) => s.backCurtainHeight);
  const fairyLightsEnabled = useEventStore((s) => s.fairyLightsEnabled);

  const curtainZ = -10 - stageDepth / 2 + 0.45;
  const width = stageWidth;
  const height = backCurtainHeight;
  const pleats = Math.max(14, Math.round(width * 1.15));

  const mainCurtainGeo = useMemo(
    () => createPleatedCurtainGeometry(width, height, pleats, 0.22),
    [width, height, pleats]
  );

  if (backCurtainType === 'none') return null;

  const isSheer = backCurtainType === 'pleated-sheer';
  const isSatin = backCurtainType === 'satin-shimmer';

  return (
    <group position={[0, stageHeight, curtainZ]}>
      {/* Top Curtain Pipe / Header Rod (rotated horizontally across the top!) */}
      <mesh position={[0, height + 0.08, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.08, 0.08, width + 0.5, 12]} />
        <meshStandardMaterial color="#d4af37" metalness={0.88} roughness={0.22} />
      </mesh>
      {/* Left & Right Upright Support Poles */}
      {[-width / 2 - 0.12, width / 2 + 0.12].map((x, idx) => (
        <mesh key={idx} position={[x, height / 2, 0]}>
          <cylinderGeometry args={[0.07, 0.08, height, 10]} />
          <meshStandardMaterial color="#c9a23b" metalness={0.85} roughness={0.28} />
        </mesh>
      ))}

      {/* Main Pleated Stage Back Curtain */}
      <mesh
        geometry={mainCurtainGeo}
        position={[0, height / 2, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color={backCurtainColor}
          roughness={isSatin ? 0.24 : isSheer ? 0.72 : 0.88}
          metalness={isSatin ? 0.55 : isSheer ? 0.04 : 0.06}
          transparent={isSheer}
          opacity={isSheer ? 0.86 : 1}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Separate Toggleable LED Hang Lights draped directly on the curtain */}
      {fairyLightsEnabled && <CurtainLedHangLights width={width} height={height} />}
    </group>
  );
};
