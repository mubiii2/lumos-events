import React, { useMemo } from 'react';
import {
  useEventStore,
  TableStyle,
  LayoutPattern,
  ChairStyle,
} from '../store/useEventStore';

export function calculateSeatingMetrics(guestCount: number, tableStyle: TableStyle) {
  const seatsPerUnit =
    tableStyle === 'round-8'
      ? 8
      : tableStyle === 'round-10'
      ? 10
      : tableStyle === 'imperial-long'
      ? 10
      : tableStyle === 'cocktail-high'
      ? 4
      : 10; // theater row of 10

  const unitCount = Math.max(1, Math.ceil(guestCount / seatsPerUnit));
  const totalSeats =
    tableStyle === 'theater-rows' ? guestCount : unitCount * seatsPerUnit;

  return { seatsPerUnit, unitCount, totalSeats };
}

const CHAIR_STYLES: Record<
  ChairStyle,
  { color: string; metalness: number; roughness: number; opacity?: number }
> = {
  'gold-chiavari': { color: '#d4af37', metalness: 0.88, roughness: 0.24 },
  'black-velvet': { color: '#1b1a22', metalness: 0.12, roughness: 0.78 },
  'white-modern': { color: '#f2efe9', metalness: 0.1, roughness: 0.42 },
  'acrylic-ghost': { color: '#dce8f5', metalness: 0.1, roughness: 0.1, opacity: 0.45 },
};

const Chair3D: React.FC<{
  position: [number, number, number];
  rotationY: number;
  style: ChairStyle;
}> = ({ position, rotationY, style }) => {
  const mat = CHAIR_STYLES[style];
  const isGhost = style === 'acrylic-ghost';
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Seat */}
      <mesh position={[0, 1.45, 0]} castShadow>
        <boxGeometry args={[1.25, 0.16, 1.25]} />
        <meshStandardMaterial
          color={mat.color}
          metalness={mat.metalness}
          roughness={mat.roughness}
          transparent={isGhost}
          opacity={mat.opacity ?? 1}
        />
      </mesh>
      {/* Backrest */}
      <mesh position={[0, 2.25, -0.56]} castShadow>
        <boxGeometry args={[1.2, 1.5, 0.14]} />
        <meshStandardMaterial
          color={mat.color}
          metalness={mat.metalness}
          roughness={mat.roughness}
          transparent={isGhost}
          opacity={mat.opacity ?? 1}
        />
      </mesh>
      {/* 4 Legs */}
      {[
        [-0.52, -0.52],
        [0.52, -0.52],
        [-0.52, 0.52],
        [0.52, 0.52],
      ].map(([lx, lz], i) => (
        <mesh key={i} position={[lx, 0.72, lz]}>
          <boxGeometry args={[0.1, 1.44, 0.1]} />
          <meshStandardMaterial
            color={mat.color}
            metalness={mat.metalness}
            roughness={mat.roughness}
            transparent={isGhost}
            opacity={mat.opacity ?? 1}
          />
        </mesh>
      ))}
    </group>
  );
};

interface TablePlacement {
  x: number;
  z: number;
  rotY: number;
}

function generateTablePositions(
  count: number,
  pattern: LayoutPattern,
  spacingX: number,
  spacingZ: number,
  startZ: number
): TablePlacement[] {
  const result: TablePlacement[] = [];

  if (pattern === 'u-shape') {
    const sideCount = Math.max(1, Math.floor(count * 0.36));
    const backCount = Math.max(1, count - sideCount * 2);
    const halfSpan = Math.max(spacingX * 1.15, ((backCount - 1) * spacingX) / 2 + spacingX * 0.6);

    // Left arm
    for (let i = 0; i < sideCount; i++) {
      result.push({ x: -halfSpan, z: startZ + i * spacingZ, rotY: 0 });
    }
    // Right arm
    for (let i = 0; i < sideCount; i++) {
      result.push({ x: halfSpan, z: startZ + i * spacingZ, rotY: 0 });
    }
    // Back connecting row
    const backZ = startZ + sideCount * spacingZ;
    for (let i = 0; i < backCount; i++) {
      const x = (i - (backCount - 1) / 2) * spacingX;
      result.push({ x, z: backZ, rotY: 0 });
    }
    return result.slice(0, count);
  }

  if (pattern === 'center-aisle') {
    const colsPerSide = count <= 4 ? 1 : count <= 12 ? 2 : 3;
    const aisleGap = 5.5;
    let placed = 0;
    let row = 0;
    while (placed < count) {
      for (let side of [-1, 1]) {
        for (let c = 0; c < colsPerSide && placed < count; c++) {
          const x = side * (aisleGap / 2 + spacingX * 0.55 + c * spacingX);
          const z = startZ + row * spacingZ;
          result.push({ x, z, rotY: 0 });
          placed++;
        }
      }
      row++;
    }
    return result;
  }

  if (pattern === 'lounge-clusters') {
    const cols = Math.min(5, Math.max(2, Math.ceil(Math.sqrt(count * 1.35))));
    for (let i = 0; i < count; i++) {
      const row = Math.floor(i / cols);
      const col = i % cols;
      const itemsInRow = Math.min(cols, count - row * cols);
      const stagger = row % 2 === 1 ? spacingX * 0.35 : 0;
      const x = (col - (itemsInRow - 1) / 2) * spacingX + stagger;
      const z = startZ + row * (spacingZ * 0.92);
      result.push({ x, z, rotY: (i % 3 - 1) * 0.25 });
    }
    return result;
  }

  // banquet-grid or cabaret (staggered or clean grid)
  const cols = Math.min(5, Math.max(2, Math.ceil(Math.sqrt(count * 1.25))));
  for (let i = 0; i < count; i++) {
    const row = Math.floor(i / cols);
    const col = i % cols;
    const itemsInRow = Math.min(cols, count - row * cols);
    const x = (col - (itemsInRow - 1) / 2) * spacingX;
    const z = startZ + row * spacingZ;
    result.push({ x, z, rotY: 0 });
  }
  return result;
}

export const SeatingLayout3D: React.FC = () => {
  const seatingEnabled = useEventStore((s) => s.seatingEnabled);
  const seatingGapFt = useEventStore((s) => s.seatingGapFt);
  const guestCount = useEventStore((s) => s.guestCount);
  const tableStyle = useEventStore((s) => s.tableStyle);
  const layoutPattern = useEventStore((s) => s.layoutPattern);
  const linenColor = useEventStore((s) => s.linenColor);
  const chairStyle = useEventStore((s) => s.chairStyle);
  const centerpieces = useEventStore((s) => s.centerpieces);
  const stageDepth = useEventStore((s) => s.stageDepth);

  // Start seating with user-adjustable open gap in front of the stage (stage ends at -10 + stageDepth/2)
  const startZ = -10 + stageDepth / 2 + seatingGapFt;

  const { seatsPerUnit, unitCount } = useMemo(
    () => calculateSeatingMetrics(guestCount, tableStyle),
    [guestCount, tableStyle]
  );

  // Theater rows layout
  const theaterChairs = useMemo(() => {
    if (tableStyle !== 'theater-rows') return [];
    const perRow = guestCount <= 30 ? 8 : guestCount <= 80 ? 12 : 16;
    const aisleWidth = layoutPattern === 'center-aisle' ? 4.2 : 1.6;
    const chairs: { x: number; z: number }[] = [];
    for (let i = 0; i < guestCount; i++) {
      const row = Math.floor(i / perRow);
      const col = i % perRow;
      const half = perRow / 2;
      const sideOffset = col < half ? -aisleWidth / 2 : aisleWidth / 2;
      const x = (col - (perRow - 1) / 2) * 2.15 + sideOffset;
      const z = startZ - 1.5 + row * 3.1;
      chairs.push({ x, z });
    }
    return chairs;
  }, [tableStyle, guestCount, layoutPattern, startZ]);

  const placements = useMemo(() => {
    if (tableStyle === 'theater-rows') return [];
    const spacingX =
      tableStyle === 'cocktail-high'
        ? 6.5
        : tableStyle === 'imperial-long'
        ? 9.8
        : tableStyle === 'round-10'
        ? 10.6
        : 9.6;
    const spacingZ =
      tableStyle === 'cocktail-high'
        ? 6.2
        : tableStyle === 'imperial-long'
        ? 8.5
        : tableStyle === 'round-10'
        ? 10.4
        : 9.6;
    return generateTablePositions(unitCount, layoutPattern, spacingX, spacingZ, startZ);
  }, [unitCount, tableStyle, layoutPattern, startZ]);

  if (!seatingEnabled) return null;

  if (tableStyle === 'theater-rows') {
    return (
      <group>
        {theaterChairs.map((c, idx) => (
          <Chair3D
            key={idx}
            position={[c.x, 0, c.z]}
            rotationY={Math.PI}
            style={chairStyle}
          />
        ))}
      </group>
    );
  }

  return (
    <group>
      {placements.map((t, idx) => {
        // ROUND BANQUET TABLE (8 or 10)
        if (tableStyle === 'round-8' || tableStyle === 'round-10') {
          const tableR = tableStyle === 'round-10' ? 3.0 : 2.55;
          const chairOrbit = tableR + 1.15;
          // Cabaret leaves front arc open facing the stage!
          const isCabaret = layoutPattern === 'cabaret';
          const chairCount = isCabaret ? Math.max(5, seatsPerUnit - 2) : seatsPerUnit;

          return (
            <group key={idx} position={[t.x, 0, t.z]} rotation={[0, t.rotY, 0]}>
              {/* Draped table skirt */}
              <mesh position={[0, 1.25, 0]} castShadow receiveShadow>
                <cylinderGeometry args={[tableR, tableR + 0.12, 2.5, 28]} />
                <meshStandardMaterial color={linenColor} roughness={0.78} metalness={0.06} />
              </mesh>
              {/* Gold tabletop rim */}
              <mesh position={[0, 2.51, 0]}>
                <cylinderGeometry args={[tableR + 0.03, tableR + 0.03, 0.05, 28]} />
                <meshStandardMaterial color="#d4af37" metalness={0.85} roughness={0.25} />
              </mesh>
              {/* Glowing Candle + Floral Centerpiece */}
              {centerpieces && (
                <group position={[0, 2.54, 0]}>
                  <mesh position={[0, 0.35, 0]}>
                    <cylinderGeometry args={[0.14, 0.24, 0.7, 12]} />
                    <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.2} />
                  </mesh>
                  <mesh position={[0, 0.85, 0]}>
                    <sphereGeometry args={[0.38, 12, 10]} />
                    <meshStandardMaterial
                      color="#f8e6b8"
                      emissive="#f5c451"
                      emissiveIntensity={0.65}
                      roughness={0.5}
                    />
                  </mesh>
                </group>
              )}
              {/* Chairs arranged around table */}
              {Array.from({ length: chairCount }).map((_, ci) => {
                const angle = isCabaret
                  ? Math.PI * 0.18 + (ci / (chairCount - 1)) * (Math.PI * 1.64)
                  : (ci / chairCount) * Math.PI * 2;
                const cx = Math.cos(angle) * chairOrbit;
                const cz = Math.sin(angle) * chairOrbit;
                // Face inward toward table center
                const faceAngle = Math.atan2(-cx, -cz);
                return (
                  <Chair3D
                    key={ci}
                    position={[cx, 0, cz]}
                    rotationY={faceAngle}
                    style={chairStyle}
                  />
                );
              })}
            </group>
          );
        }

        // IMPERIAL LONG RECTANGULAR TABLE (10 guests)
        if (tableStyle === 'imperial-long') {
          const w = 7.4;
          const d = 3.1;
          return (
            <group key={idx} position={[t.x, 0, t.z]} rotation={[0, t.rotY, 0]}>
              <mesh position={[0, 1.25, 0]} castShadow receiveShadow>
                <boxGeometry args={[w, 2.5, d]} />
                <meshStandardMaterial color={linenColor} roughness={0.78} metalness={0.05} />
              </mesh>
              {/* Gold runner */}
              <mesh position={[0, 2.52, 0]}>
                <boxGeometry args={[w - 0.3, 0.04, 0.65]} />
                <meshStandardMaterial color="#d4af37" metalness={0.82} roughness={0.28} />
              </mesh>
              {centerpieces &&
                [-2.2, 0, 2.2].map((cx, ci) => (
                  <mesh key={ci} position={[cx, 2.82, 0]}>
                    <cylinderGeometry args={[0.14, 0.18, 0.55, 10]} />
                    <meshStandardMaterial
                      color="#fff2c2"
                      emissive="#f5c451"
                      emissiveIntensity={0.9}
                    />
                  </mesh>
                ))}
              {/* 5 chairs on each long side */}
              {[-2.6, -1.3, 0, 1.3, 2.6].map((cx, ci) => (
                <React.Fragment key={ci}>
                  <Chair3D position={[cx, 0, d / 2 + 1.0]} rotationY={Math.PI} style={chairStyle} />
                  <Chair3D position={[cx, 0, -(d / 2 + 1.0)]} rotationY={0} style={chairStyle} />
                </React.Fragment>
              ))}
            </group>
          );
        }

        // COCKTAIL HIGH-TOP TABLE (4 guests)
        return (
          <group key={idx} position={[t.x, 0, t.z]} rotation={[0, t.rotY, 0]}>
            {/* Tall cocktail pedestal */}
            <mesh position={[0, 1.75, 0]} castShadow>
              <cylinderGeometry args={[0.35, 0.95, 3.5, 20]} />
              <meshStandardMaterial color={linenColor} roughness={0.75} metalness={0.08} />
            </mesh>
            {/* Tabletop */}
            <mesh position={[0, 3.55, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[1.35, 1.35, 0.14, 24]} />
              <meshStandardMaterial color={linenColor} roughness={0.5} metalness={0.18} />
            </mesh>
            <mesh position={[0, 3.63, 0]}>
              <cylinderGeometry args={[1.37, 1.37, 0.04, 24]} />
              <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.2} />
            </mesh>
            {/* Glowing mini candle lamp */}
            {centerpieces && (
              <mesh position={[0, 3.92, 0]}>
                <cylinderGeometry args={[0.14, 0.16, 0.45, 12]} />
                <meshStandardMaterial
                  color="#fff0bd"
                  emissive="#f5c451"
                  emissiveIntensity={1.6}
                />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
};
