import React, { useMemo } from 'react';
import * as THREE from 'three';

/** Reusable sculpted multi-petal 3D Rose blossom (zero blocky dodecahedrons!) */
export const SculptedRose3D: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  color: string;
}> = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, color }) => {
  const outerPetals = [0, 1, 2, 3, 4, 5];
  const innerPetals = [0.5, 1.5, 2.5, 3.5, 4.5];

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Tight spiral center bud */}
      <mesh position={[0, 0.06, 0]}>
        <sphereGeometry args={[0.075, 10, 10]} />
        <meshStandardMaterial color={color} roughness={0.5} />
      </mesh>
      {/* Inner cupped petals */}
      {innerPetals.map((i) => {
        const a = (i / 5) * Math.PI * 2;
        return (
          <mesh
            key={`in-${i}`}
            position={[Math.cos(a) * 0.085, 0.055, Math.sin(a) * 0.085]}
            rotation={[0.45, -a + Math.PI / 2, 0]}
            scale={[0.9, 1.0, 0.32]}
          >
            <sphereGeometry args={[0.09, 10, 8]} />
            <meshStandardMaterial color={color} roughness={0.52} />
          </mesh>
        );
      })}
      {/* Outer blooming petals */}
      {outerPetals.map((i) => {
        const a = (i / 6) * Math.PI * 2;
        return (
          <mesh
            key={`out-${i}`}
            position={[Math.cos(a) * 0.14, 0.025, Math.sin(a) * 0.14]}
            rotation={[0.85, -a + Math.PI / 2, 0]}
            scale={[1.05, 1.1, 0.28]}
          >
            <sphereGeometry args={[0.11, 10, 8]} />
            <meshStandardMaterial color={color} roughness={0.55} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Reusable curved eucalyptus / greenery leaf blade */
export const LeafSprig3D: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  color?: string;
}> = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, color = '#2a6230' }) => (
  <group position={position} rotation={rotation} scale={scale}>
    <mesh position={[0, 0, 0.28]} rotation={[0.18, 0, 0]} scale={[0.45, 0.08, 1.25]}>
      <sphereGeometry args={[0.24, 10, 8]} />
      <meshStandardMaterial color={color} roughness={0.78} />
    </mesh>
    <mesh position={[-0.14, 0.03, 0.14]} rotation={[0.12, -0.55, 0.1]} scale={[0.38, 0.07, 0.9]}>
      <sphereGeometry args={[0.2, 8, 6]} />
      <meshStandardMaterial color="#34723b" roughness={0.78} />
    </mesh>
    <mesh position={[0.14, 0.03, 0.14]} rotation={[0.12, 0.55, -0.1]} scale={[0.38, 0.07, 0.9]}>
      <sphereGeometry args={[0.2, 8, 6]} />
      <meshStandardMaterial color="#235428" roughness={0.78} />
    </mesh>
  </group>
);

/** 1. SCULPTED CHANNEL-TUFTED SCALLOP VELVET LOVESEAT (Pinterest Luxury Event Sofa) */
export const SculptedSofa3D: React.FC<{ color: string }> = ({ color }) => {
  const scallops = [-1.45, -0.87, -0.29, 0.29, 0.87, 1.45];

  return (
    <group>
      {/* 4 Tapered Brushed-Gold Stiletto Legs */}
      {[
        [-1.78, -0.78],
        [1.78, -0.78],
        [-1.78, 0.78],
        [1.78, 0.78],
      ].map(([lx, lz], i) => (
        <mesh
          key={`leg-${i}`}
          position={[lx, 0.36, lz]}
          rotation={[lz > 0 ? 0.08 : -0.08, 0, lx > 0 ? -0.08 : 0.08]}
          castShadow
        >
          <cylinderGeometry args={[0.075, 0.04, 0.74, 12]} />
          <meshStandardMaterial color="#d4af37" metalness={0.88} roughness={0.22} />
        </mesh>
      ))}

      {/* Brushed Gold Plinth Base Rail */}
      <mesh position={[0, 0.76, 0]} castShadow>
        <boxGeometry args={[3.9, 0.12, 1.82]} />
        <meshStandardMaterial color="#d4af37" metalness={0.88} roughness={0.22} />
      </mesh>

      {/* Rounded Velvet Deck & Plush Double Seat Cushions */}
      <mesh position={[0, 1.0, 0.04]} castShadow receiveShadow>
        <boxGeometry args={[3.72, 0.38, 1.72]} />
        <meshStandardMaterial color={color} roughness={0.84} />
      </mesh>
      {[-0.86, 0.86].map((cx, i) => (
        <mesh key={`cush-${i}`} position={[cx, 1.32, 0.12]} scale={[1.0, 0.34, 0.88]} castShadow>
          <cylinderGeometry args={[0.88, 0.88, 0.9, 20]} />
          <meshStandardMaterial color={color} roughness={0.82} />
        </mesh>
      ))}

      {/* Iconic Vertical Channel-Tufted Scallop Backrest */}
      {scallops.map((sx, i) => {
        const archH = 1.65 - Math.abs(sx) * 0.14;
        return (
          <group key={`sc-${i}`} position={[sx, 1.3 + archH / 2, -0.74]}>
            <mesh castShadow receiveShadow>
              <capsuleGeometry args={[0.31, archH - 0.5, 10, 16]} />
              <meshStandardMaterial color={color} roughness={0.82} />
            </mesh>
          </group>
        );
      })}

      {/* Sculpted Curved Rolled Armrests */}
      {[-1.84, 1.84].map((ax, i) => (
        <group key={`arm-${i}`} position={[ax, 1.56, 0.04]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <capsuleGeometry args={[0.25, 1.3, 10, 16]} />
            <meshStandardMaterial color={color} roughness={0.82} />
          </mesh>
          <mesh position={[0, -0.35, 0]} castShadow>
            <boxGeometry args={[0.42, 0.72, 1.62]} />
            <meshStandardMaterial color={color} roughness={0.84} />
          </mesh>
        </group>
      ))}

      {/* 2 Accent Velvet Throw Pillows */}
      {[-1.28, 1.28].map((px, i) => (
        <mesh
          key={`pil-${i}`}
          position={[px, 1.72, -0.25]}
          rotation={[-0.22, px > 0 ? -0.38 : 0.38, px > 0 ? -0.12 : 0.12]}
          scale={[1.0, 0.95, 0.38]}
          castShadow
        >
          <sphereGeometry args={[0.42, 16, 12]} />
          <meshStandardMaterial color="#f5e6cc" roughness={0.85} />
        </mesh>
      ))}
    </group>
  );
};

/** 2. SCULPTED 3-TIER LUXURY CAKE WITH PEARL BEADING, GOLD DRIP & 3D ROSES */
export const SculptedCake3D: React.FC<{ color: string }> = ({ color }) => (
  <group>
    {/* Turned gold cake stand base */}
    <mesh position={[0, 0.07, 0]} castShadow>
      <cylinderGeometry args={[0.92, 0.96, 0.14, 32]} />
      <meshStandardMaterial color="#d4af37" metalness={0.88} roughness={0.2} />
    </mesh>
    {/* Tier 1 (Bottom) */}
    <mesh position={[0, 0.48, 0]} castShadow>
      <cylinderGeometry args={[0.78, 0.8, 0.68, 32]} />
      <meshStandardMaterial color={color} roughness={0.38} />
    </mesh>
    <mesh position={[0, 0.17, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.8, 0.032, 8, 32]} />
      <meshStandardMaterial color="#e8c86a" metalness={0.85} roughness={0.22} />
    </mesh>
    {/* Tier 2 (Middle) */}
    <mesh position={[0, 1.08, 0]} castShadow>
      <cylinderGeometry args={[0.56, 0.58, 0.54, 32]} />
      <meshStandardMaterial color={color} roughness={0.38} />
    </mesh>
    <mesh position={[0, 0.83, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.58, 0.028, 8, 28]} />
      <meshStandardMaterial color="#e8c86a" metalness={0.85} roughness={0.22} />
    </mesh>
    {/* Tier 3 (Top) */}
    <mesh position={[0, 1.56, 0]} castShadow>
      <cylinderGeometry args={[0.36, 0.38, 0.44, 28]} />
      <meshStandardMaterial color={color} roughness={0.38} />
    </mesh>
    <mesh position={[0, 1.36, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.38, 0.024, 8, 24]} />
      <meshStandardMaterial color="#e8c86a" metalness={0.85} roughness={0.22} />
    </mesh>
    {/* Delicate cascading 3D roses along the front edge */}
    <SculptedRose3D position={[0.25, 1.78, 0.2]} scale={0.75} color="#f5b8cd" />
    <SculptedRose3D position={[-0.18, 1.78, 0.24]} scale={0.65} color="#fff7eb" />
    <SculptedRose3D position={[0.45, 1.32, 0.32]} scale={0.7} color="#f5b8cd" />
    <SculptedRose3D position={[0.62, 0.82, 0.45]} scale={0.75} color="#fff7eb" />
    {/* Brushed gold hoop cake topper */}
    <mesh position={[0, 2.15, 0]}>
      <torusGeometry args={[0.26, 0.02, 8, 28]} />
      <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.18} />
    </mesh>
    <mesh position={[0, 1.85, 0]}>
      <cylinderGeometry args={[0.014, 0.014, 0.25, 8]} />
      <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.18} />
    </mesh>
  </group>
);

/** 3. SCULPTED FLORAL COLUMN STAND WITH REAL MULTI-PETAL ROSES & EUCALYPTUS */
export const SculptedFloralUrn3D: React.FC<{ color: string }> = ({ color }) => (
  <group>
    {/* Slender architectural brushed-gold pedestal frame */}
    <mesh position={[0, 0.06, 0]} castShadow>
      <boxGeometry args={[1.15, 0.12, 1.15]} />
      <meshStandardMaterial color="#d4af37" metalness={0.88} roughness={0.22} />
    </mesh>
    <mesh position={[0, 3.12, 0]} castShadow>
      <boxGeometry args={[1.15, 0.1, 1.15]} />
      <meshStandardMaterial color="#d4af37" metalness={0.88} roughness={0.22} />
    </mesh>
    {[-0.52, 0.52].map((px) =>
      [-0.52, 0.52].map((pz) => (
        <mesh key={`fc-${px}-${pz}`} position={[px, 1.6, pz]} castShadow>
          <cylinderGeometry args={[0.032, 0.032, 3.06, 8]} />
          <meshStandardMaterial color="#d4af37" metalness={0.88} roughness={0.22} />
        </mesh>
      ))
    )}
    {/* Gold bowl compote dish */}
    <mesh position={[0, 3.3, 0]} castShadow>
      <cylinderGeometry args={[0.58, 0.26, 0.28, 20]} />
      <meshStandardMaterial color="#d4af37" metalness={0.88} roughness={0.22} />
    </mesh>
    {/* Cascading eucalyptus foliage sprigs */}
    {[0, 0.78, 1.57, 2.35, 3.14, 3.92, 4.71, 5.5].map((a, i) => (
      <LeafSprig3D
        key={`fl-${i}`}
        position={[Math.cos(a) * 0.42, 3.45 + (i % 2) * 0.12, Math.sin(a) * 0.42]}
        rotation={[0.45 + (i % 2) * 0.25, -a + Math.PI / 2, 0]}
        scale={1.35}
      />
    ))}
    {/* Lush multi-petal 3D rose bouquet */}
    {[
      [0, 3.85, 0, 1.45, color],
      [0.36, 3.68, 0.28, 1.25, '#ffffff'],
      [-0.36, 3.7, 0.24, 1.3, color],
      [0.32, 3.66, -0.32, 1.2, color],
      [-0.32, 3.65, -0.28, 1.25, '#fff5eb'],
      [0, 3.58, 0.46, 1.15, color],
      [0, 3.58, -0.46, 1.15, '#ffffff'],
      [0.52, 3.52, 0, 1.1, '#fff5eb'],
      [-0.52, 3.52, 0, 1.1, color],
    ].map(([rx, ry, rz, sc, col], i) => (
      <SculptedRose3D
        key={`fr-${i}`}
        position={[rx as number, ry as number, rz as number]}
        rotation={[(i % 3 - 1) * 0.25, i * 0.9, ((i + 1) % 3 - 1) * 0.2]}
        scale={sc as number}
        color={col as string}
      />
    ))}
  </group>
);

/** 4. SCULPTED CHAMPAGNE COUPE TOWER (Real LatheGeometry Vintage Coupe Glasses!) */
export const SculptedChampagneTower3D: React.FC<{ color: string }> = ({ color }) => {
  const coupeGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.11, 0.0),
      new THREE.Vector2(0.1, 0.02),
      new THREE.Vector2(0.018, 0.04),
      new THREE.Vector2(0.016, 0.19),
      new THREE.Vector2(0.08, 0.22),
      new THREE.Vector2(0.165, 0.27),
      new THREE.Vector2(0.175, 0.35),
      new THREE.Vector2(0.16, 0.35),
      new THREE.Vector2(0.15, 0.28),
      new THREE.Vector2(0.0, 0.23),
    ];
    return new THREE.LatheGeometry(pts, 18);
  }, []);

  return (
    <group>
      {/* Fluted luxury cocktail plinth base */}
      <mesh position={[0, 1.35, 0]} castShadow>
        <cylinderGeometry args={[0.92, 0.95, 2.7, 28]} />
        <meshStandardMaterial color="#15151c" roughness={0.28} metalness={0.32} />
      </mesh>
      {/* Warm backlit gold mirror tray */}
      <mesh position={[0, 2.74, 0]}>
        <cylinderGeometry args={[1.02, 1.02, 0.08, 32]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.8}
          metalness={0.88}
          roughness={0.18}
        />
      </mesh>
      {/* 3-Tier Pyramid of Vintage Coupe Glasses with Champagne inside */}
      {[
        { y: 2.78, count: 3, offset: 0.36 },
        { y: 3.14, count: 2, offset: 0.36 },
        { y: 3.5, count: 1, offset: 0 },
      ].map((tier, ti) =>
        Array.from({ length: tier.count }).map((_, gx) =>
          Array.from({ length: tier.count }).map((__, gz) => {
            const px = (gx - (tier.count - 1) / 2) * tier.offset;
            const pz = (gz - (tier.count - 1) / 2) * tier.offset;
            return (
              <group key={`${ti}-${gx}-${gz}`} position={[px, tier.y, pz]}>
                <mesh geometry={coupeGeo} castShadow>
                  <meshPhysicalMaterial
                    color="#ffffff"
                    transparent
                    opacity={0.42}
                    roughness={0.05}
                    clearcoat={1}
                    metalness={0.1}
                  />
                </mesh>
                {/* Sparkling golden champagne fill inside bowl */}
                <mesh position={[0, 0.285, 0]}>
                  <cylinderGeometry args={[0.142, 0.06, 0.08, 14]} />
                  <meshStandardMaterial
                    color={color}
                    emissive={color}
                    emissiveIntensity={0.35}
                    roughness={0.15}
                    metalness={0.35}
                  />
                </mesh>
              </group>
            );
          })
        )
      )}
    </group>
  );
};

/** 5. SCULPTED TIERED BALUSTER CAKE & MACARON DESSERT STAND */
export const SculptedCakeStand3D: React.FC<{ color: string }> = ({ color }) => {
  const standGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.42, 0.0),
      new THREE.Vector2(0.38, 0.08),
      new THREE.Vector2(0.18, 0.16),
      new THREE.Vector2(0.07, 0.26),
      new THREE.Vector2(0.11, 0.44),
      new THREE.Vector2(0.065, 0.62),
      new THREE.Vector2(0.065, 1.28),
      new THREE.Vector2(0.12, 1.38),
      new THREE.Vector2(0.0, 1.44),
    ];
    return new THREE.LatheGeometry(pts, 24);
  }, []);

  return (
    <group>
      <mesh geometry={standGeo} castShadow>
        <meshStandardMaterial color={color} metalness={0.88} roughness={0.2} />
      </mesh>
      {/* Porcelain lower & upper scalloped trays with gold rims */}
      {[
        { y: 0.64, r: 0.74 },
        { y: 1.2, r: 0.52 },
      ].map((plate, pi) => (
        <group key={pi} position={[0, plate.y, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[plate.r, plate.r * 0.94, 0.06, 32]} />
            <meshStandardMaterial color="#faf7f2" roughness={0.2} metalness={0.05} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[plate.r, 0.022, 8, 32]} />
            <meshStandardMaterial color={color} metalness={0.88} roughness={0.2} />
          </mesh>
        </group>
      ))}
      {/* Sculpted French Macarons (2 shells + cream filling) on lower tier */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const a = (i / 8) * Math.PI * 2;
        const col = i % 3 === 0 ? '#f7b6d2' : i % 3 === 1 ? '#f5e1a4' : '#d8c5f0';
        return (
          <group key={`mac-${i}`} position={[Math.cos(a) * 0.52, 0.71, Math.sin(a) * 0.52]}>
            <mesh position={[0, 0.02, 0]} scale={[1, 0.45, 1]}>
              <sphereGeometry args={[0.1, 12, 8]} />
              <meshStandardMaterial color={col} roughness={0.42} />
            </mesh>
            <mesh position={[0, 0.055, 0]}>
              <cylinderGeometry args={[0.095, 0.095, 0.03, 12]} />
              <meshStandardMaterial color="#fffaf0" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.09, 0]} scale={[1, 0.45, 1]}>
              <sphereGeometry args={[0.1, 12, 8]} />
              <meshStandardMaterial color={col} roughness={0.42} />
            </mesh>
          </group>
        );
      })}
      {/* Piped Buttercream Cupcakes on upper tier */}
      {[0, 1, 2, 3, 4].map((i) => {
        const a = (i / 5) * Math.PI * 2 + 0.3;
        return (
          <group key={`cup-${i}`} position={[Math.cos(a) * 0.3, 1.24, Math.sin(a) * 0.3]}>
            <mesh position={[0, 0.06, 0]}>
              <cylinderGeometry args={[0.09, 0.065, 0.12, 12]} />
              <meshStandardMaterial color="#e8c87a" roughness={0.65} />
            </mesh>
            <mesh position={[0, 0.15, 0]}>
              <coneGeometry args={[0.095, 0.14, 14]} />
              <meshStandardMaterial color={i % 2 === 0 ? '#fff5f8' : '#f7bfd6'} roughness={0.45} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/** 6. LUXURY VICTORIAN CANDY / DESSERT CART (Scalloped Striped Awning, Molded Panels, 12-Spoke Wheels) */
export const SculptedDessertCart3D: React.FC<{ color: string }> = ({ color }) => {
  const awningScallops = [-1.5, -1.0, -0.5, 0, 0.5, 1.0, 1.5];

  return (
    <group>
      {/* Molded Cabinet Body */}
      <mesh position={[0, 1.55, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.2, 1.22, 1.65]} />
        <meshStandardMaterial color={color} roughness={0.48} />
      </mesh>
      {/* Raised Picture-Frame Front & Back Cabinet Molding */}
      {[-0.85, 0.85].map((px, i) => (
        <React.Fragment key={`mold-${i}`}>
          <mesh position={[px, 1.55, 0.85]}>
            <boxGeometry args={[1.18, 0.82, 0.06]} />
            <meshStandardMaterial color="#ffffff" roughness={0.4} />
          </mesh>
          <mesh position={[px, 1.55, 0.88]}>
            <boxGeometry args={[1.02, 0.66, 0.04]} />
            <meshStandardMaterial color={color} roughness={0.5} />
          </mesh>
        </React.Fragment>
      ))}
      {/* Marble Countertop with Gold Trim */}
      <mesh position={[0, 2.22, 0]} castShadow>
        <boxGeometry args={[3.48, 0.12, 1.88]} />
        <meshStandardMaterial color="#fcfaf6" roughness={0.22} metalness={0.05} />
      </mesh>
      <mesh position={[0, 2.15, 0]}>
        <boxGeometry args={[3.52, 0.04, 1.92]} />
        <meshStandardMaterial color="#d4af37" metalness={0.86} roughness={0.22} />
      </mesh>

      {/* 4 Turned Gold Canopy Columns */}
      {[-1.54, 1.54].map((px) =>
        [-0.78, 0.78].map((pz) => (
          <group key={`cp-${px}-${pz}`} position={[px, 3.62, pz]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.042, 0.048, 2.8, 12]} />
              <meshStandardMaterial color="#d4af37" metalness={0.86} roughness={0.22} />
            </mesh>
            <mesh position={[0, -1.25, 0]}>
              <sphereGeometry args={[0.08, 10, 10]} />
              <meshStandardMaterial color="#d4af37" metalness={0.88} roughness={0.2} />
            </mesh>
          </group>
        ))
      )}

      {/* Pitched Striped Boutique Awning + Scalloped Valance Fringe */}
      <mesh position={[0, 5.18, -0.46]} rotation={[0.38, 0, 0]} castShadow>
        <boxGeometry args={[3.68, 0.08, 1.18]} />
        <meshStandardMaterial color={color} roughness={0.62} />
      </mesh>
      <mesh position={[0, 5.18, 0.46]} rotation={[-0.38, 0, 0]} castShadow>
        <boxGeometry args={[3.68, 0.08, 1.18]} />
        <meshStandardMaterial color={color} roughness={0.62} />
      </mesh>
      {/* Roof ridge gold bar */}
      <mesh position={[0, 5.42, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.04, 0.04, 3.74, 10]} />
        <meshStandardMaterial color="#d4af37" metalness={0.88} roughness={0.22} />
      </mesh>
      {/* Scalloped front & back awning valance */}
      {awningScallops.map((sx, i) => (
        <React.Fragment key={`val-${i}`}>
          <mesh position={[sx, 4.86, 0.98]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.25, 0.25, 0.06, 16, 1, false, 0, Math.PI]} />
            <meshStandardMaterial color={i % 2 === 0 ? color : '#ffffff'} roughness={0.62} />
          </mesh>
          <mesh position={[sx, 4.86, -0.98]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.25, 0.25, 0.06, 16, 1, false, 0, Math.PI]} />
            <meshStandardMaterial color={i % 2 === 0 ? color : '#ffffff'} roughness={0.62} />
          </mesh>
        </React.Fragment>
      ))}

      {/* Ornate 12-Spoke Victorian Wheels */}
      {[-0.9, 0.9].map((wz, wi) => (
        <group key={`wh-${wi}`} position={[-1.08, 0.78, wz]}>
          <mesh castShadow>
            <torusGeometry args={[0.74, 0.055, 12, 32]} />
            <meshStandardMaterial color="#d4af37" metalness={0.88} roughness={0.22} />
          </mesh>
          <mesh>
            <torusGeometry args={[0.56, 0.025, 8, 28]} />
            <meshStandardMaterial color="#d4af37" metalness={0.88} roughness={0.22} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.12, 0.12, 0.12, 16]} />
            <meshStandardMaterial color="#d4af37" metalness={0.88} roughness={0.22} />
          </mesh>
          {[0, 1, 2, 3, 4, 5].map((s) => (
            <mesh key={s} rotation={[0, 0, (s * Math.PI) / 6]}>
              <cylinderGeometry args={[0.018, 0.018, 1.44, 6]} />
              <meshStandardMaterial color="#d4af37" metalness={0.88} roughness={0.22} />
            </mesh>
          ))}
        </group>
      ))}
      {/* Turned right-side support legs + Curved Push Handle */}
      {[-0.7, 0.7].map((lz, i) => (
        <mesh key={`rl-${i}`} position={[1.32, 0.46, lz]} castShadow>
          <cylinderGeometry args={[0.055, 0.038, 0.94, 10]} />
          <meshStandardMaterial color="#d4af37" metalness={0.88} roughness={0.22} />
        </mesh>
      ))}
      <mesh position={[1.86, 2.35, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.038, 0.038, 1.46, 12]} />
        <meshStandardMaterial color="#d4af37" metalness={0.88} roughness={0.2} />
      </mesh>

      {/* Glass Apothecary Candy Jars on the Counter */}
      {[
        { x: -0.95, h: 0.62, fill: '#f7b6d2' },
        { x: 0, h: 0.78, fill: '#f5e1a4' },
        { x: 0.95, h: 0.56, fill: '#c8b6ff' },
      ].map((jar, ji) => (
        <group key={`jar-${ji}`} position={[jar.x, 2.28, 0]}>
          <mesh position={[0, jar.h / 2, 0]}>
            <cylinderGeometry args={[0.26, 0.24, jar.h, 18]} />
            <meshPhysicalMaterial color="#ffffff" transparent opacity={0.35} roughness={0.06} clearcoat={1} />
          </mesh>
          <mesh position={[0, jar.h * 0.36, 0]}>
            <cylinderGeometry args={[0.22, 0.2, jar.h * 0.65, 16]} />
            <meshStandardMaterial color={jar.fill} roughness={0.45} />
          </mesh>
          <mesh position={[0, jar.h + 0.08, 0]}>
            <sphereGeometry args={[0.09, 12, 10]} />
            <meshStandardMaterial color="#d4af37" metalness={0.88} roughness={0.2} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/** 7. WELCOME SIGN ON ORNATE GOLD EASEL WITH REAL CALLIGRAPHY & CORNER FLORALS */
export const SculptedWelcomeEasel3D: React.FC<{ color: string }> = ({ color }) => {
  const boardTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 768;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#faf7f1';
    ctx.fillRect(0, 0, 512, 768);

    // Subtle double gold arch inner border
    ctx.strokeStyle = '#c8a24b';
    ctx.lineWidth = 4;
    ctx.strokeRect(28, 36, 456, 696);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(38, 46, 436, 676);

    ctx.fillStyle = '#30271e';
    ctx.textAlign = 'center';
    ctx.font = 'italic 700 84px "Dancing Script", Georgia, serif';
    ctx.fillText('Welcome', 256, 330);

    ctx.fillStyle = '#8b6f32';
    ctx.font = '600 22px "Montserrat", sans-serif';
    ctx.fillText('TO OUR CELEBRATION', 256, 405);

    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(156, 448);
    ctx.lineTo(356, 448);
    ctx.stroke();

    ctx.fillStyle = '#5c4d3c';
    ctx.font = '600 26px "Cinzel", Georgia, serif';
    ctx.fillText('L U M O S   E V E N T S', 256, 500);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  return (
    <group>
      {/* Ornate Brushed-Gold A-Frame Easel */}
      <mesh position={[-0.68, 2.38, 0.2]} rotation={[0.14, 0, -0.14]} castShadow>
        <cylinderGeometry args={[0.045, 0.055, 4.9, 12]} />
        <meshStandardMaterial color={color} metalness={0.88} roughness={0.2} />
      </mesh>
      <mesh position={[0.68, 2.38, 0.2]} rotation={[0.14, 0, 0.14]} castShadow>
        <cylinderGeometry args={[0.045, 0.055, 4.9, 12]} />
        <meshStandardMaterial color={color} metalness={0.88} roughness={0.2} />
      </mesh>
      <mesh position={[0, 2.24, -0.82]} rotation={[-0.32, 0, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.055, 4.8, 12]} />
        <meshStandardMaterial color={color} metalness={0.88} roughness={0.2} />
      </mesh>
      {/* Top Crown Finial */}
      <mesh position={[0, 4.82, -0.12]}>
        <sphereGeometry args={[0.12, 14, 12]} />
        <meshStandardMaterial color={color} metalness={0.9} roughness={0.18} />
      </mesh>
      {/* Shelf bar */}
      <mesh position={[0, 1.56, 0.36]}>
        <boxGeometry args={[2.0, 0.09, 0.18]} />
        <meshStandardMaterial color={color} metalness={0.88} roughness={0.2} />
      </mesh>

      {/* Frosted Arch Welcome Board with Typography */}
      <group position={[0, 2.86, 0.18]} rotation={[-0.14, 0, 0]}>
        <mesh castShadow>
          <boxGeometry args={[1.82, 2.55, 0.06]} />
          <meshStandardMaterial map={boardTex} roughness={0.3} />
        </mesh>
        {/* Corner floral spray */}
        <LeafSprig3D position={[-0.78, 1.15, 0.06]} rotation={[0.2, 0.2, 0.6]} scale={0.95} />
        <SculptedRose3D position={[-0.76, 1.18, 0.12]} rotation={[1.2, 0, 0]} scale={0.85} color="#f5b8cd" />
        <SculptedRose3D position={[-0.55, 1.24, 0.1]} rotation={[1.2, 0, 0]} scale={0.68} color="#ffffff" />
      </group>
    </group>
  );
};

/** 8. SCULPTED PLUSH TEDDY BEAR WITH CHEEKS, PAW BEANS & 3D SATIN BOW */
export const SculptedTeddyBear3D: React.FC<{ color: string }> = ({ color }) => (
  <group>
    {/* Plump seated velvet torso */}
    <mesh position={[0, 1.02, 0]} scale={[1.02, 1.14, 0.94]} castShadow>
      <sphereGeometry args={[0.92, 28, 22]} />
      <meshStandardMaterial color={color} roughness={0.96} />
    </mesh>
    {/* Cream belly patch */}
    <mesh position={[0, 0.98, 0.72]} scale={[0.72, 0.85, 0.34]}>
      <sphereGeometry args={[0.74, 20, 16]} />
      <meshStandardMaterial color="#f6ecdf" roughness={0.95} />
    </mesh>
    {/* Head + Soft Rounded Cheeks */}
    <mesh position={[0, 2.36, 0.08]} scale={[1.04, 0.98, 0.98]} castShadow>
      <sphereGeometry args={[0.74, 28, 22]} />
      <meshStandardMaterial color={color} roughness={0.96} />
    </mesh>
    {[-0.36, 0.36].map((cx, i) => (
      <mesh key={`chk-${i}`} position={[cx, 2.22, 0.56]} scale={[0.85, 0.72, 0.6]}>
        <sphereGeometry args={[0.3, 16, 12]} />
        <meshStandardMaterial color={color} roughness={0.96} />
      </mesh>
    ))}
    {/* Snout + Glossy Nose + Cute Eyes with White Catchlights */}
    <mesh position={[0, 2.22, 0.72]} scale={[1.06, 0.82, 0.75]}>
      <sphereGeometry args={[0.28, 18, 14]} />
      <meshStandardMaterial color="#f6ecdf" roughness={0.92} />
    </mesh>
    <mesh position={[0, 2.31, 0.94]} scale={[1.25, 0.85, 0.75]}>
      <sphereGeometry args={[0.095, 14, 12]} />
      <meshStandardMaterial color="#2a1c14" roughness={0.22} />
    </mesh>
    {[-0.25, 0.25].map((ex, i) => (
      <group key={`eye-${i}`} position={[ex, 2.52, 0.68]}>
        <mesh>
          <sphereGeometry args={[0.072, 14, 12]} />
          <meshStandardMaterial color="#14100d" roughness={0.12} metalness={0.15} />
        </mesh>
        <mesh position={[0.022, 0.024, 0.056]}>
          <sphereGeometry args={[0.018, 8, 8]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      </group>
    ))}
    {/* Ears with recessed cream inner ear */}
    {[-0.56, 0.56].map((ex, i) => (
      <group key={`ear-${i}`} position={[ex, 2.94, 0.04]}>
        <mesh castShadow>
          <sphereGeometry args={[0.27, 18, 14]} />
          <meshStandardMaterial color={color} roughness={0.96} />
        </mesh>
        <mesh position={[0, 0, 0.14]} scale={[0.68, 0.68, 0.45]}>
          <sphereGeometry args={[0.22, 14, 10]} />
          <meshStandardMaterial color="#f6ecdf" roughness={0.94} />
        </mesh>
      </group>
    ))}
    {/* Seated Outstretched Legs + Stitched Paw Pads & Toe Beans */}
    {[-0.6, 0.6].map((lx, i) => (
      <group key={`leg-${i}`} position={[lx, 0.42, 0.78]} rotation={[0.18, lx > 0 ? -0.34 : 0.34, 0]}>
        <mesh scale={[0.86, 0.78, 1.38]} castShadow>
          <sphereGeometry args={[0.42, 18, 14]} />
          <meshStandardMaterial color={color} roughness={0.96} />
        </mesh>
        {/* Main paw pad + 3 toe beans */}
        <mesh position={[0, -0.05, 0.56]} scale={[0.62, 0.55, 0.15]}>
          <sphereGeometry args={[0.3, 14, 10]} />
          <meshStandardMaterial color="#f6ecdf" roughness={0.92} />
        </mesh>
        {[-0.14, 0, 0.14].map((tx, ti) => (
          <mesh key={ti} position={[tx, 0.15 + (ti === 1 ? 0.03 : 0), 0.55]} scale={[0.5, 0.6, 0.18]}>
            <sphereGeometry args={[0.13, 10, 8]} />
            <meshStandardMaterial color="#f6ecdf" roughness={0.92} />
          </mesh>
        ))}
      </group>
    ))}
    {/* Curved Arms */}
    {[-0.86, 0.86].map((ax, i) => (
      <mesh
        key={`arm-${i}`}
        position={[ax, 1.46, 0.28]}
        rotation={[0.35, 0, ax > 0 ? -0.45 : 0.45]}
        scale={[0.72, 1.28, 0.72]}
        castShadow
      >
        <sphereGeometry args={[0.34, 16, 12]} />
        <meshStandardMaterial color={color} roughness={0.96} />
      </mesh>
    ))}
    {/* Sculpted 3D Satin Bow Tie */}
    <group position={[0, 1.76, 0.66]}>
      <mesh>
        <sphereGeometry args={[0.09, 12, 10]} />
        <meshStandardMaterial color="#d4af37" roughness={0.32} metalness={0.35} />
      </mesh>
      {[-0.22, 0.22].map((bx, i) => (
        <mesh key={i} position={[bx, 0, -0.02]} rotation={[0, 0, bx > 0 ? -0.18 : 0.18]} scale={[1.3, 0.85, 0.42]}>
          <sphereGeometry args={[0.16, 14, 10]} />
          <meshStandardMaterial color="#d4af37" roughness={0.32} metalness={0.35} />
        </mesh>
      ))}
    </group>
  </group>
);

/** 9. LUSH FLOOR FLORAL MEADOW RUNNER (Real Multi-Petal 3D Roses & Arching Greenery!) */
export const SculptedFloralMeadow3D: React.FC<{ color: string }> = ({ color }) => (
  <group>
    {/* Low dark moss bed hidden beneath leaves */}
    <mesh position={[0, 0.14, 0]} scale={[1.85, 0.25, 0.65]} receiveShadow>
      <sphereGeometry args={[1.0, 18, 10]} />
      <meshStandardMaterial color="#1d4722" roughness={0.95} />
    </mesh>
    {/* Arching eucalyptus & ruscus greenery sprays */}
    {[
      [-1.45, 0.22, 0.18, 0.2, -0.4],
      [-0.95, 0.28, -0.22, -0.15, -2.5],
      [-0.4, 0.3, 0.28, 0.25, 0.1],
      [0.2, 0.32, -0.25, -0.2, 2.9],
      [0.8, 0.28, 0.26, 0.2, 0.5],
      [1.4, 0.22, -0.15, -0.15, 2.2],
      [-1.65, 0.18, -0.05, 0.3, -1.4],
      [1.65, 0.18, 0.05, 0.3, 1.4],
    ].map(([lx, ly, lz, rx, ry], i) => (
      <LeafSprig3D
        key={`ml-${i}`}
        position={[lx, ly, lz]}
        rotation={[rx, ry, 0]}
        scale={1.55}
      />
    ))}
    {/* Abundant 3D Multi-Petal Roses nestled across the runner */}
    {[
      [-1.38, 0.42, 0.12, 1.15, color],
      [-0.95, 0.58, -0.06, 1.35, '#ffffff'],
      [-0.48, 0.68, 0.18, 1.45, color],
      [0.02, 0.76, -0.04, 1.55, '#fff5eb'],
      [0.52, 0.66, 0.18, 1.4, color],
      [0.98, 0.56, -0.08, 1.3, '#ffffff'],
      [1.4, 0.4, 0.1, 1.15, color],
      [-0.72, 0.44, 0.36, 1.1, '#fff5eb'],
      [0.26, 0.48, 0.38, 1.15, '#ffffff'],
      [0.8, 0.42, 0.34, 1.05, color],
      [-0.18, 0.52, -0.34, 1.15, color],
      [0.4, 0.48, -0.32, 1.1, '#fff5eb'],
    ].map(([rx, ry, rz, sc, col], i) => (
      <SculptedRose3D
        key={`mr-${i}`}
        position={[rx as number, ry as number, rz as number]}
        rotation={[(i % 3 - 1) * 0.22, i * 0.8, 0]}
        scale={sc as number}
        color={col as string}
      />
    ))}
  </group>
);

/** 10. STAGGERED GLASS HURRICANE PILLAR CANDLE CLUSTER WITH TEARDROP FLAMES */
export const SculptedCandleCluster3D: React.FC<{ color: string }> = ({ color }) => {
  const candles = [
    { x: -0.52, z: 0.16, h: 1.65, r: 0.22 },
    { x: 0.0, z: -0.22, h: 2.15, r: 0.25 },
    { x: 0.54, z: 0.14, h: 1.32, r: 0.21 },
    { x: -0.18, z: 0.36, h: 1.05, r: 0.18 },
    { x: 0.32, z: -0.28, h: 1.78, r: 0.2 },
  ];

  return (
    <group>
      {/* Brushed Gold Mirror Tray */}
      <mesh position={[0, 0.03, 0.02]} receiveShadow>
        <cylinderGeometry args={[0.92, 0.94, 0.06, 32]} />
        <meshStandardMaterial color="#d4af37" metalness={0.88} roughness={0.18} />
      </mesh>
      {candles.map((c, i) => (
        <group key={i} position={[c.x, 0.06, c.z]}>
          {/* Crystal hurricane glass + polished top rim */}
          <mesh position={[0, c.h / 2, 0]}>
            <cylinderGeometry args={[c.r, c.r, c.h, 22, 1, true]} />
            <meshPhysicalMaterial
              color="#ffffff"
              transparent
              opacity={0.26}
              roughness={0.05}
              clearcoat={1}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[0, c.h, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[c.r, 0.012, 6, 22]} />
            <meshPhysicalMaterial color="#ffffff" transparent opacity={0.55} roughness={0.08} />
          </mesh>
          {/* Ivory wax pillar */}
          <mesh position={[0, c.h * 0.34, 0]} castShadow>
            <cylinderGeometry args={[c.r * 0.68, c.r * 0.68, c.h * 0.68, 18]} />
            <meshStandardMaterial color={color} roughness={0.58} />
          </mesh>
          {/* Teardrop 2-layer glowing candle flame */}
          <mesh position={[0, c.h * 0.72, 0]} scale={[0.7, 1.55, 0.7]}>
            <sphereGeometry args={[0.068, 10, 10]} />
            <meshStandardMaterial
              color="#fffbe6"
              emissive="#ffaa2b"
              emissiveIntensity={3.6}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}
      <pointLight position={[0, 1.9, 0]} color="#ffc266" intensity={4.8} distance={8} decay={2} />
    </group>
  );
};

/** 11. ARCHITECTURAL MOROCCAN HEXAGONAL DOME GOLD LANTERN PAIR */
export const SculptedLanternSet3D: React.FC<{ color: string }> = ({ color }) => {
  const domeGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.42, 0.0),
      new THREE.Vector2(0.38, 0.14),
      new THREE.Vector2(0.24, 0.28),
      new THREE.Vector2(0.08, 0.42),
      new THREE.Vector2(0.0, 0.5),
    ];
    return new THREE.LatheGeometry(pts, 6);
  }, []);

  return (
    <group>
      {[
        { x: -0.48, z: 0.14, h: 2.05, sc: 1.0 },
        { x: 0.5, z: -0.14, h: 1.48, sc: 0.82 },
      ].map((l, i) => (
        <group key={i} position={[l.x, 0, l.z]} scale={[l.sc, 1, l.sc]}>
          {/* Hexagonal base & crown collar */}
          <mesh position={[0, 0.08, 0]} castShadow>
            <cylinderGeometry args={[0.45, 0.48, 0.16, 6]} />
            <meshStandardMaterial color={color} metalness={0.88} roughness={0.22} />
          </mesh>
          <mesh position={[0, l.h, 0]} castShadow>
            <cylinderGeometry args={[0.44, 0.46, 0.12, 6]} />
            <meshStandardMaterial color={color} metalness={0.88} roughness={0.22} />
          </mesh>
          {/* Ogee Moroccan Dome + Top Ring */}
          <mesh geometry={domeGeo} position={[0, l.h + 0.06, 0]} castShadow>
            <meshStandardMaterial color={color} metalness={0.88} roughness={0.22} />
          </mesh>
          <mesh position={[0, l.h + 0.62, 0]}>
            <torusGeometry args={[0.1, 0.022, 8, 16]} />
            <meshStandardMaterial color={color} metalness={0.88} roughness={0.2} />
          </mesh>
          {/* 6 Slender Hexagonal Brass Mullions */}
          {[0, 1, 2, 3, 4, 5].map((m) => {
            const a = (m / 6) * Math.PI * 2;
            return (
              <mesh key={m} position={[Math.cos(a) * 0.41, l.h / 2, Math.sin(a) * 0.41]}>
                <cylinderGeometry args={[0.022, 0.022, l.h, 6]} />
                <meshStandardMaterial color={color} metalness={0.88} roughness={0.22} />
              </mesh>
            );
          })}
          {/* Inner glowing pillar candle */}
          <mesh position={[0, l.h * 0.34, 0]}>
            <cylinderGeometry args={[0.14, 0.14, l.h * 0.52, 16]} />
            <meshStandardMaterial color="#fff5df" roughness={0.6} />
          </mesh>
          <mesh position={[0, l.h * 0.66, 0]} scale={[0.72, 1.5, 0.72]}>
            <sphereGeometry args={[0.075, 10, 10]} />
            <meshStandardMaterial
              color="#fffbe6"
              emissive="#ffb43b"
              emissiveIntensity={3.5}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/** 12. ICONIC BOHO WOVEN RATTAN PEACOCK THRONE CHAIR (Radiating Spokes + Braided Loops!) */
export const SculptedPeacockChair3D: React.FC<{ color: string }> = ({ color }) => {
  const baseGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(1.02, 0.0),
      new THREE.Vector2(0.86, 0.38),
      new THREE.Vector2(0.68, 0.78),
      new THREE.Vector2(0.82, 1.15),
      new THREE.Vector2(0.98, 1.48),
    ];
    return new THREE.LatheGeometry(pts, 28);
  }, []);

  const fanSpokes = Array.from({ length: 17 }).map((_, i) => -1.35 + (i / 16) * 2.7);
  const scallopLoops = Array.from({ length: 11 }).map((_, i) => -1.25 + (i / 10) * 2.5);

  return (
    <group>
      {/* Hourglass woven rattan pedestal */}
      <mesh geometry={baseGeo} castShadow>
        <meshStandardMaterial color={color} roughness={0.82} />
      </mesh>
      {/* Braided horizontal rattan accent rings */}
      {[0.06, 0.78, 1.46].map((ry, i) => (
        <mesh key={i} position={[0, ry, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[i === 1 ? 0.69 : 0.99, 0.045, 8, 32]} />
          <meshStandardMaterial color={color} roughness={0.78} />
        </mesh>
      ))}

      {/* Plush Tufted Linen Cushion */}
      <mesh position={[0, 1.62, 0]} scale={[1, 0.28, 1]} castShadow>
        <sphereGeometry args={[0.98, 24, 16]} />
        <meshStandardMaterial color="#f8f3ea" roughness={0.9} />
      </mesh>

      {/* Open-Work Radiating Peacock Fan Backrest */}
      <group position={[0, 2.55, -0.78]}>
        {/* Outer & Inner Braided Oval Halos */}
        <mesh scale={[1.0, 1.24, 1.0]} castShadow>
          <torusGeometry args={[1.68, 0.065, 10, 42]} />
          <meshStandardMaterial color={color} roughness={0.78} />
        </mesh>
        <mesh scale={[1.0, 1.24, 1.0]}>
          <torusGeometry args={[1.18, 0.04, 8, 36]} />
          <meshStandardMaterial color={color} roughness={0.8} />
        </mesh>
        <mesh scale={[1.0, 1.24, 1.0]}>
          <torusGeometry args={[0.65, 0.035, 8, 28]} />
          <meshStandardMaterial color={color} roughness={0.8} />
        </mesh>
        {/* 17 Radiating Rattan Fan Spokes */}
        {fanSpokes.map((ang, i) => (
          <mesh
            key={`sp-${i}`}
            position={[Math.sin(ang) * 0.82, Math.cos(ang) * 1.0, 0]}
            rotation={[0, 0, -ang]}
          >
            <cylinderGeometry args={[0.02, 0.022, 1.95, 6]} />
            <meshStandardMaterial color={color} roughness={0.82} />
          </mesh>
        ))}
        {/* Decorative Scalloped Woven Loops around outer rim */}
        {scallopLoops.map((ang, i) => (
          <mesh
            key={`lp-${i}`}
            position={[Math.sin(ang) * 1.44, Math.cos(ang) * 1.78, 0]}
            rotation={[0, 0, -ang]}
          >
            <torusGeometry args={[0.2, 0.025, 6, 16]} />
            <meshStandardMaterial color={color} roughness={0.78} />
          </mesh>
        ))}
      </group>

      {/* Curved Rattan Scroll Armrests */}
      {[-0.96, 0.96].map((ax, i) => (
        <mesh key={i} position={[ax, 2.02, -0.05]} rotation={[0.25, 0, ax > 0 ? -0.15 : 0.15]}>
          <torusGeometry args={[0.58, 0.055, 8, 20, Math.PI]} />
          <meshStandardMaterial color={color} roughness={0.78} />
        </mesh>
      ))}
    </group>
  );
};

/** 13. CLEAR ACRYLIC & GOLD FRAME PLINTH WITH FLOATING INTERNAL ROSES */
export const SculptedAcrylicPlinth3D: React.FC<{ color: string }> = ({ color }) => (
  <group>
    <mesh position={[0, 1.35, 0]}>
      <boxGeometry args={[1.44, 2.68, 1.44]} />
      <meshPhysicalMaterial
        color="#ffffff"
        transparent
        opacity={0.24}
        roughness={0.05}
        clearcoat={1}
        depthWrite={false}
      />
    </mesh>
    {/* Brushed Gold Frame Bars */}
    {[-0.72, 0.72].map((ex) =>
      [-0.72, 0.72].map((ez) => (
        <mesh key={`ap-${ex}-${ez}`} position={[ex, 1.35, ez]}>
          <boxGeometry args={[0.055, 2.72, 0.055]} />
          <meshStandardMaterial color={color} metalness={0.9} roughness={0.18} />
        </mesh>
      ))
    )}
    {[0.04, 2.7].map((ey, i) => (
      <mesh key={i} position={[0, ey, 0]}>
        <boxGeometry args={[1.5, 0.06, 1.5]} />
        <meshStandardMaterial color={color} metalness={0.9} roughness={0.18} />
      </mesh>
    ))}
    {/* Floating floral bouquet nestled inside the clear acrylic pedestal! */}
    <group position={[0, 0.85, 0]}>
      <LeafSprig3D position={[-0.25, 0.1, 0.15]} rotation={[0.3, -0.5, 0]} scale={1.1} />
      <LeafSprig3D position={[0.25, 0.15, -0.15]} rotation={[0.2, 2.4, 0]} scale={1.1} />
      <SculptedRose3D position={[0, 0.45, 0]} scale={1.25} color="#f5c2d4" />
      <SculptedRose3D position={[-0.28, 0.28, 0.24]} scale={1.05} color="#ffffff" />
      <SculptedRose3D position={[0.28, 0.32, -0.2]} scale={1.1} color="#fff3e6" />
      <SculptedRose3D position={[0.18, 0.22, 0.28]} scale={0.95} color="#f5c2d4" />
    </group>
  </group>
);

/** 14. TRUE TAPERED GLOWING CRESCENT MOON FLOOR LAMP WITH DANGLING STAR CHARMS */
export const SculptedCrescentLamp3D: React.FC<{ color: string }> = ({ color }) => {
  const crescentGeo = useMemo(() => {
    const s = new THREE.Shape();
    // Smooth tapered crescent moon silhouette with pointed tips
    s.moveTo(0.45, 1.55);
    s.bezierCurveTo(-1.15, 1.42, -1.65, -0.95, 0.25, -1.55);
    s.bezierCurveTo(-0.55, -0.85, -0.52, 0.72, 0.45, 1.55);
    const geo = new THREE.ExtrudeGeometry(s, {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.12,
      bevelSize: 0.08,
      bevelSegments: 4,
      curveSegments: 28,
    });
    geo.center();
    return geo;
  }, []);

  return (
    <group>
      {/* Marble + Gold Pedestal Base */}
      <mesh position={[0, 0.1, 0]} castShadow>
        <cylinderGeometry args={[0.72, 0.8, 0.2, 28]} />
        <meshStandardMaterial color="#f5f0e6" roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.22, 0]}>
        <cylinderGeometry args={[0.74, 0.74, 0.04, 28]} />
        <meshStandardMaterial color="#d4af37" metalness={0.88} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.65, 0]}>
        <cylinderGeometry args={[0.05, 0.07, 0.85, 12]} />
        <meshStandardMaterial color="#d4af37" metalness={0.88} roughness={0.2} />
      </mesh>
      {/* Tapered Glowing Crescent Moon */}
      <mesh geometry={crescentGeo} position={[0, 2.55, 0]} castShadow>
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={2.1}
          toneMapped={false}
        />
      </mesh>
      {/* 2 Tiny Gold Hanging Star Charms from upper moon tip */}
      {[
        { x: 0.68, len: 0.65 },
        { x: 0.35, len: 0.95 },
      ].map((st, i) => (
        <group key={i} position={[st.x, 3.85 - st.len / 2, 0]}>
          <mesh>
            <cylinderGeometry args={[0.008, 0.008, st.len, 6]} />
            <meshStandardMaterial color="#d4af37" metalness={0.88} roughness={0.2} />
          </mesh>
          <mesh position={[0, -st.len / 2 - 0.08, 0]}>
            <octahedronGeometry args={[0.11, 0]} />
            <meshStandardMaterial
              color="#ffe599"
              emissive="#ffd266"
              emissiveIntensity={1.8}
              metalness={0.8}
              roughness={0.2}
            />
          </mesh>
        </group>
      ))}
      <pointLight position={[0, 2.6, 0.7]} color={color} intensity={5.2} distance={9} decay={2} />
    </group>
  );
};

/** 15. MEDITERRANEAN RIBBED AMPHORA URN WITH FEATHERY PAMPAS GRASS PLUMES */
export const SculptedPampasVase3D: React.FC<{ color: string }> = ({ color }) => {
  const urnGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.32, 0.0),
      new THREE.Vector2(0.36, 0.25),
      new THREE.Vector2(0.54, 0.85),
      new THREE.Vector2(0.52, 1.35),
      new THREE.Vector2(0.3, 1.72),
      new THREE.Vector2(0.24, 1.98),
      new THREE.Vector2(0.32, 2.12),
      new THREE.Vector2(0.26, 2.14),
    ];
    return new THREE.LatheGeometry(pts, 28);
  }, []);

  const plumes: [number, number, number, number, number, number][] = [
    [0, 3.65, 0, 0.05, 0.04, 1.15],
    [-0.3, 3.38, 0.16, 0.18, 0.34, 1.05],
    [0.32, 3.42, -0.14, -0.16, -0.32, 1.08],
    [-0.16, 3.12, -0.26, -0.26, 0.22, 0.96],
    [0.2, 3.18, 0.26, 0.26, -0.24, 0.98],
    [-0.46, 2.95, -0.05, 0.05, 0.52, 0.88],
    [0.46, 2.98, 0.08, -0.08, -0.5, 0.9],
  ];

  return (
    <group>
      {/* Sculpted Ceramic Amphora Urn + Twin Handles */}
      <mesh geometry={urnGeo} castShadow>
        <meshStandardMaterial color="#efe8dc" roughness={0.68} />
      </mesh>
      {[-0.44, 0.44].map((hx, i) => (
        <mesh key={i} position={[hx, 1.55, 0]} rotation={[0, 0, hx > 0 ? -0.25 : 0.25]}>
          <torusGeometry args={[0.22, 0.036, 8, 18, Math.PI]} />
          <meshStandardMaterial color="#efe8dc" roughness={0.68} />
        </mesh>
      ))}
      {/* Layered Feathery Pampas Plumes */}
      {plumes.map(([px, py, pz, rx, rz, sc], i) => (
        <group key={i} position={[px, py, pz]} rotation={[rx, 0, rz]} scale={sc}>
          <mesh position={[0, -0.95, 0]}>
            <cylinderGeometry args={[0.014, 0.02, 1.8, 6]} />
            <meshStandardMaterial color="#bfa984" roughness={0.85} />
          </mesh>
          {/* Tapered stacked feathery plume tufts */}
          {[
            { y: -0.26, r: 0.22 },
            { y: -0.05, r: 0.25 },
            { y: 0.18, r: 0.21 },
            { y: 0.38, r: 0.15 },
            { y: 0.54, r: 0.08 },
          ].map((tuft, ti) => (
            <mesh key={ti} position={[0, tuft.y, 0]} scale={[0.72, 1.25, 0.72]} castShadow>
              <sphereGeometry args={[tuft.r, 12, 10]} />
              <meshStandardMaterial
                color={ti % 2 === 0 ? color : '#f4ead8'}
                roughness={0.98}
              />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
};
