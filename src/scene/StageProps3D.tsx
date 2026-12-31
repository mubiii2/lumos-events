import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useEventStore, StageProp } from '../store/useEventStore';
import { getWoodBarkTexture } from './proceduralTextures';
import { MarqueeNumber3D } from './MarqueeNumber3D';
import {
  SculptedSofa3D,
  SculptedCake3D,
  SculptedFloralUrn3D,
  SculptedChampagneTower3D,
  SculptedCakeStand3D,
  SculptedDessertCart3D,
  SculptedWelcomeEasel3D,
  SculptedTeddyBear3D,
  SculptedFloralMeadow3D,
  SculptedCandleCluster3D,
  SculptedLanternSet3D,
  SculptedPeacockChair3D,
  SculptedAcrylicPlinth3D,
  SculptedCrescentLamp3D,
  SculptedPampasVase3D,
} from './SculptedProps3D';

let cachedButterflyWingTex: THREE.CanvasTexture | null = null;

/** Exact side-profile laser-cut Butterfly Standee matching reference */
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

  ctx.beginPath();
  ctx.moveTo(295, 725);
  ctx.bezierCurveTo(215, 560, 185, 360, 265, 215);
  ctx.bezierCurveTo(315, 130, 380, 72, 412, 58);
  ctx.bezierCurveTo(445, 135, 490, 205, 535, 245);
  ctx.bezierCurveTo(615, 170, 720, 125, 800, 125);
  ctx.bezierCurveTo(790, 270, 845, 420, 868, 530);
  ctx.bezierCurveTo(885, 620, 835, 685, 775, 705);
  ctx.bezierCurveTo(915, 735, 982, 825, 965, 925);
  ctx.bezierCurveTo(945, 1045, 835, 1140, 705, 1145);
  ctx.bezierCurveTo(605, 1148, 545, 1075, 492, 995);
  ctx.lineTo(505, 1045);
  ctx.bezierCurveTo(465, 1018, 425, 975, 382, 920);
  ctx.bezierCurveTo(335, 860, 305, 805, 295, 725);
  ctx.closePath();
  ctx.fill();

  ctx.lineCap = 'round';
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.moveTo(310, 735);
  ctx.bezierCurveTo(225, 685, 165, 635, 138, 578);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(138, 572, 16, 26, -0.35, 0, Math.PI * 2);
  ctx.fill();

  ctx.lineWidth = 20;
  ctx.beginPath();
  ctx.moveTo(335, 700);
  ctx.bezierCurveTo(260, 630, 208, 565, 185, 495);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(185, 490, 15, 25, -0.25, 0, Math.PI * 2);
  ctx.fill();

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

  punchFanCell([315, 650], [245, 500], [245, 345], [310, 295], [380, 295], [378, 485]);
  ctx.beginPath();
  ctx.ellipse(362, 202, 28, 50, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(418, 258, 20, 22, 0.2, 0, Math.PI * 2);
  ctx.fill();

  punchFanCell([370, 675], [385, 500], [455, 325], [560, 320], [645, 340], [565, 515]);
  punchFanCell([410, 725], [505, 595], [595, 490], [665, 495], [715, 525], [605, 645]);
  punchFanCell([438, 765], [545, 685], [635, 610], [695, 622], [732, 665], [615, 735]);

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

  punchFanCell([472, 815], [625, 765], [755, 755], [820, 795], [840, 845], [675, 865]);
  punchFanCell([475, 875], [605, 885], [715, 920], [765, 985], [740, 1045], [595, 985]);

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
  const layers = [-0.035, 0, 0.035];

  return (
    <group>
      <mesh position={[0.28, 0.035, 0]} scale={[1.35, 1, 0.62]} castShadow receiveShadow>
        <cylinderGeometry args={[1.05, 1.08, 0.07, 32]} />
        <meshStandardMaterial color={color} roughness={0.48} metalness={0.06} />
      </mesh>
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
      <mesh position={[0, 1.35, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.7, 0.7, 2.7, 28]} />
        <meshStandardMaterial
          key={`plinth-${style}`}
          color={style === 'wood-bark' ? '#ffffff' : prop.color}
          map={woodTex}
          roughness={
            style === 'velvet'
              ? 0.9
              : style === 'wood-bark'
              ? 0.85
              : style === 'smooth'
              ? 0.18
              : 0.42
          }
          metalness={style === 'smooth' ? 0.3 : 0.06}
        />
      </mesh>

      {style === 'fluted' &&
        flutes.map(([fx, fz], idx) => (
          <mesh key={idx} position={[fx, 1.35, fz]} castShadow>
            <cylinderGeometry args={[0.072, 0.072, 2.66, 8]} />
            <meshStandardMaterial color={prop.color} roughness={0.4} metalness={0.06} />
          </mesh>
        ))}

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
      {prop.type === 'cake' && <SculptedCake3D color={prop.color} />}
      {prop.type === 'marquee' && (
        <MarqueeNumber3D text={prop.text || '1'} bulbColor={prop.color} />
      )}
      {prop.type === 'butterfly-wing' && <GiantButterflyWingMesh color={prop.color} />}
      {prop.type === 'sofa' && <SculptedSofa3D color={prop.color} />}
      {prop.type === 'floral-urn' && <SculptedFloralUrn3D color={prop.color} />}
      {prop.type === 'champagne-tower' && <SculptedChampagneTower3D color={prop.color} />}
      {prop.type === 'cake-stand' && <SculptedCakeStand3D color={prop.color} />}
      {prop.type === 'dessert-cart' && <SculptedDessertCart3D color={prop.color} />}
      {prop.type === 'welcome-easel' && <SculptedWelcomeEasel3D color={prop.color} />}
      {prop.type === 'teddy-bear' && <SculptedTeddyBear3D color={prop.color} />}
      {prop.type === 'floral-meadow' && <SculptedFloralMeadow3D color={prop.color} />}
      {prop.type === 'candle-cluster' && <SculptedCandleCluster3D color={prop.color} />}
      {prop.type === 'lantern-set' && <SculptedLanternSet3D color={prop.color} />}
      {prop.type === 'peacock-chair' && <SculptedPeacockChair3D color={prop.color} />}
      {prop.type === 'acrylic-plinth' && <SculptedAcrylicPlinth3D color={prop.color} />}
      {prop.type === 'crescent-lamp' && <SculptedCrescentLamp3D color={prop.color} />}
      {prop.type === 'pampas-vase' && <SculptedPampasVase3D color={prop.color} />}

      {/* FLOOR UPLIGHT */}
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

      {/* LUXURY GIFT STACK WITH SCULPTED 3D SATIN RIBBON BOWS */}
      {prop.type === 'gift-stack' && (
        <group>
          {/* Large bottom box + cross satin ribbon */}
          <mesh position={[0, 0.45, 0]} castShadow>
            <boxGeometry args={[1.22, 0.9, 1.22]} />
            <meshStandardMaterial color="#17171f" roughness={0.42} metalness={0.18} />
          </mesh>
          <mesh position={[0, 0.45, 0]}>
            <boxGeometry args={[1.26, 0.92, 0.16]} />
            <meshStandardMaterial color={prop.color} metalness={0.82} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.45, 0]}>
            <boxGeometry args={[0.16, 0.92, 1.26]} />
            <meshStandardMaterial color={prop.color} metalness={0.82} roughness={0.22} />
          </mesh>
          {/* Stacked upper gift box + cross ribbon + 3D satin bow */}
          <group position={[0.08, 1.2, -0.04]} rotation={[0, 0.38, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.78, 0.6, 0.78]} />
              <meshStandardMaterial color={prop.color} roughness={0.32} metalness={0.5} />
            </mesh>
            <mesh>
              <boxGeometry args={[0.81, 0.62, 0.12]} />
              <meshStandardMaterial color="#ffffff" roughness={0.35} />
            </mesh>
            <mesh>
              <boxGeometry args={[0.12, 0.62, 0.81]} />
              <meshStandardMaterial color="#ffffff" roughness={0.35} />
            </mesh>
            {/* Sculpted 4-loop satin bow on top */}
            <group position={[0, 0.34, 0]}>
              {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((a, i) => (
                <mesh key={i} position={[Math.cos(a) * 0.14, 0.04, Math.sin(a) * 0.14]} rotation={[0, -a, 0.35]}>
                  <torusGeometry args={[0.11, 0.036, 8, 16]} />
                  <meshStandardMaterial color="#ffffff" roughness={0.32} />
                </mesh>
              ))}
            </group>
          </group>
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
        if (prop.type === 'cake' || prop.type === 'cake-stand') {
          const supportingPlinth = props.find(
            (p) =>
              (p.type === 'plinth' || p.type === 'acrylic-plinth') &&
              Math.hypot(p.x - prop.x, p.z - prop.z) < 0.85 * p.scale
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
