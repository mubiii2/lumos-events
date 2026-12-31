import React, { useMemo } from 'react';
import * as THREE from 'three';
import { TimeOfDay } from '../store/useEventStore';

/** Subtle warm cream marble / limestone ballroom floor texture (constant across Day/Evening/Night) */
function createBallroomFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Base warm travertine / cream limestone
  ctx.fillStyle = '#ddd6ca';
  ctx.fillRect(0, 0, 512, 512);

  // Soft natural stone mottling
  for (let i = 0; i < 42; i++) {
    const x = (i * 113) % 512;
    const y = (i * 197) % 512;
    const r = 36 + (i % 5) * 24;
    const g = ctx.createRadialGradient(x, y, 4, x, y, r);
    g.addColorStop(0, i % 2 === 0 ? 'rgba(255,250,242,0.16)' : 'rgba(182,171,154,0.14)');
    g.addColorStop(1, 'rgba(221,214,202,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // Subtle architectural large-format tile grid (4x4 per repeat)
  ctx.strokeStyle = 'rgba(155, 144, 128, 0.22)';
  ctx.lineWidth = 1.5;
  const step = 128;
  for (let p = 0; p <= 512; p += step) {
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, 512);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(512, p);
    ctx.stroke();
  }

  // Delicate warm marble veining
  ctx.strokeStyle = 'rgba(176, 163, 142, 0.14)';
  ctx.lineWidth = 1;
  for (let v = 0; v < 8; v++) {
    ctx.beginPath();
    const startY = v * 64 + 18;
    ctx.moveTo(0, startY);
    ctx.bezierCurveTo(160, startY + 24, 340, startY - 22, 512, startY + 8);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(10, 10);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Modern Luxury Brushed-Gold Halo Ring Chandelier */
const HaloChandelier: React.FC<{ position: [number, number, number]; lit: boolean; scale?: number }> = ({
  position,
  lit,
  scale = 1,
}) => {
  const glowColor = lit ? '#ffe6b0' : '#f2ede2';
  const emissiveInt = lit ? 2.4 : 0.15;

  return (
    <group position={position} scale={scale}>
      {/* Ceiling canopy & slender gold suspension cables */}
      <mesh position={[0, 4.2, 0]}>
        <cylinderGeometry args={[0.55, 0.55, 0.14, 24]} />
        <meshStandardMaterial color="#c8a454" metalness={0.85} roughness={0.25} />
      </mesh>
      {[0, (2 * Math.PI) / 3, (4 * Math.PI) / 3].map((ang, i) => (
        <mesh key={i} position={[Math.cos(ang) * 1.4, 2.1, Math.sin(ang) * 1.4]}>
          <cylinderGeometry args={[0.012, 0.012, 4.2, 6]} />
          <meshStandardMaterial color="#b8984c" metalness={0.8} roughness={0.3} />
        </mesh>
      ))}

      {/* Upper Gold Halo Ring */}
      <group position={[0, 0.2, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.1, 0.075, 12, 48]} />
          <meshStandardMaterial color="#d4af37" metalness={0.88} roughness={0.22} />
        </mesh>
        <mesh position={[0, -0.07, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.1, 0.045, 10, 48]} />
          <meshStandardMaterial
            color={glowColor}
            emissive="#ffcf75"
            emissiveIntensity={emissiveInt}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Lower Tier Smaller Halo Ring */}
      <group position={[0, -0.85, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.3, 0.065, 12, 42]} />
          <meshStandardMaterial color="#d4af37" metalness={0.88} roughness={0.22} />
        </mesh>
        <mesh position={[0, -0.06, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.3, 0.04, 10, 42]} />
          <meshStandardMaterial
            color={glowColor}
            emissive="#ffcf75"
            emissiveIntensity={emissiveInt}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
};

/** Clean Architectural Wall Panel Trim + Warm Vertical Sconce */
const WallBayPanel: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  width?: number;
  lit: boolean;
  withSconce?: boolean;
}> = ({ position, rotationY = 0, width = 9.5, lit, withSconce = true }) => {
  const trimColor = '#dcd5c8';
  const railH = 14.5;
  const railW = width - 1.4;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Subtle raised wainscoting picture-frame molding */}
      <mesh position={[0, 10.6, 0.06]}>
        <boxGeometry args={[railW, 0.14, 0.08]} />
        <meshStandardMaterial color={trimColor} roughness={0.78} />
      </mesh>
      <mesh position={[0, 3.2, 0.06]}>
        <boxGeometry args={[railW, 0.14, 0.08]} />
        <meshStandardMaterial color={trimColor} roughness={0.78} />
      </mesh>
      <mesh position={[-railW / 2, 6.9, 0.06]}>
        <boxGeometry args={[0.14, 7.54, 0.08]} />
        <meshStandardMaterial color={trimColor} roughness={0.78} />
      </mesh>
      <mesh position={[railW / 2, 6.9, 0.06]}>
        <boxGeometry args={[0.14, 7.54, 0.08]} />
        <meshStandardMaterial color={trimColor} roughness={0.78} />
      </mesh>

      {/* Lower wainscot frame */}
      <mesh position={[0, 2.4, 0.06]}>
        <boxGeometry args={[railW, 0.12, 0.08]} />
        <meshStandardMaterial color={trimColor} roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.75, 0.06]}>
        <boxGeometry args={[railW, 0.12, 0.08]} />
        <meshStandardMaterial color={trimColor} roughness={0.78} />
      </mesh>

      {/* Crown molding accent near ceiling */}
      <mesh position={[0, railH, 0.08]}>
        <boxGeometry args={[width, 0.24, 0.14]} />
        <meshStandardMaterial color="#d4ccbe" roughness={0.72} />
      </mesh>

      {/* Minimalist Brushed-Gold Architectural Wall Sconce */}
      {withSconce && (
        <group position={[0, 8.2, 0.18]}>
          <mesh>
            <boxGeometry args={[0.14, 1.85, 0.12]} />
            <meshStandardMaterial color="#cfa64c" metalness={0.85} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0, 0.08]}>
            <cylinderGeometry args={[0.075, 0.075, 1.6, 10]} />
            <meshStandardMaterial
              color={lit ? '#fff3d4' : '#ebe4d8'}
              emissive={lit ? '#ffc766' : '#000000'}
              emissiveIntensity={lit ? 2.2 : 0}
              toneMapped={false}
            />
          </mesh>
        </group>
      )}
    </group>
  );
};

interface IndoorVenue3DProps {
  timeOfDay: TimeOfDay;
  stageDepth: number;
}

export const IndoorVenue3D: React.FC<IndoorVenue3DProps> = ({ timeOfDay, stageDepth }) => {
  const floorTex = useMemo(() => createBallroomFloorTexture(), []);
  const lit = timeOfDay === 'evening' || timeOfDay === 'night';

  const stageCenterZ = -10;
  const backWallZ = stageCenterZ - stageDepth / 2 - 5.2;
  const wallColor = '#eae4da'; // Constant warm alabaster plaster across Day / Evening / Night!
  const trimColor = '#d6cebf';

  const sideBayZ = [-14, -3, 8, 19, 30];
  const backBayX = [-28, -17, -6, 6, 17, 28];

  return (
    <group>
      {/* Polished Warm Travertine-Marble Ballroom Floor Overlay */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 8]} receiveShadow>
        <planeGeometry args={[78, 78]} />
        <meshStandardMaterial
          map={floorTex}
          color="#ffffff"
          roughness={0.34}
          metalness={0.07}
        />
      </mesh>

      {/* Main Clean Warm Alabaster Perimeter Walls (No blocking pillars!) */}
      {/* Back Wall */}
      <mesh position={[0, 10.5, backWallZ]} receiveShadow>
        <boxGeometry args={[78, 21, 0.8]} />
        <meshStandardMaterial color={wallColor} roughness={0.86} metalness={0.02} />
      </mesh>
      {/* Left Wall */}
      <mesh position={[-38, 10.5, 9]} receiveShadow>
        <boxGeometry args={[0.8, 21, 74]} />
        <meshStandardMaterial color={wallColor} roughness={0.88} metalness={0.02} />
      </mesh>
      {/* Right Wall */}
      <mesh position={[38, 10.5, 9]} receiveShadow>
        <boxGeometry args={[0.8, 21, 74]} />
        <meshStandardMaterial color={wallColor} roughness={0.88} metalness={0.02} />
      </mesh>

      {/* Subtle Baseboard Molding */}
      <mesh position={[0, 0.28, backWallZ + 0.45]}>
        <boxGeometry args={[78, 0.56, 0.14]} />
        <meshStandardMaterial color={trimColor} roughness={0.68} />
      </mesh>
      <mesh position={[-37.55, 0.28, 9]}>
        <boxGeometry args={[0.14, 0.56, 74]} />
        <meshStandardMaterial color={trimColor} roughness={0.68} />
      </mesh>
      <mesh position={[37.55, 0.28, 9]}>
        <boxGeometry args={[0.14, 0.56, 74]} />
        <meshStandardMaterial color={trimColor} roughness={0.68} />
      </mesh>

      {/* Clean Subtle Wainscoting Panels & Sconces on Back & Side Walls */}
      {backBayX.map((bx) => (
        <WallBayPanel
          key={`back-bay-${bx}`}
          position={[bx, 0, backWallZ + 0.42]}
          width={9.5}
          lit={lit}
          withSconce={Math.abs(bx) >= 17}
        />
      ))}

      {sideBayZ.map((sz) => (
        <React.Fragment key={`side-bays-${sz}`}>
          <WallBayPanel
            position={[-37.55, 0, sz]}
            rotationY={Math.PI / 2}
            width={10}
            lit={lit}
            withSconce
          />
          <WallBayPanel
            position={[37.55, 0, sz]}
            rotationY={-Math.PI / 2}
            width={10}
            lit={lit}
            withSconce
          />
        </React.Fragment>
      ))}

      {/* Architectural Coffered Ceiling + Warm Perimeter Cove Strip (high at y = 20.5) */}
      <mesh position={[0, 20.6, 9]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[78, 74]} />
        <meshStandardMaterial color="#e4ddd2" roughness={0.9} />
      </mesh>

      {/* Warm Indirect Ceiling Cove Glow Strips along left, right & back */}
      <mesh position={[0, 19.9, backWallZ + 1.2]}>
        <boxGeometry args={[72, 0.16, 0.24]} />
        <meshStandardMaterial
          color={lit ? '#ffebc2' : '#e6dfd4'}
          emissive={lit ? '#ffca72' : '#000000'}
          emissiveIntensity={lit ? 1.8 : 0}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[-36.6, 19.9, 9]}>
        <boxGeometry args={[0.24, 0.16, 68]} />
        <meshStandardMaterial
          color={lit ? '#ffebc2' : '#e6dfd4'}
          emissive={lit ? '#ffca72' : '#000000'}
          emissiveIntensity={lit ? 1.8 : 0}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[36.6, 19.9, 9]}>
        <boxGeometry args={[0.24, 0.16, 68]} />
        <meshStandardMaterial
          color={lit ? '#ffebc2' : '#e6dfd4'}
          emissive={lit ? '#ffca72' : '#000000'}
          emissiveIntensity={lit ? 1.8 : 0}
          toneMapped={false}
        />
      </mesh>

      {/* 3 Luxury Modern Halo Chandeliers suspended high over the ballroom */}
      <HaloChandelier position={[0, 16.4, 2]} lit={lit} scale={1.15} />
      <HaloChandelier position={[-13, 16.8, 12]} lit={lit} scale={0.95} />
      <HaloChandelier position={[13, 16.8, 12]} lit={lit} scale={0.95} />

      {/* Gentle warm chandelier ceiling glow in Evening & Night */}
      {lit && (
        <pointLight
          position={[0, 14.5, 4]}
          intensity={timeOfDay === 'evening' ? 10 : 14}
          distance={44}
          decay={2}
          color="#ffdca0"
        />
      )}
    </group>
  );
};
