import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useEventStore, StageProp } from '../store/useEventStore';
import { getWoodBarkTexture } from './proceduralTextures';
import { MarqueeNumber3D } from './MarqueeNumber3D';

let cachedButterflyWingTex: THREE.CanvasTexture | null = null;

/** Exact side-profile laser-cut Butterfly Standee matching reference (twin overlapping upper wings, lower hindwing, 2 antennae, radiating fan cutouts + oval border spots) */
function getButterflyWingCutoutTexture(): THREE.CanvasTexture {
  if (cachedButterflyWingTex) return cachedButterflyWingTex;

  const W = 1024;
  const H = 1280;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, W, H);

  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#ffffff';

  // 1. OUTER SILHOUETTE: Twin overlapping upper wings + lower hindwing + diagonal body
  ctx.beginPath();
  // Start at head/chest (mid-left)
  ctx.moveTo(295, 725);
  // Back upper wing left edge sweeping tall up to top-left pointed apex
  ctx.bezierCurveTo(215, 560, 185, 360, 265, 215);
  ctx.bezierCurveTo(315, 130, 380, 72, 412, 58);
  // Dip down into V-notch between back wing and front wing
  ctx.bezierCurveTo(445, 135, 490, 205, 535, 245);
  // Front upper wing crest sweeping up-right to top-right pointed apex
  ctx.bezierCurveTo(615, 170, 720, 125, 800, 125);
  // Outer right edge of front upper wing curving down to waist indentation
  ctx.bezierCurveTo(790, 270, 845, 420, 868, 530);
  ctx.bezierCurveTo(885, 620, 835, 685, 775, 705);
  // Rounded lower hindwing sweeping out right and down to the oval base
  ctx.bezierCurveTo(915, 735, 982, 825, 965, 925);
  ctx.bezierCurveTo(945, 1045, 835, 1140, 705, 1145);
  // Bottom inner edge sweeping up-left toward pointed tail tip
  ctx.bezierCurveTo(605, 1148, 545, 1075, 492, 995);
  // Pointed butterfly tail tip jutting slightly down-right
  ctx.lineTo(505, 1045);
  ctx.bezierCurveTo(465, 1018, 425, 975, 382, 920);
  // Diagonal butterfly abdomen back up to the head
  ctx.bezierCurveTo(335, 860, 305, 805, 295, 725);
  ctx.closePath();
  ctx.fill();

  // 2. TWIN CURVED ANTENNAE sweeping gracefully up-left from the head
  ctx.lineCap = 'round';
  // Lower/outer antenna
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.moveTo(310, 735);
  ctx.bezierCurveTo(225, 685, 165, 635, 138, 578);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(138, 572, 16, 26, -0.35, 0, Math.PI * 2);
  ctx.fill();

  // Upper/inner antenna
  ctx.lineWidth = 20;
  ctx.beginPath();
  ctx.moveTo(335, 700);
  ctx.bezierCurveTo(260, 630, 208, 565, 185, 495);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(185, 490, 15, 25, -0.25, 0, Math.PI * 2);
  ctx.fill();

  // 3. CARVE OUT THE EXACT LASER-CUT FAN WINDOWS & BORDER OVAL SPOTS!
  ctx.globalCompositeOperation = 'destination-out';

  const punchFanCell = (
    p0: [number, number],
    c1: [number, number],
    c2: [number, number],
    p1: [number, number],
    c3: [number, number],
    c4: [number, number]
  ) => {
    ctx.beginPath();
    ctx.moveTo(p0[0], p0[1]);
    ctx.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], p1[0], p1[1]);
    ctx.bezierCurveTo(c3[0], c3[1], c4[0], c4[1], p0[0], p0[1]);
    ctx.closePath();
    ctx.fill();
  };

  // --- Back Upper Wing Cutouts ---
  // Large elongated curved cell on back wing
  punchFanCell(
    [315, 650],
    [245, 500],
    [245, 345],
    [310, 295],
    [380, 295],
    [378, 485]
  );
  // 2 small tip ovals on back wing
  ctx.beginPath();
  ctx.ellipse(362, 202, 28, 50, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(418, 258, 20, 22, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // --- Front Upper Wing: 3 Large Radiating Fan Cells ---
  // Fan cell 1 (steepest, near middle)
  punchFanCell(
    [370, 675],
    [385, 500],
    [455, 325],
    [560, 320],
    [645, 340],
    [565, 515]
  );
  // Fan cell 2 (middle diagonal)
  punchFanCell(
    [410, 725],
    [505, 595],
    [595, 490],
    [665, 495],
    [715, 525],
    [605, 645]
  );
  // Fan cell 3 (lower horizontal-diagonal)
  punchFanCell(
    [438, 765],
    [545, 685],
    [635, 610],
    [695, 622],
    [732, 665],
    [615, 735]
  );

  // --- Front Upper Wing: Curved Arc of Graduated Oval Border Spots ---
  const upperBorderOvals: [number, number, number, number, number][] = [
    [665, 272, 32, 62, 0.65],
    [700, 355, 22, 30, 0.55],
    [718, 418, 24, 38, 0.65],
    [738, 480, 22, 36, 0.72],
    [758, 538, 20, 32, 0.85],
    [766, 592, 18, 28, 1.05],
    [762, 642, 16, 24, 1.2],
  ];
  upperBorderOvals.forEach(([x, y, rx, ry, ang]) => {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, ang, 0, Math.PI * 2);
    ctx.fill();
  });

  // --- Lower Hindwing: 2 Large Radiating Fan Cells ---
  // Upper hindwing fan cell
  punchFanCell(
    [472, 815],
    [625, 765],
    [755, 755],
    [820, 795],
    [840, 845],
    [675, 865]
  );
  // Lower hindwing fan cell
  punchFanCell(
    [475, 875],
    [605, 885],
    [715, 920],
    [765, 985],
    [740, 1045],
    [595, 985]
  );

  // --- Lower Hindwing: Curved Row of Oval Border Spots ---
  const lowerBorderOvals: [number, number, number, number, number][] = [
    [888, 848, 24, 36, 1.45],
    [868, 912, 24, 52, 1.55],
    [842, 982, 20, 36, 1.85],
    [802, 1038, 18, 34, 2.05],
    [742, 1075, 16, 26, 2.25],
    [665, 1085, 14, 20, 2.4],
  ];
  lowerBorderOvals.forEach(([x, y, rx, ry, ang]) => {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, ang, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.globalCompositeOperation = 'source-over';

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  cachedButterflyWingTex = tex;
  return tex;
}

const GiantButterflyWingMesh: React.FC<{ color: string }> = ({ color }) => {
  const wingTex = useMemo(() => getButterflyWingCutoutTexture(), []);
  // 3 tightly stacked layers give clean 3D standee thickness
  const layers = [-0.035, 0, 0.035];

  return (
    <group>
      {/* Flat Oval Standee Base (matching the exact plywood/blush oval base in the photo!) */}
      <mesh position={[0.28, 0.035, 0]} scale={[1.35, 1, 0.62]} castShadow receiveShadow>
        <cylinderGeometry args={[1.05, 1.08, 0.07, 32]} />
        <meshStandardMaterial color={color} roughness={0.48} metalness={0.06} />
      </mesh>
      {/* Crisp multi-layer laser-cut Side-Profile Butterfly Standee (~4.9ft tall) */}
      {layers.map((lz, idx) => (
        <mesh key={idx} position={[0, 2.22, lz]} castShadow={idx === 1} receiveShadow>
          <planeGeometry args={[3.95, 4.94]} />
          <meshStandardMaterial
            map={wingTex}
            color={color}
            alphaTest={0.45}
            transparent
            roughness={0.44}
            metalness={0.06}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  );
};

const PlinthMesh: React.FC<{ prop: StageProp }> = ({ prop }) => {
  const style = prop.plinthStyle || 'fluted';
  const woodTex = useMemo(() => (style === 'wood-bark' ? getWoodBarkTexture() : null), [style]);

  const flutes = useMemo(() => {
    if (style !== 'fluted') return [];
    const count = 20;
    return Array.from({ length: count }).map((_, i) => {
      const a = (i / count) * Math.PI * 2;
      return [Math.cos(a) * 0.71, Math.sin(a) * 0.71] as [number, number];
    });
  }, [style]);

  return (
    <group>
      {/* Core cylinder */}
      <mesh position={[0, 1.35, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.7, 0.7, 2.7, 28]} />
        <meshStandardMaterial
          key={`plinth-${style}`}
          color={style === 'wood-bark' ? '#ffffff' : prop.color}
          map={woodTex}
          roughness={style === 'velvet' ? 0.9 : style === 'wood-bark' ? 0.85 : style === 'smooth' ? 0.18 : 0.42}
          metalness={style === 'smooth' ? 0.3 : 0.06}
        />
      </mesh>

      {/* 3D Vertical Fluted Ribs */}
      {style === 'fluted' &&
        flutes.map(([fx, fz], idx) => (
          <mesh key={idx} position={[fx, 1.35, fz]} castShadow>
            <cylinderGeometry args={[0.072, 0.072, 2.66, 8]} />
            <meshStandardMaterial color={prop.color} roughness={0.4} metalness={0.06} />
          </mesh>
        ))}

      {/* Top & Bottom Trim */}
      {style !== 'wood-bark' && (
        <>
          <mesh position={[0, 2.72, 0]}>
            <cylinderGeometry args={[0.76, 0.76, 0.06, 28]} />
            <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.18} />
          </mesh>
          <mesh position={[0, 0.04, 0]}>
            <cylinderGeometry args={[0.77, 0.77, 0.08, 28]} />
            <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.18} />
          </mesh>
        </>
      )}
    </group>
  );
};

const FloralStandMesh: React.FC<{ color: string }> = ({ color }) => {
  const pillars = [
    [-0.44, -0.44],
    [0.44, -0.44],
    [-0.44, 0.44],
    [0.44, 0.44],
  ];
  // Organic layered blooms
  const blooms: [number, number, number, number, boolean][] = [
    [0, 3.42, 0, 0.34, true],
    [-0.36, 3.26, 0.2, 0.26, true],
    [0.35, 3.28, -0.18, 0.27, true],
    [0.2, 3.3, 0.34, 0.24, true],
    [-0.22, 3.32, -0.32, 0.25, true],
    [0.05, 3.68, 0.04, 0.22, true],
    [-0.24, 3.55, 0.14, 0.2, true],
    [0.25, 3.52, -0.1, 0.21, true],
    [-0.5, 3.12, -0.12, 0.22, false],
    [0.48, 3.14, 0.18, 0.22, false],
    [0.0, 3.1, 0.48, 0.21, false],
    [0.0, 3.12, -0.46, 0.21, false],
  ];

  return (
    <group>
      {/* Sleek thin architectural gold stand (4 corner rods + top/bottom frames) */}
      {pillars.map(([px, pz], i) => (
        <mesh key={i} position={[px, 1.5, pz]} castShadow>
          <cylinderGeometry args={[0.025, 0.025, 3.0, 8]} />
          <meshStandardMaterial color="#d4af37" metalness={0.92} roughness={0.18} />
        </mesh>
      ))}
      {[0.05, 2.98].map((y, idx) => (
        <group key={idx} position={[0, y, 0]}>
          <mesh position={[0, 0, 0.44]}>
            <boxGeometry args={[0.92, 0.05, 0.05]} />
            <meshStandardMaterial color="#d4af37" metalness={0.92} roughness={0.18} />
          </mesh>
          <mesh position={[0, 0, -0.44]}>
            <boxGeometry args={[0.92, 0.05, 0.05]} />
            <meshStandardMaterial color="#d4af37" metalness={0.92} roughness={0.18} />
          </mesh>
          <mesh position={[0.44, 0, 0]}>
            <boxGeometry args={[0.05, 0.05, 0.92]} />
            <meshStandardMaterial color="#d4af37" metalness={0.92} roughness={0.18} />
          </mesh>
          <mesh position={[-0.44, 0, 0]}>
            <boxGeometry args={[0.05, 0.05, 0.92]} />
            <meshStandardMaterial color="#d4af37" metalness={0.92} roughness={0.18} />
          </mesh>
        </group>
      ))}
      {/* Gold bowl vessel */}
      <mesh position={[0, 3.05, 0]} castShadow>
        <cylinderGeometry args={[0.45, 0.25, 0.24, 16]} />
        <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.2} />
      </mesh>
      {/* Lush Rose & Eucalyptus Arrangement */}
      {blooms.map(([fx, fy, fz, fr, isFlower], i) => (
        <mesh key={i} position={[fx, fy, fz]} castShadow>
          <sphereGeometry args={[fr, 12, 10]} />
          <meshStandardMaterial
            color={isFlower ? (i % 3 === 0 ? '#ffffff' : color) : '#2e5939'}
            roughness={0.72}
            metalness={0.04}
          />
        </mesh>
      ))}
    </group>
  );
};

const PropMesh: React.FC<{
  prop: StageProp;
  isSelected: boolean;
  elevateY: number;
  onSelect: () => void;
}> = ({ prop, isSelected, elevateY, onSelect }) => {
  const rad = (prop.rotationY * Math.PI) / 180;

  return (
    <group
      position={[prop.x, elevateY, prop.z]}
      rotation={[0, rad, 0]}
      scale={prop.scale}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      {isSelected && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
          <ringGeometry args={[1.05, 1.22, 32]} />
          <meshBasicMaterial color="#f5d27a" />
        </mesh>
      )}

      {prop.type === 'plinth' && <PlinthMesh prop={prop} />}

      {/* 2. 3-TIER LUXURY CAKE */}
      {prop.type === 'cake' && (
        <group>
          <mesh position={[0, 0.12, 0]} castShadow>
            <cylinderGeometry args={[0.58, 0.42, 0.14, 24]} />
            <meshStandardMaterial color="#d4af37" metalness={0.92} roughness={0.16} />
          </mesh>
          {/* Bottom tier */}
          <mesh position={[0, 0.43, 0]} castShadow>
            <cylinderGeometry args={[0.5, 0.5, 0.48, 28]} />
            <meshStandardMaterial color={prop.color} roughness={0.38} metalness={0.04} />
          </mesh>
          <mesh position={[0, 0.22, 0]}>
            <cylinderGeometry args={[0.51, 0.51, 0.055, 28]} />
            <meshStandardMaterial color="#d4af37" metalness={0.88} roughness={0.2} />
          </mesh>
          {/* Middle tier */}
          <mesh position={[0, 0.86, 0]} castShadow>
            <cylinderGeometry args={[0.37, 0.37, 0.42, 28]} />
            <meshStandardMaterial color={prop.color} roughness={0.36} metalness={0.04} />
          </mesh>
          <mesh position={[0, 0.68, 0]}>
            <cylinderGeometry args={[0.38, 0.38, 0.045, 28]} />
            <meshStandardMaterial color="#d4af37" metalness={0.88} roughness={0.2} />
          </mesh>
          {/* Top tier */}
          <mesh position={[0, 1.23, 0]} castShadow>
            <cylinderGeometry args={[0.24, 0.24, 0.34, 28]} />
            <meshStandardMaterial color={prop.color} roughness={0.35} metalness={0.04} />
          </mesh>
          {/* Gold topper halo */}
          <mesh position={[0, 1.56, 0]}>
            <torusGeometry args={[0.14, 0.022, 10, 24]} />
            <meshStandardMaterial
              color="#f5d27a"
              emissive="#d4af37"
              emissiveIntensity={0.6}
              metalness={0.92}
              roughness={0.15}
            />
          </mesh>
        </group>
      )}

      {prop.type === 'marquee' && (
        <MarqueeNumber3D text={prop.text || '1'} bulbColor={prop.color} />
      )}

      {prop.type === 'butterfly-wing' && <GiantButterflyWingMesh color={prop.color} />}

      {/* 4. LUXURY VELVET LOVESEAT SOFA */}
      {prop.type === 'sofa' && (
        <group>
          <mesh position={[0, 0.85, 0]} castShadow receiveShadow>
            <boxGeometry args={[4.4, 0.65, 2.1]} />
            <meshStandardMaterial color={prop.color} roughness={0.84} metalness={0.06} />
          </mesh>
          <mesh position={[0, 1.85, -0.82]} castShadow>
            <boxGeometry args={[4.4, 1.55, 0.5]} />
            <meshStandardMaterial color={prop.color} roughness={0.84} metalness={0.06} />
          </mesh>
          {[-2.05, 2.05].map((x, idx) => (
            <mesh key={idx} position={[x, 1.38, -0.05]} castShadow>
              <boxGeometry args={[0.45, 1.15, 2.1]} />
              <meshStandardMaterial color={prop.color} roughness={0.82} metalness={0.06} />
            </mesh>
          ))}
          {/* Accent champagne throw pillows */}
          {[-1.35, 1.35].map((px, i) => (
            <mesh key={i} position={[px, 1.42, -0.35]} rotation={[0.15, i === 0 ? 0.35 : -0.35, 0]}>
              <boxGeometry args={[0.72, 0.72, 0.24]} />
              <meshStandardMaterial color="#e6cfa0" roughness={0.75} />
            </mesh>
          ))}
          <mesh position={[0, 0.48, 0]}>
            <boxGeometry args={[4.44, 0.1, 2.14]} />
            <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.2} />
          </mesh>
          {[-1.95, 1.95].map((x) =>
            [-0.85, 0.85].map((z) => (
              <mesh key={`${x}-${z}`} position={[x, 0.22, z]}>
                <cylinderGeometry args={[0.08, 0.055, 0.44, 10]} />
                <meshStandardMaterial color="#d4af37" metalness={0.92} roughness={0.2} />
              </mesh>
            ))
          )}
        </group>
      )}

      {prop.type === 'floral-urn' && <FloralStandMesh color={prop.color} />}

      {/* 6. FLOOR UPLIGHT */}
      {prop.type === 'spotlight' && (
        <group>
          <mesh position={[0, 0.25, 0]} castShadow>
            <cylinderGeometry args={[0.32, 0.38, 0.5, 16]} />
            <meshStandardMaterial color="#18181f" metalness={0.8} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.51, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.26, 16]} />
            <meshStandardMaterial
              color={prop.color}
              emissive={prop.color}
              emissiveIntensity={3}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[0, 4.2, 0]}>
            <cylinderGeometry args={[1.6, 0.26, 7.4, 20, 1, true]} />
            <meshBasicMaterial
              color={prop.color}
              transparent
              opacity={0.11}
              depthWrite={false}
              side={2}
            />
          </mesh>
          <pointLight color={prop.color} intensity={4} distance={10} decay={2} position={[0, 1.5, 0]} />
        </group>
      )}

      {/* 7. LUXURY GIFT STACK */}
      {prop.type === 'gift-stack' && (
        <group>
          <mesh position={[0, 0.45, 0]} castShadow>
            <boxGeometry args={[1.2, 0.9, 1.2]} />
            <meshStandardMaterial color="#17171f" roughness={0.4} metalness={0.2} />
          </mesh>
          <mesh position={[0, 0.45, 0]}>
            <boxGeometry args={[1.24, 0.92, 0.16]} />
            <meshStandardMaterial color={prop.color} metalness={0.82} roughness={0.22} />
          </mesh>
          <mesh position={[0.1, 1.2, -0.05]} rotation={[0, 0.4, 0]} castShadow>
            <boxGeometry args={[0.78, 0.6, 0.78]} />
            <meshStandardMaterial color={prop.color} roughness={0.32} metalness={0.55} />
          </mesh>
          <mesh position={[0.1, 1.2, -0.05]} rotation={[0, 0.4, 0]}>
            <boxGeometry args={[0.81, 0.62, 0.12]} />
            <meshStandardMaterial color="#ffffff" roughness={0.35} />
          </mesh>
        </group>
      )}

      {/* 8. ILLUMINATED CHAMPAGNE TOWER */}
      {prop.type === 'champagne-tower' && (
        <group>
          <mesh position={[0, 1.35, 0]} castShadow>
            <cylinderGeometry args={[0.95, 0.95, 2.7, 24]} />
            <meshStandardMaterial color="#15151c" roughness={0.25} metalness={0.35} />
          </mesh>
          <mesh position={[0, 2.74, 0]}>
            <cylinderGeometry args={[1.0, 1.0, 0.08, 24]} />
            <meshStandardMaterial
              color={prop.color}
              emissive={prop.color}
              emissiveIntensity={1.2}
              metalness={0.8}
              roughness={0.2}
            />
          </mesh>
          {[
            { y: 2.95, count: 3, offset: 0.34 },
            { y: 3.35, count: 2, offset: 0.24 },
            { y: 3.75, count: 1, offset: 0 },
          ].map((tier, ti) =>
            Array.from({ length: tier.count }).map((_, gx) =>
              Array.from({ length: tier.count }).map((__, gz) => {
                const px = (gx - (tier.count - 1) / 2) * tier.offset;
                const pz = (gz - (tier.count - 1) / 2) * tier.offset;
                return (
                  <mesh key={`${ti}-${gx}-${gz}`} position={[px, tier.y, pz]} castShadow>
                    <cylinderGeometry args={[0.14, 0.04, 0.36, 12]} />
                    <meshPhysicalMaterial
                      color={prop.color}
                      transmission={0.65}
                      roughness={0.08}
                      metalness={0.15}
                      transparent
                      opacity={0.88}
                    />
                  </mesh>
                );
              })
            )
          )}
        </group>
      )}
    </group>
  );
};

export const StageProps3D: React.FC = () => {
  const stageHeight = useEventStore((s) => s.stageHeight);
  const props = useEventStore((s) => s.props);
  const selectedPropId = useEventStore((s) => s.selectedPropId);
  const selectProp = useEventStore((s) => s.selectProp);

  const stageCenterZ = -10;

  return (
    <group position={[0, stageHeight, stageCenterZ]}>
      {props.map((prop) => {
        let elevateY = 0;
        if (prop.type === 'cake') {
          const supportingPlinth = props.find(
            (p) =>
              p.type === 'plinth' &&
              Math.hypot(p.x - prop.x, p.z - prop.z) < 0.75 * p.scale
          );
          if (supportingPlinth) {
            elevateY = 2.74 * supportingPlinth.scale;
          }
        }

        return (
          <PropMesh
            key={prop.id}
            prop={prop}
            isSelected={selectedPropId === prop.id}
            elevateY={elevateY}
            onSelect={() => selectProp(prop.id)}
          />
        );
      })}
    </group>
  );
};
