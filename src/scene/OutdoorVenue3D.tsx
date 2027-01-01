import React, { useMemo } from 'react';
import * as THREE from 'three';
import { TimeOfDay } from '../store/useEventStore';

/** Generates a smooth atmospheric gradient sky texture for Day, Evening Twilight, and Night */
function createSkyTexture(time: TimeOfDay): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  if (time === 'day') {
    grad.addColorStop(0.0, '#2e6fb8');
    grad.addColorStop(0.32, '#5ea1de');
    grad.addColorStop(0.52, '#a8d4f2');
    grad.addColorStop(0.64, '#e6f1f8');
    grad.addColorStop(1.0, '#d8e8dc');
  } else if (time === 'evening') {
    // Rich luxury golden-hour / twilight sunset gradient
    grad.addColorStop(0.0, '#121833');
    grad.addColorStop(0.24, '#24254c');
    grad.addColorStop(0.42, '#51355a');
    grad.addColorStop(0.53, '#9a4d57');
    grad.addColorStop(0.61, '#dd7d52');
    grad.addColorStop(0.67, '#f5b776');
    grad.addColorStop(0.75, '#47313b');
    grad.addColorStop(1.0, '#1b1822');
  } else {
    grad.addColorStop(0.0, '#040712');
    grad.addColorStop(0.42, '#081024');
    grad.addColorStop(0.62, '#13203d');
    grad.addColorStop(0.75, '#0b1326');
    grad.addColorStop(1.0, '#050811');
  }

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Soft sunset glow halo on the horizon for Evening
  if (time === 'evening') {
    const sunGlow = ctx.createRadialGradient(256, 336, 8, 256, 336, 170);
    sunGlow.addColorStop(0, 'rgba(255, 224, 166, 0.72)');
    sunGlow.addColorStop(0.35, 'rgba(245, 148, 86, 0.34)');
    sunGlow.addColorStop(1, 'rgba(245, 148, 86, 0)');
    ctx.fillStyle = sunGlow;
    ctx.fillRect(0, 160, 512, 260);
  }

  // Subtle wispy clouds for Day & Evening
  if (time !== 'night') {
    ctx.save();
    for (let i = 0; i < 18; i++) {
      const cx = (i * 97 + 40) % 512;
      const cy = 175 + ((i * 53) % 110);
      const rx = 38 + (i % 4) * 22;
      const ry = 7 + (i % 3) * 5;
      const cg = ctx.createRadialGradient(cx, cy, 2, cx, cy, rx);
      if (time === 'evening') {
        cg.addColorStop(0, 'rgba(255, 194, 146, 0.24)');
        cg.addColorStop(1, 'rgba(255, 194, 146, 0)');
      } else {
        cg.addColorStop(0, 'rgba(255, 255, 255, 0.38)');
        cg.addColorStop(1, 'rgba(255, 255, 255, 0)');
      }
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Smooth Sky Dome surrounding the Outdoor Estate Garden */
const OutdoorSkyDome: React.FC<{ time: TimeOfDay }> = ({ time }) => {
  const skyTex = useMemo(() => createSkyTexture(time), [time]);
  return (
    <mesh position={[0, -4, 0]} renderOrder={-10}>
      <sphereGeometry args={[175, 36, 24]} />
      <meshBasicMaterial map={skyTex} side={THREE.BackSide} depthWrite={false} fog={false} />
    </mesh>
  );
};

/** Slender Italian Cypress Tree (multi-tiered tapered evergreen silhouette) */
const CypressTree: React.FC<{ position: [number, number, number]; scale?: number; tint?: string }> = ({
  position,
  scale = 1,
  tint = '#1e4226',
}) => (
  <group position={position} scale={scale}>
    <mesh position={[0, 1.4, 0]} castShadow>
      <cylinderGeometry args={[0.16, 0.24, 2.8, 7]} />
      <meshStandardMaterial color="#3c2b1e" roughness={0.95} />
    </mesh>
    <mesh position={[0, 5.2, 0]} castShadow>
      <coneGeometry args={[1.35, 7.6, 9]} />
      <meshStandardMaterial color={tint} roughness={0.92} />
    </mesh>
    <mesh position={[0, 8.2, 0]} castShadow>
      <coneGeometry args={[0.92, 5.2, 9]} />
      <meshStandardMaterial color={tint} roughness={0.9} />
    </mesh>
    <mesh position={[0, 10.6, 0]}>
      <coneGeometry args={[0.45, 2.8, 8]} />
      <meshStandardMaterial color={tint} roughness={0.88} />
    </mesh>
  </group>
);

/** Graceful Tropical Resort Palm Tree (curved trunk + arching fronds — luxury Kerala garden feel) */
const ResortPalmTree: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
}> = ({ position, rotationY = 0, scale = 1 }) => {
  const trunkGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.35, 3.6, 0.12),
      new THREE.Vector3(0.9, 7.4, 0.25),
      new THREE.Vector3(1.15, 10.8, 0.3),
    ]);
    return new THREE.TubeGeometry(curve, 14, 0.24, 8, false);
  }, []);

  const frondAngles = [0, 0.78, 1.56, 2.35, 3.14, 3.92, 4.71, 5.5];

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <mesh geometry={trunkGeo} castShadow>
        <meshStandardMaterial color="#594433" roughness={0.95} />
      </mesh>
      <group position={[1.15, 10.75, 0.3]}>
        {frondAngles.map((ang, i) => {
          const pitch = 0.28 + (i % 2) * 0.24;
          return (
            <group key={i} rotation={[0, ang, 0]}>
              <group rotation={[pitch, 0, 0]}>
                <mesh position={[0, 0.25, 1.6]} rotation={[0.18, 0, 0]} castShadow>
                  <boxGeometry args={[0.72, 0.06, 3.4]} />
                  <meshStandardMaterial color={i % 2 === 0 ? '#24592a' : '#2d6833'} roughness={0.86} />
                </mesh>
                <mesh position={[0, -0.35, 3.55]} rotation={[0.58, 0, 0]}>
                  <boxGeometry args={[0.48, 0.05, 1.8]} />
                  <meshStandardMaterial color="#2c6632" roughness={0.86} />
                </mesh>
              </group>
            </group>
          );
        })}
      </group>
    </group>
  );
};

/** Overhead Criss-Cross Café / Resort Festoon String Lights with Real Draped Cables + Warm Edison Bulbs */
const LuxuryFestoonLights: React.FC<{ lit: boolean }> = ({ lit }) => {
  const halfSpan = 21;
  const postZ = [-13, -1, 11, 23];

  // Build straight + criss-cross catenary strands between the bronze garden posts
  const strands = useMemo(() => {
    const pairs: [[number, number, number], [number, number, number], number][] = [
      // Straight spans across the lawn & stage foreground
      [[-halfSpan, 12.6, -13], [halfSpan, 12.6, -13], 1.7],
      [[-halfSpan, 12.6, -1], [halfSpan, 12.6, -1], 1.85],
      [[-halfSpan, 12.6, 11], [halfSpan, 12.6, 11], 1.85],
      [[-halfSpan, 12.6, 23], [halfSpan, 12.6, 23], 1.7],
      // Elegant criss-cross canopy diagonals over the courtyard
      [[-halfSpan, 12.6, -13], [halfSpan, 12.6, -1], 2.1],
      [[halfSpan, 12.6, -13], [-halfSpan, 12.6, -1], 2.1],
      [[-halfSpan, 12.6, -1], [halfSpan, 12.6, 11], 2.2],
      [[halfSpan, 12.6, -1], [-halfSpan, 12.6, 11], 2.2],
      [[-halfSpan, 12.6, 11], [halfSpan, 12.6, 23], 2.1],
      [[halfSpan, 12.6, 11], [-halfSpan, 12.6, 23], 2.1],
    ];

    return pairs.map(([start, end, sag]) => {
      const p0 = new THREE.Vector3(...start);
      const p2 = new THREE.Vector3(...end);
      const mid = new THREE.Vector3().addVectors(p0, p2).multiplyScalar(0.5);
      mid.y -= sag;

      const curve = new THREE.QuadraticBezierCurve3(p0, mid, p2);
      const cableGeo = new THREE.TubeGeometry(curve, 22, 0.025, 5, false);

      const bulbCount = 11;
      const bulbs: [number, number, number][] = [];
      for (let i = 1; i <= bulbCount; i++) {
        const t = i / (bulbCount + 1);
        const pt = curve.getPoint(t);
        bulbs.push([pt.x, pt.y - 0.16, pt.z]);
      }
      return { cableGeo, bulbs };
    });
  }, []);

  return (
    <group>
      {/* Slender dark-bronze wrought-iron garden posts with decorative top finial */}
      {[-halfSpan, halfSpan].map((px) =>
        postZ.map((pz) => (
          <group key={`post-${px}-${pz}`} position={[px, 0, pz]}>
            <mesh position={[0, 6.4, 0]} castShadow>
              <cylinderGeometry args={[0.09, 0.13, 12.8, 8]} />
              <meshStandardMaterial color="#1d1a17" roughness={0.55} metalness={0.55} />
            </mesh>
            {/* Base collar */}
            <mesh position={[0, 0.35, 0]}>
              <cylinderGeometry args={[0.24, 0.28, 0.7, 8]} />
              <meshStandardMaterial color="#2a2621" roughness={0.65} metalness={0.45} />
            </mesh>
            {/* Top finial */}
            <mesh position={[0, 12.95, 0]}>
              <sphereGeometry args={[0.17, 10, 10]} />
              <meshStandardMaterial color="#c9a24b" roughness={0.35} metalness={0.75} />
            </mesh>
          </group>
        ))
      )}

      {/* Actual black catenary cables + warm Edison globe bulbs */}
      {strands.map((strand, sIdx) => (
        <group key={`strand-${sIdx}`}>
          <mesh geometry={strand.cableGeo}>
            <meshStandardMaterial color="#141416" roughness={0.85} />
          </mesh>
          {strand.bulbs.map(([bx, by, bz], bIdx) => (
            <group key={bIdx} position={[bx, by, bz]}>
              <mesh position={[0, 0.11, 0]}>
                <cylinderGeometry args={[0.035, 0.04, 0.1, 6]} />
                <meshStandardMaterial color="#1a1a1d" roughness={0.8} />
              </mesh>
              <mesh>
                <sphereGeometry args={[0.115, 8, 8]} />
                <meshStandardMaterial
                  color={lit ? '#fff6d6' : '#ddd7cc'}
                  emissive={lit ? '#ffbf5e' : '#000000'}
                  emissiveIntensity={lit ? 3.1 : 0}
                  toneMapped={false}
                />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      {/* Subtle warm canopy bounce light when festoon lights are glowing */}
      {lit && (
        <>
          <pointLight position={[0, 10.5, 4]} intensity={9} distance={38} decay={2} color="#ffcf86" />
          <pointLight position={[0, 10.5, 16]} intensity={7} distance={36} decay={2} color="#ffcf86" />
        </>
      )}
    </group>
  );
};

/** Architectural Warm Limestone Estate Wall, Capped Pillars, Glowing Lanterns, Path & Resort Foliage */
const EstateGardenArchitecture: React.FC<{ lit: boolean; stageWidth: number; stageDepth: number }> = ({
  lit,
  stageWidth,
  stageDepth,
}) => {
  const wallColor = '#d8cfc0';
  const capColor = '#c5b9a5';

  // Back estate pillars & side pillars
  const backPillarsX = [-30, -20, -10, 0, 10, 20, 30];
  const sidePillarsZ = [-14, -2, 10, 22];

  // Layered lush shrubs along the perimeter wall
  const shrubClusters: [number, number, number, string][] = [
    [-26, -21.2, 1.35, '#1e4d25'],
    [-16, -21.4, 1.15, '#265c2d'],
    [-6, -21.3, 1.25, '#1f5127'],
    [6, -21.3, 1.2, '#24582a'],
    [16, -21.4, 1.3, '#1d4b24'],
    [26, -21.2, 1.25, '#28602f'],
    [-29.2, -10, 1.2, '#225428'],
    [-29.2, 3, 1.3, '#1f4d25'],
    [-29.2, 16, 1.15, '#275d2e'],
    [29.2, -10, 1.25, '#225428'],
    [29.2, 3, 1.2, '#1e4c24'],
    [29.2, 16, 1.3, '#275d2e'],
  ];

  // Soft white garden flowering bushes (jasmine / hydrangea accents)
  const floralAccents: [number, number][] = [
    [-22, -20.5],
    [-12, -20.6],
    [12, -20.6],
    [22, -20.5],
    [-28.5, -5],
    [28.5, -5],
    [-28.5, 9],
    [28.5, 9],
  ];

  const cypressPositions: [number, number, number, string][] = [
    [-28, -24.5, 1.15, '#1a3d21'],
    [-23, -25.2, 1.0, '#1f4627'],
    [-15, -25.5, 1.2, '#183a1f'],
    [-7, -25.8, 1.08, '#1e4526'],
    [7, -25.8, 1.12, '#1a3e22'],
    [15, -25.5, 1.22, '#1e4425'],
    [23, -25.2, 1.02, '#183a1f'],
    [28, -24.5, 1.18, '#1d4324'],
    [-33, -15, 1.1, '#1c4123'],
    [-33, -1, 1.05, '#193c20'],
    [-33, 13, 1.12, '#1e4526'],
    [33, -15, 1.12, '#1c4123'],
    [33, -1, 1.08, '#193c20'],
    [33, 13, 1.1, '#1e4526'],
  ];

  const bollardZ = [-2, 4, 10, 16, 22];
  const terraceFrontZ = -10 + (stageDepth + 4.0) / 2;
  const walkwayEndZ = 25;
  const walkwayLength = Math.max(4, walkwayEndZ - terraceFrontZ);
  const walkwayCenterZ = terraceFrontZ + walkwayLength / 2;

  return (
    <group>
      {/* Outer Stone Border Step (top face at y = 0.07) */}
      <mesh position={[0, 0.035, -10]} receiveShadow>
        <boxGeometry args={[stageWidth + 4.8, 0.07, stageDepth + 4.0]} />
        <meshStandardMaterial color="#bfb39f" roughness={0.82} />
      </mesh>
      {/* Raised Warm Travertine Limestone Terrace Apron (top face at y = 0.11 — zero coplanar overlap!) */}
      <mesh position={[0, 0.09, -10]} receiveShadow>
        <boxGeometry args={[stageWidth + 4.3, 0.04, stageDepth + 3.5]} />
        <meshStandardMaterial color="#ddd3c2" roughness={0.78} metalness={0.04} />
      </mesh>

      {/* Travertine Garden Walkway starting cleanly at the front edge of the terrace (zero overlap!) */}
      <mesh position={[0, 0.045, walkwayCenterZ]} receiveShadow>
        <boxGeometry args={[6.2, 0.09, walkwayLength]} />
        <meshStandardMaterial color="#dad0be" roughness={0.8} />
      </mesh>

      {/* Warm Glowing Bronze Bollard Path Lights flanking the walkway */}
      {[-3.6, 3.6].map((bx) =>
        bollardZ.map((bz) => (
          <group key={`bollard-${bx}-${bz}`} position={[bx, 0, bz]}>
            <mesh position={[0, 0.52, 0]} castShadow>
              <cylinderGeometry args={[0.09, 0.11, 1.04, 8]} />
              <meshStandardMaterial color="#231f1b" roughness={0.55} metalness={0.5} />
            </mesh>
            <mesh position={[0, 1.12, 0]}>
              <cylinderGeometry args={[0.08, 0.08, 0.22, 8]} />
              <meshStandardMaterial
                color={lit ? '#fff3cf' : '#c8c2b4'}
                emissive={lit ? '#ffba52' : '#000000'}
                emissiveIntensity={lit ? 2.6 : 0}
                toneMapped={false}
              />
            </mesh>
            <mesh position={[0, 1.28, 0]}>
              <coneGeometry args={[0.13, 0.12, 8]} />
              <meshStandardMaterial color="#231f1b" roughness={0.5} metalness={0.55} />
            </mesh>
          </group>
        ))
      )}

      {/* Low Limestone Estate Perimeter Walls (Back, Left, Right) */}
      {/* Back Wall */}
      <mesh position={[0, 1.25, -22.5]} receiveShadow castShadow>
        <boxGeometry args={[62, 2.5, 0.9]} />
        <meshStandardMaterial color={wallColor} roughness={0.88} />
      </mesh>
      <mesh position={[0, 2.58, -22.5]}>
        <boxGeometry args={[62.4, 0.18, 1.15]} />
        <meshStandardMaterial color={capColor} roughness={0.8} />
      </mesh>

      {/* Left Wall */}
      <mesh position={[-31, 1.25, 3]} receiveShadow castShadow>
        <boxGeometry args={[0.9, 2.5, 52]} />
        <meshStandardMaterial color={wallColor} roughness={0.88} />
      </mesh>
      <mesh position={[-31, 2.58, 3]}>
        <boxGeometry args={[1.15, 0.18, 52.4]} />
        <meshStandardMaterial color={capColor} roughness={0.8} />
      </mesh>

      {/* Right Wall */}
      <mesh position={[31, 1.25, 3]} receiveShadow castShadow>
        <boxGeometry args={[0.9, 2.5, 52]} />
        <meshStandardMaterial color={wallColor} roughness={0.88} />
      </mesh>
      <mesh position={[31, 2.58, 3]}>
        <boxGeometry args={[1.15, 0.18, 52.4]} />
        <meshStandardMaterial color={capColor} roughness={0.8} />
      </mesh>

      {/* Architectural Stone Columns with Warm Glowing Pillar Lanterns */}
      {backPillarsX.map((px) => (
        <group key={`bp-${px}`} position={[px, 0, -22.5]}>
          <mesh position={[0, 1.65, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.35, 3.3, 1.35]} />
            <meshStandardMaterial color={wallColor} roughness={0.84} />
          </mesh>
          <mesh position={[0, 3.4, 0]}>
            <boxGeometry args={[1.6, 0.22, 1.6]} />
            <meshStandardMaterial color={capColor} roughness={0.78} />
          </mesh>
          {/* Glowing Glass Lantern */}
          <mesh position={[0, 3.92, 0]}>
            <boxGeometry args={[0.42, 0.62, 0.42]} />
            <meshStandardMaterial
              color={lit ? '#fff5d6' : '#d5cfc2'}
              emissive={lit ? '#ffb84d' : '#000000'}
              emissiveIntensity={lit ? 2.8 : 0}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[0, 4.32, 0]}>
            <coneGeometry args={[0.38, 0.24, 4]} />
            <meshStandardMaterial color="#1f1b18" roughness={0.5} metalness={0.55} />
          </mesh>
        </group>
      ))}

      {[-31, 31].map((sx) =>
        sidePillarsZ.map((sz) => (
          <group key={`sp-${sx}-${sz}`} position={[sx, 0, sz]}>
            <mesh position={[0, 1.65, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.35, 3.3, 1.35]} />
              <meshStandardMaterial color={wallColor} roughness={0.84} />
            </mesh>
            <mesh position={[0, 3.4, 0]}>
              <boxGeometry args={[1.6, 0.22, 1.6]} />
              <meshStandardMaterial color={capColor} roughness={0.78} />
            </mesh>
            <mesh position={[0, 3.92, 0]}>
              <boxGeometry args={[0.42, 0.62, 0.42]} />
              <meshStandardMaterial
                color={lit ? '#fff5d6' : '#d5cfc2'}
                emissive={lit ? '#ffb84d' : '#000000'}
                emissiveIntensity={lit ? 2.8 : 0}
                toneMapped={false}
              />
            </mesh>
            <mesh position={[0, 4.32, 0]}>
              <coneGeometry args={[0.38, 0.24, 4]} />
              <meshStandardMaterial color="#1f1b18" roughness={0.5} metalness={0.55} />
            </mesh>
          </group>
        ))
      )}

      {/* Soft Layered Garden Shrubs hugging the inner wall */}
      {shrubClusters.map(([sx, sz, sc, col], idx) => (
        <group key={`shrub-${idx}`} position={[sx, 0.85 * sc, sz]} scale={sc}>
          <mesh castShadow>
            <dodecahedronGeometry args={[1.45, 1]} />
            <meshStandardMaterial color={col} roughness={0.94} />
          </mesh>
          <mesh position={[-1.1, -0.2, 0.35]}>
            <dodecahedronGeometry args={[1.05, 1]} />
            <meshStandardMaterial color={col} roughness={0.94} />
          </mesh>
          <mesh position={[1.15, -0.15, -0.25]}>
            <dodecahedronGeometry args={[1.1, 1]} />
            <meshStandardMaterial color={col} roughness={0.94} />
          </mesh>
        </group>
      ))}

      {/* Subtle White Garden Hydrangea / Jasmine Blossom Clusters */}
      {floralAccents.map(([fx, fz], idx) => (
        <group key={`flower-${idx}`} position={[fx, 1.35, fz]}>
          <mesh position={[0, 0, 0]}>
            <dodecahedronGeometry args={[0.34, 1]} />
            <meshStandardMaterial color="#f5f0e4" roughness={0.85} />
          </mesh>
          <mesh position={[0.45, -0.12, 0.22]}>
            <dodecahedronGeometry args={[0.26, 1]} />
            <meshStandardMaterial color="#efe6d5" roughness={0.85} />
          </mesh>
          <mesh position={[-0.38, -0.08, 0.18]}>
            <dodecahedronGeometry args={[0.28, 1]} />
            <meshStandardMaterial color="#f7f2e8" roughness={0.85} />
          </mesh>
        </group>
      ))}

      {/* Sculpted Tall Italian Cypress Estate Perimeter */}
      {cypressPositions.map(([cx, cz, sc, tint], idx) => (
        <CypressTree key={`cyp-${idx}`} position={[cx, 0, cz]} scale={sc} tint={tint} />
      ))}

      {/* Graceful Tropical Resort Palm Trees framing the corners */}
      <ResortPalmTree position={[-26, 0, -20.5]} rotationY={0.7} scale={1.18} />
      <ResortPalmTree position={[26, 0, -20.5]} rotationY={-2.3} scale={1.22} />
      <ResortPalmTree position={[-29.5, 0, 12]} rotationY={1.2} scale={1.08} />
      <ResortPalmTree position={[29.5, 0, 12]} rotationY={-1.9} scale={1.1} />
    </group>
  );
};

interface OutdoorVenue3DProps {
  timeOfDay: TimeOfDay;
  stageWidth: number;
  stageDepth: number;
}

export const OutdoorVenue3D: React.FC<OutdoorVenue3DProps> = ({
  timeOfDay,
  stageWidth,
  stageDepth,
}) => {
  const lit = timeOfDay === 'evening' || timeOfDay === 'night';

  return (
    <group>
      <OutdoorSkyDome time={timeOfDay} />
      <EstateGardenArchitecture lit={lit} stageWidth={stageWidth} stageDepth={stageDepth} />
      <LuxuryFestoonLights lit={lit} />
    </group>
  );
};
