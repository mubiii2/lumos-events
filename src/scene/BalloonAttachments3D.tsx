import React, { useMemo } from 'react';
import * as THREE from 'three';
import { BalloonAttachmentType } from '../store/useEventStore';

export interface AttachmentAnchor {
  pos: [number, number, number];
  rot: [number, number, number];
  scale: number;
}

/** 1. Real sculpted Butterfly Wing (forewing + scalloped hindwing) */
function createButterflyWingGeo(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, 0.04);
  // Sweeping upper forewing
  s.bezierCurveTo(0.18, 0.34, 0.56, 0.44, 0.62, 0.22);
  s.bezierCurveTo(0.66, 0.08, 0.42, -0.02, 0.22, -0.03);
  // Scalloped lower hindwing
  s.bezierCurveTo(0.44, -0.08, 0.48, -0.34, 0.26, -0.4);
  s.bezierCurveTo(0.12, -0.44, 0.04, -0.24, 0, -0.08);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.014,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.005,
    bevelSegments: 2,
    curveSegments: 20,
  });
  geo.center();
  // Shift so hinge edge sits at x = 0
  geo.translate(0.31, 0, 0);
  return geo;
}

/** 2. Sculpted Monstera Leaf with natural side splits (fenestrations) */
function createMonsteraLeafGeo(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  // Right half with 3 organic lobes/notches
  s.bezierCurveTo(0.28, 0.02, 0.42, 0.14, 0.46, 0.26);
  s.lineTo(0.2, 0.28);
  s.lineTo(0.48, 0.38);
  s.bezierCurveTo(0.5, 0.52, 0.46, 0.62, 0.4, 0.7);
  s.lineTo(0.18, 0.64);
  s.lineTo(0.36, 0.78);
  s.bezierCurveTo(0.26, 0.96, 0.1, 1.1, 0, 1.16);
  // Left half mirror
  s.bezierCurveTo(-0.1, 1.1, -0.26, 0.96, -0.36, 0.78);
  s.lineTo(-0.18, 0.64);
  s.lineTo(-0.4, 0.7);
  s.bezierCurveTo(-0.46, 0.62, -0.5, 0.52, -0.48, 0.38);
  s.lineTo(-0.2, 0.28);
  s.lineTo(-0.46, 0.26);
  s.bezierCurveTo(-0.42, 0.14, -0.28, 0.02, 0, 0);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.018,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.005,
    bevelSegments: 2,
    curveSegments: 14,
  });
  // Gentle forward organic leaf arch
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const x = pos.getX(i);
    pos.setZ(i, pos.getZ(i) + Math.sin(y * 1.4) * 0.08 - Math.abs(x) * 0.05);
  }
  geo.computeVertexNormals();
  return geo;
}

/** 3. Pointed Ivy / Eucalyptus Leaf Blade for Hanging Climbers */
function createIvyLeafGeo(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(0.14, 0.04, 0.2, 0.18, 0.12, 0.32);
  s.bezierCurveTo(0.06, 0.4, 0.02, 0.44, 0, 0.48);
  s.bezierCurveTo(-0.02, 0.44, -0.06, 0.4, -0.12, 0.32);
  s.bezierCurveTo(-0.2, 0.18, -0.14, 0.04, 0, 0);
  s.closePath();

  return new THREE.ExtrudeGeometry(s, {
    depth: 0.01,
    bevelEnabled: false,
    curveSegments: 10,
  });
}

/** 4. Cupped Rose Petal for Multi-Layer 3D Roses */
function createRosePetalGeo(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(0.16, 0.04, 0.24, 0.22, 0.16, 0.34);
  s.bezierCurveTo(0.08, 0.4, -0.08, 0.4, -0.16, 0.34);
  s.bezierCurveTo(-0.24, 0.22, -0.16, 0.04, 0, 0);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.012,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 2,
    curveSegments: 12,
  });
  // Slight cup curvature
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    pos.setZ(i, pos.getZ(i) - (x * x * 1.4) + Math.sin(y * 3.5) * 0.03);
  }
  geo.computeVertexNormals();
  return geo;
}

/** 5. Crisp 5-Point Beveled Metallic Foil Star */
function createStar5Geo(outerR = 0.42, innerR = 0.18): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i * Math.PI) / 5 + Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.05,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.028,
    bevelSegments: 3,
  });
  geo.center();
  return geo;
}

/** 6. Sculpted Satin Bow Loop & Dovetail Ribbon Tail */
function createBowLoopGeo(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, 0.04);
  s.bezierCurveTo(0.18, 0.24, 0.48, 0.26, 0.5, 0.06);
  s.bezierCurveTo(0.52, -0.14, 0.24, -0.18, 0, -0.05);
  s.closePath();

  const hole = new THREE.Path();
  hole.moveTo(0.12, 0.02);
  hole.bezierCurveTo(0.22, 0.12, 0.36, 0.11, 0.37, 0.03);
  hole.bezierCurveTo(0.38, -0.05, 0.24, -0.06, 0.12, -0.01);
  hole.closePath();
  s.holes.push(hole);

  return new THREE.ExtrudeGeometry(s, {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.01,
    bevelSegments: 3,
    curveSegments: 16,
  });
}

function createRibbonTailGeo(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.065, 0);
  s.bezierCurveTo(-0.08, -0.35, -0.12, -0.65, -0.14, -0.95);
  // Crisp dovetail V-cut at the ribbon end
  s.lineTo(-0.05, -0.83);
  s.lineTo(0.04, -0.95);
  s.bezierCurveTo(0.02, -0.65, 0.04, -0.35, 0.065, 0);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.018,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 2,
    curveSegments: 12,
  });
  // Gentle natural S-wave drape in Z
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    pos.setZ(i, pos.getZ(i) + Math.sin(y * 5.2) * 0.045);
  }
  geo.computeVertexNormals();
  return geo;
}

/** Organic curved hanging vine stem */
function createVineStemGeo(length: number): THREE.TubeGeometry {
  const pts = [
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.09, -length * 0.28, 0.05),
    new THREE.Vector3(-0.08, -length * 0.58, 0.08),
    new THREE.Vector3(0.07, -length * 0.82, 0.04),
    new THREE.Vector3(-0.03, -length, 0.01),
  ];
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 18, 0.016, 6, false);
}

interface BalloonAttachments3DProps {
  attachments: BalloonAttachmentType[];
  anchorSpots: AttachmentAnchor[];
  attachmentColor: string;
}

export const BalloonAttachments3D: React.FC<BalloonAttachments3DProps> = ({
  attachments,
  anchorSpots,
  attachmentColor,
}) => {
  const geos = useMemo(
    () => ({
      butterflyWing: createButterflyWingGeo(),
      monstera: createMonsteraLeafGeo(),
      ivyLeaf: createIvyLeafGeo(),
      rosePetal: createRosePetalGeo(),
      star5: createStar5Geo(0.42, 0.18),
      starSmall: createStar5Geo(0.22, 0.09),
      bowLoop: createBowLoopGeo(),
      ribbonTail: createRibbonTailGeo(),
      vineShort: createVineStemGeo(1.75),
      vineLong: createVineStemGeo(2.35),
    }),
    []
  );

  if (attachments.length === 0) return null;

  const hasButterflies = attachments.includes('butterflies');
  const hasLeaves = attachments.includes('tropical-leaves');
  const hasClimbers = attachments.includes('climbers');
  const hasFlorals = attachments.includes('floral-tucks');
  const hasStars = attachments.includes('stars-sparkles');
  const hasBows = attachments.includes('satin-bows');

  return (
    <group>
      {/* 1. REALISTIC SCULPTED 3D BUTTERFLIES */}
      {hasButterflies &&
        anchorSpots.map((sp, i) => (
          <group
            key={`bf-${i}`}
            position={[sp.pos[0], sp.pos[1], sp.pos[2] + 0.12]}
            rotation={[0.25, (i % 2 === 0 ? 1 : -1) * 0.32, ((i % 5) - 2) * 0.28]}
            scale={0.72 * sp.scale}
          >
            {/* Tapered metallic body */}
            <mesh>
              <capsuleGeometry args={[0.028, 0.3, 6, 10]} />
              <meshStandardMaterial color="#d4af37" metalness={0.88} roughness={0.22} />
            </mesh>
            {/* Delicate curved antennae */}
            {[-1, 1].map((side) => (
              <mesh
                key={side}
                position={[side * 0.055, 0.24, 0.03]}
                rotation={[0.25, 0, side * -0.45]}
              >
                <cylinderGeometry args={[0.006, 0.008, 0.18, 6]} />
                <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.2} />
              </mesh>
            ))}
            {/* Right Sculpted Wing angled forward */}
            <group rotation={[0, -0.48, 0]}>
              <mesh geometry={geos.butterflyWing} castShadow>
                <meshPhysicalMaterial
                  color={attachmentColor}
                  metalness={0.55}
                  roughness={0.22}
                  clearcoat={0.85}
                  clearcoatRoughness={0.14}
                />
              </mesh>
            </group>
            {/* Left Mirrored Sculpted Wing angled forward */}
            <group rotation={[0, 0.48, 0]} scale={[-1, 1, 1]}>
              <mesh geometry={geos.butterflyWing} castShadow>
                <meshPhysicalMaterial
                  color={attachmentColor}
                  metalness={0.55}
                  roughness={0.22}
                  clearcoat={0.85}
                  clearcoatRoughness={0.14}
                />
              </mesh>
            </group>
          </group>
        ))}

      {/* 2. REALISTIC MONSTERA & TROPICAL PALM LEAVES */}
      {hasLeaves &&
        anchorSpots.map((sp, i) => (
          <group key={`leaf-${i}`} position={sp.pos} rotation={sp.rot} scale={0.92 * sp.scale}>
            {/* Curved stem */}
            <mesh position={[0, 0.22, -0.02]}>
              <cylinderGeometry args={[0.018, 0.026, 0.48, 8]} />
              <meshStandardMaterial color="#1c4a25" roughness={0.72} />
            </mesh>
            {/* Main lobed Monstera leaf */}
            <mesh geometry={geos.monstera} position={[0, 0.35, 0]} castShadow>
              <meshPhysicalMaterial
                color={i % 3 === 0 ? '#1f5c2d' : '#296e35'}
                roughness={0.42}
                metalness={0.04}
                clearcoat={0.35}
                clearcoatRoughness={0.3}
              />
            </mesh>
            {/* Companion smaller angled tropical leaf */}
            <mesh
              geometry={geos.monstera}
              position={[i % 2 === 0 ? 0.28 : -0.28, 0.28, -0.06]}
              rotation={[0.15, 0, i % 2 === 0 ? -0.55 : 0.55]}
              scale={0.62}
            >
              <meshPhysicalMaterial
                color="#367d3d"
                roughness={0.45}
                clearcoat={0.25}
              />
            </mesh>
          </group>
        ))}

      {/* 3. REALISTIC HANGING IVY / EUCALYPTUS CLIMBERS */}
      {hasClimbers &&
        anchorSpots
          .filter((_, i) => i % 2 === 0)
          .map((sp, i) => {
            const isLong = i % 2 === 0;
            const len = isLong ? 2.35 : 1.75;
            const leafCount = isLong ? 11 : 8;
            return (
              <group key={`vine-${i}`} position={[sp.pos[0], sp.pos[1], sp.pos[2] + 0.04]}>
                <mesh geometry={isLong ? geos.vineLong : geos.vineShort}>
                  <meshStandardMaterial color="#1e4d27" roughness={0.78} />
                </mesh>
                {Array.from({ length: leafCount }).map((__, li) => {
                  const t = (li + 0.6) / leafCount;
                  const y = -t * len;
                  const swayX = Math.sin(t * Math.PI * 2.1) * 0.07;
                  const side = li % 2 === 0 ? 1 : -1;
                  const leafScale = (1 - t * 0.35) * 0.72;
                  return (
                    <mesh
                      key={li}
                      geometry={geos.ivyLeaf}
                      position={[swayX + side * 0.03, y, 0.05]}
                      rotation={[0.35, side * 0.3, side * -1.15 - 0.15]}
                      scale={leafScale}
                    >
                      <meshPhysicalMaterial
                        color={li % 3 === 0 ? '#2b6a35' : '#3e8442'}
                        roughness={0.5}
                        clearcoat={0.25}
                      />
                    </mesh>
                  );
                })}
              </group>
            );
          })}

      {/* 4. REALISTIC MULTI-PETAL 3D ROSES & FLORAL TUCKS */}
      {hasFlorals &&
        anchorSpots
          .filter((_, i) => i % 2 === 1)
          .map((sp, i) => (
            <group
              key={`fl-${i}`}
              position={[sp.pos[0], sp.pos[1], sp.pos[2] + 0.1]}
              rotation={[0.2, (i % 2 === 0 ? 1 : -1) * 0.25, 0]}
              scale={0.85 * sp.scale}
            >
              {/* Backing sculpted green leaves */}
              {[-0.85, 0.85, 2.5].map((ang, li) => (
                <mesh
                  key={`rl-${li}`}
                  geometry={geos.ivyLeaf}
                  position={[0, 0, -0.05]}
                  rotation={[0.15, 0, ang]}
                  scale={1.15}
                >
                  <meshStandardMaterial color="#275c31" roughness={0.62} />
                </mesh>
              ))}
              {/* Outer ring of 6 cupped rose petals */}
              {Array.from({ length: 6 }).map((_, pi) => {
                const a = (pi / 6) * Math.PI * 2;
                return (
                  <group key={`op-${pi}`} rotation={[0, 0, a]}>
                    <mesh
                      geometry={geos.rosePetal}
                      position={[0, 0.06, 0]}
                      rotation={[-0.65, 0, 0]}
                      scale={1.1}
                    >
                      <meshStandardMaterial
                        color={attachmentColor}
                        roughness={0.58}
                        metalness={0.04}
                      />
                    </mesh>
                  </group>
                );
              })}
              {/* Inner tight spiral of 5 rosebud petals */}
              {Array.from({ length: 5 }).map((_, pi) => {
                const a = (pi / 5) * Math.PI * 2 + 0.35;
                return (
                  <group key={`ip-${pi}`} rotation={[0, 0, a]}>
                    <mesh
                      geometry={geos.rosePetal}
                      position={[0, 0.03, 0.05]}
                      rotation={[-0.32, 0, 0]}
                      scale={0.68}
                    >
                      <meshStandardMaterial
                        color={attachmentColor}
                        roughness={0.52}
                        metalness={0.06}
                      />
                    </mesh>
                  </group>
                );
              })}
            </group>
          ))}

      {/* 5. BEVELED 3D METALLIC FOIL STARS */}
      {hasStars &&
        anchorSpots
          .filter((_, i) => i % 2 === 0)
          .map((sp, i) => (
            <group
              key={`st-${i}`}
              position={[sp.pos[0], sp.pos[1], sp.pos[2] + 0.14]}
              rotation={[0.15, (i % 2 === 0 ? 1 : -1) * 0.28, ((i % 4) - 1.5) * 0.25]}
              scale={0.78 * sp.scale}
            >
              <mesh geometry={geos.star5} castShadow>
                <meshPhysicalMaterial
                  color={attachmentColor}
                  metalness={0.92}
                  roughness={0.14}
                  clearcoat={0.9}
                />
              </mesh>
              <mesh
                geometry={geos.starSmall}
                position={[0.38, 0.26, 0.04]}
                rotation={[0, 0, 0.45]}
              >
                <meshPhysicalMaterial
                  color="#fff5d6"
                  metalness={0.92}
                  roughness={0.12}
                  clearcoat={0.9}
                />
              </mesh>
            </group>
          ))}

      {/* 6. SCULPTED COQUETTE SATIN BOWS WITH DOVETAIL TAILS */}
      {hasBows &&
        anchorSpots
          .filter((_, i) => i % 2 === 0)
          .map((sp, i) => (
            <group
              key={`bow-${i}`}
              position={[sp.pos[0], sp.pos[1], sp.pos[2] + 0.14]}
              rotation={[0.12, (i % 2 === 0 ? 1 : -1) * 0.22, 0]}
              scale={0.78 * sp.scale}
            >
              {/* Cinched center satin knot */}
              <mesh position={[0, 0, 0.04]} castShadow>
                <boxGeometry args={[0.14, 0.16, 0.14]} />
                <meshPhysicalMaterial
                  color={attachmentColor}
                  roughness={0.28}
                  metalness={0.15}
                  clearcoat={0.45}
                />
              </mesh>
              {/* Right billowing ribbon loop */}
              <mesh geometry={geos.bowLoop} position={[0, 0, 0]} castShadow>
                <meshPhysicalMaterial
                  color={attachmentColor}
                  roughness={0.28}
                  metalness={0.15}
                  clearcoat={0.45}
                />
              </mesh>
              {/* Left mirrored ribbon loop */}
              <mesh geometry={geos.bowLoop} position={[0, 0, 0]} scale={[-1, 1, 1]} castShadow>
                <meshPhysicalMaterial
                  color={attachmentColor}
                  roughness={0.28}
                  metalness={0.15}
                  clearcoat={0.45}
                />
              </mesh>
              {/* Left & Right gently waving dovetail ribbon tails */}
              <mesh
                geometry={geos.ribbonTail}
                position={[-0.06, -0.04, 0.01]}
                rotation={[0, 0, -0.18]}
                castShadow
              >
                <meshPhysicalMaterial
                  color={attachmentColor}
                  roughness={0.3}
                  metalness={0.14}
                  clearcoat={0.4}
                />
              </mesh>
              <mesh
                geometry={geos.ribbonTail}
                position={[0.06, -0.04, 0.01]}
                rotation={[0, 0, 0.18]}
                scale={[-1, 1, 1]}
                castShadow
              >
                <meshPhysicalMaterial
                  color={attachmentColor}
                  roughness={0.3}
                  metalness={0.14}
                  clearcoat={0.4}
                />
              </mesh>
            </group>
          ))}
    </group>
  );
};
