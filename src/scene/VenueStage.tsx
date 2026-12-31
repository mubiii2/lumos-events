import React, { useMemo } from 'react';
import * as THREE from 'three';
import { ContactShadows } from '@react-three/drei';
import {
  useEventStore,
  StageFinish,
  VenueEnvironment,
  TimeOfDay,
} from '../store/useEventStore';
import {
  getCarpetTexture,
  getGrassPBRMaps,
  getCheckeredVinylTexture,
} from './proceduralTextures';
import { OutdoorVenue3D } from './OutdoorVenue3D';

function getScenePalette(env: VenueEnvironment, time: TimeOfDay) {
  if (env === 'outdoor') {
    if (time === 'day') {
      return { bg: '#92c5eb', fog: '#cde3f3' };
    }
    if (time === 'evening') {
      return { bg: '#261d30', fog: '#5b3c49' };
    }
    return { bg: '#060a16', fog: '#0d162c' };
  }

  // Indoor room keeps the exact same architecture/paint; only sky/fog matches dimmed ambiance
  if (time === 'day') {
    return { bg: '#e8e3d9', fog: '#e8e3d9' };
  }
  if (time === 'evening') {
    return { bg: '#3b332c', fog: '#3b332c' };
  }
  return { bg: '#111116', fog: '#111116' };
}

function useStageMaterialConfig(finish: StageFinish): {
  color: string;
  roughness: number;
  metalness: number;
  trim: string;
  map: THREE.CanvasTexture | null;
  normalMap: THREE.CanvasTexture | null;
  bumpMap: THREE.CanvasTexture | null;
  roughnessMap: THREE.CanvasTexture | null;
  isCarpet: boolean;
} {
  return useMemo(() => {
    const emptyPBR = { normalMap: null, bumpMap: null, roughnessMap: null };
    switch (finish) {
      case 'red-carpet':
        return {
          ...emptyPBR,
          color: '#ffffff',
          roughness: 0.92,
          metalness: 0.02,
          trim: '#991b1b',
          map: getCarpetTexture('#a61c24', '#6b0f14', '#d43b42'),
          isCarpet: true,
        };
      case 'grass-carpet': {
        const grass = getGrassPBRMaps(8, 5);
        return {
          color: '#ffffff',
          roughness: 0.96,
          metalness: 0.0,
          trim: '#1f4f22',
          map: grass.map,
          normalMap: grass.normalMap,
          bumpMap: grass.bumpMap,
          roughnessMap: grass.roughnessMap,
          isCarpet: true,
        };
      }
      case 'white-carpet':
        return {
          ...emptyPBR,
          color: '#ffffff',
          roughness: 0.88,
          metalness: 0.02,
          trim: '#d4af37',
          map: getCarpetTexture('#f3f1ec', '#dcd7ce', '#ffffff'),
          isCarpet: true,
        };
      case 'green-carpet':
        return {
          ...emptyPBR,
          color: '#ffffff',
          roughness: 0.92,
          metalness: 0.02,
          trim: '#d4af37',
          map: getCarpetTexture('#0f5c3a', '#083a24', '#1e7e53'),
          isCarpet: true,
        };
      case 'black-carpet':
        return {
          ...emptyPBR,
          color: '#ffffff',
          roughness: 0.92,
          metalness: 0.03,
          trim: '#d4af37',
          map: getCarpetTexture('#16161c', '#09090d', '#2b2b36'),
          isCarpet: true,
        };
      case 'champagne-carpet':
        return {
          ...emptyPBR,
          color: '#ffffff',
          roughness: 0.9,
          metalness: 0.03,
          trim: '#c9a23b',
          map: getCarpetTexture('#dfd2ba', '#bfb095', '#f3ead8'),
          isCarpet: true,
        };
      case 'checkered-vinyl':
        return {
          ...emptyPBR,
          color: '#ffffff',
          roughness: 0.28,
          metalness: 0.1,
          trim: '#d4af37',
          map: getCheckeredVinylTexture(),
          isCarpet: false,
        };
      case 'glossy-white':
        return {
          ...emptyPBR,
          color: '#f4f2ee',
          roughness: 0.14,
          metalness: 0.12,
          trim: '#d4af37',
          map: null,
          isCarpet: false,
        };
      case 'warm-oak':
        return {
          ...emptyPBR,
          color: '#7b5537',
          roughness: 0.56,
          metalness: 0.06,
          trim: '#d4af37',
          map: null,
          isCarpet: false,
        };
      case 'glossy-black':
      default:
        return {
          ...emptyPBR,
          color: '#101016',
          roughness: 0.14,
          metalness: 0.36,
          trim: '#d4af37',
          map: null,
          isCarpet: false,
        };
    }
  }, [finish]);
}

export const VenueStage: React.FC = () => {
  const stageWidth = useEventStore((s) => s.stageWidth);
  const stageDepth = useEventStore((s) => s.stageDepth);
  const stageHeight = useEventStore((s) => s.stageHeight);
  const stageFinish = useEventStore((s) => s.stageFinish);
  const stageLedEdge = useEventStore((s) => s.stageLedEdge);
  const stageLedColor = useEventStore((s) => s.stageLedColor);
  const venueEnvironment = useEventStore((s) => s.venueEnvironment);
  const timeOfDay = useEventStore((s) => s.timeOfDay);
  const selectProp = useEventStore((s) => s.selectProp);

  const mat = useStageMaterialConfig(stageFinish);
  const palette = getScenePalette(venueEnvironment, timeOfDay);
  const outdoorGrass = useMemo(() => getGrassPBRMaps(26, 26), []);
  const grassNormalScale = useMemo(() => new THREE.Vector2(1.45, 1.45), []);

  const stageCenterZ = -10;
  const stairWidth = Math.min(4.5, stageWidth * 0.35);

  return (
    <group>
      <color attach="background" args={[palette.bg]} />
      <fog attach="fog" args={[palette.fog, venueEnvironment === 'outdoor' ? 56 : 48, 128]} />

      {/* ==================== FLOOR (CONSTANT MATERIAL — ONLY LIGHTING CHANGES!) ==================== */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 6]}
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
          selectProp(null);
        }}
      >
        <planeGeometry args={[140, 140]} />
        {venueEnvironment === 'outdoor' ? (
          <meshStandardMaterial
            key="outdoor-lawn"
            color="#a6c794"
            map={outdoorGrass.map}
            normalMap={outdoorGrass.normalMap}
            normalScale={grassNormalScale}
            bumpMap={outdoorGrass.bumpMap}
            bumpScale={0.09}
            roughnessMap={outdoorGrass.roughnessMap}
            roughness={0.96}
            metalness={0}
          />
        ) : (
          <meshStandardMaterial
            key="indoor-floor"
            color="#cfc7b8"
            roughness={0.44}
            metalness={0.08}
          />
        )}
      </mesh>

      {/* ==================== SIMPLE CLEAN INDOOR ROOM (CONSTANT WARM OFF-WHITE PAINT) ==================== */}
      {venueEnvironment === 'indoor' && (
        <group>
          <mesh position={[0, 12, stageCenterZ - stageDepth / 2 - 5]} receiveShadow>
            <boxGeometry args={[76, 24, 0.8]} />
            <meshStandardMaterial color="#e8e3d9" roughness={0.86} metalness={0.02} />
          </mesh>
          <mesh position={[-38, 12, 8]} receiveShadow>
            <boxGeometry args={[0.8, 24, 72]} />
            <meshStandardMaterial color="#e8e3d9" roughness={0.88} metalness={0.02} />
          </mesh>
          <mesh position={[38, 12, 8]} receiveShadow>
            <boxGeometry args={[0.8, 24, 72]} />
            <meshStandardMaterial color="#e8e3d9" roughness={0.88} metalness={0.02} />
          </mesh>
          <mesh position={[0, 0.25, stageCenterZ - stageDepth / 2 - 4.55]}>
            <boxGeometry args={[76, 0.5, 0.14]} />
            <meshStandardMaterial color="#d4ccc0" roughness={0.65} />
          </mesh>
        </group>
      )}

      {/* ==================== LUXURY OUTDOOR ESTATE GARDEN VENUE ==================== */}
      {venueEnvironment === 'outdoor' && (
        <OutdoorVenue3D
          timeOfDay={timeOfDay}
          stageWidth={stageWidth}
          stageDepth={stageDepth}
        />
      )}

      {/* ==================== CUSTOMIZABLE STAGE + CARPET ==================== */}
      <group position={[0, 0, stageCenterZ]}>
        <mesh
          position={[0, stageHeight / 2, 0]}
          castShadow
          receiveShadow
          onClick={(e) => {
            e.stopPropagation();
            selectProp(null);
          }}
        >
          <boxGeometry args={[stageWidth, stageHeight, stageDepth]} />
          <meshStandardMaterial
            key={stageFinish}
            color={mat.color}
            map={mat.map}
            normalMap={mat.normalMap}
            normalScale={grassNormalScale}
            bumpMap={mat.bumpMap}
            bumpScale={0.08}
            roughnessMap={mat.roughnessMap}
            roughness={mat.roughness}
            metalness={mat.metalness}
          />
        </mesh>

        {mat.isCarpet && (
          <mesh position={[0, stageHeight + 0.025, 0]} receiveShadow>
            <boxGeometry args={[stageWidth + 0.06, 0.05, stageDepth + 0.06]} />
            <meshStandardMaterial
              key={`pad-${stageFinish}`}
              color={mat.color}
              map={mat.map}
              normalMap={mat.normalMap}
              normalScale={grassNormalScale}
              bumpMap={mat.bumpMap}
              bumpScale={0.08}
              roughnessMap={mat.roughnessMap}
              roughness={mat.roughness}
              metalness={0}
            />
          </mesh>
        )}

        {!mat.isCarpet && (
          <mesh position={[0, stageHeight - 0.04, stageDepth / 2 + 0.02]}>
            <boxGeometry args={[stageWidth + 0.08, 0.09, 0.06]} />
            <meshStandardMaterial color={mat.trim} metalness={0.85} roughness={0.22} />
          </mesh>
        )}

        {stageLedEdge && (
          <group>
            <mesh position={[0, 0.08, stageDepth / 2 + 0.05]}>
              <boxGeometry args={[stageWidth + 0.1, 0.1, 0.07]} />
              <meshStandardMaterial
                color={stageLedColor}
                emissive={stageLedColor}
                emissiveIntensity={2.2}
                toneMapped={false}
              />
            </mesh>
            <mesh position={[-stageWidth / 2 - 0.05, 0.08, 0]}>
              <boxGeometry args={[0.07, 0.1, stageDepth + 0.1]} />
              <meshStandardMaterial
                color={stageLedColor}
                emissive={stageLedColor}
                emissiveIntensity={2.2}
                toneMapped={false}
              />
            </mesh>
            <mesh position={[stageWidth / 2 + 0.05, 0.08, 0]}>
              <boxGeometry args={[0.07, 0.1, stageDepth + 0.1]} />
              <meshStandardMaterial
                color={stageLedColor}
                emissive={stageLedColor}
                emissiveIntensity={2.2}
                toneMapped={false}
              />
            </mesh>
          </group>
        )}

        {stageHeight >= 0.9 && (
          <group position={[0, 0, stageDepth / 2 + 0.65]}>
            <mesh position={[0, stageHeight * 0.28, 0]} castShadow receiveShadow>
              <boxGeometry args={[stairWidth, stageHeight * 0.56, 1.25]} />
              <meshStandardMaterial
                key={`step-${stageFinish}`}
                color={mat.color}
                map={mat.map}
                normalMap={mat.normalMap}
                normalScale={grassNormalScale}
                bumpMap={mat.bumpMap}
                bumpScale={0.08}
                roughnessMap={mat.roughnessMap}
                roughness={mat.roughness}
                metalness={mat.metalness}
              />
            </mesh>
            {stageLedEdge && (
              <mesh position={[0, stageHeight * 0.56 - 0.04, 0.64]}>
                <boxGeometry args={[stairWidth, 0.06, 0.05]} />
                <meshStandardMaterial
                  color={stageLedColor}
                  emissive={stageLedColor}
                  emissiveIntensity={1.8}
                  toneMapped={false}
                />
              </mesh>
            )}
          </group>
        )}
      </group>

      <ContactShadows position={[0, 0.02, 2]} opacity={0.45} scale={65} blur={2.2} far={18} />
    </group>
  );
};
