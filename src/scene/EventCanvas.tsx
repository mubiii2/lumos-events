import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Environment, Stars } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import {
  useEventStore,
  CameraPreset,
  VenueEnvironment,
  TimeOfDay,
} from '../store/useEventStore';
import { VenueStage } from './VenueStage';
import { BackCurtain3D } from './BackCurtain3D';
import { Backdrop3D } from './Backdrop3D';
import { BalloonGarland3D } from './BalloonGarland3D';
import { StageProps3D } from './StageProps3D';
import { SeatingLayout3D } from './SeatingLayout3D';

const CAMERA_TARGETS: Record<
  CameraPreset,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  hero: { pos: [14, 11.5, 14], target: [0, 3.5, -6] },
  'stage-closeup': { pos: [0, 5.0, 6.5], target: [0, 4.3, -11.2] },
  'guest-view': { pos: [0, 6.2, 25], target: [0, 4.0, -9] },
  'top-down': { pos: [0, 42, 6], target: [0, 0, 2] },
  'cinematic-orbit': { pos: [16, 10, 12], target: [0, 3.8, -8] },
};

const CameraRig: React.FC = () => {
  const cameraPreset = useEventStore((s) => s.cameraPreset);
  const cameraFocus = useEventStore((s) => s.cameraFocus);
  const cameraVersion = useEventStore((s) => s.cameraVersion);
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();

  const isTransitioning = useRef(false);
  const goalPos = useRef(new THREE.Vector3(...CAMERA_TARGETS.hero.pos));
  const goalTarget = useRef(new THREE.Vector3(...CAMERA_TARGETS.hero.target));

  useEffect(() => {
    const cfg = cameraFocus ?? CAMERA_TARGETS[cameraPreset];
    goalPos.current.set(...cfg.pos);
    goalTarget.current.set(...cfg.target);
    isTransitioning.current = true;
  }, [cameraPreset, cameraFocus, cameraVersion]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    if (isTransitioning.current) {
      const step = Math.min(1, delta * 4.4);
      camera.position.lerp(goalPos.current, step);
      controls.target.lerp(goalTarget.current, step);
      controls.update();

      if (
        camera.position.distanceTo(goalPos.current) < 0.12 &&
        controls.target.distanceTo(goalTarget.current) < 0.12
      ) {
        isTransitioning.current = false;
      }
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      autoRotate={cameraPreset === 'cinematic-orbit' && !cameraFocus}
      autoRotateSpeed={0.65}
      minDistance={4.5}
      maxDistance={62}
      maxPolarAngle={Math.PI / 2 - 0.04}
      onStart={() => {
        isTransitioning.current = false;
      }}
    />
  );
};

const LightingRig: React.FC<{ env: VenueEnvironment; time: TimeOfDay }> = ({ env, time }) => {
  const isDay = time === 'day';
  const isEvening = time === 'evening';
  const isNight = time === 'night';
  const isOutdoor = env === 'outdoor';

  return (
    <>
      {/* Realistic room/sky ambient fill (drives Day -> Evening -> Night naturally without changing wall paint!) */}
      <ambientLight
        intensity={isDay ? (isOutdoor ? 1.05 : 0.95) : isEvening ? 0.34 : 0.12}
        color={isEvening ? '#ffd09c' : isNight ? '#aebde0' : '#ffffff'}
      />

      {/* Primary Sun (Outdoor) or Room Overhead (Indoor) */}
      <directionalLight
        position={isEvening ? [-18, 12, 16] : [14, 24, 16]}
        intensity={isDay ? (isOutdoor ? 2.1 : 1.55) : isEvening ? (isOutdoor ? 1.35 : 0.78) : 0.28}
        color={isDay ? '#fffdf5' : isEvening ? '#ffb870' : '#b8c8f0'}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-34}
        shadow-camera-right={34}
        shadow-camera-top={34}
        shadow-camera-bottom={-34}
      />

      {/* Focused warm stage lights so the stage shines cleanly in Evening & Night */}
      <pointLight
        position={[-10, 10, -7]}
        intensity={isDay ? 2 : isEvening ? 14 : 22}
        distance={28}
        decay={1.9}
        color="#ffe2a8"
      />
      <pointLight
        position={[10, 10, -7]}
        intensity={isDay ? 2 : isEvening ? 14 : 22}
        distance={28}
        decay={1.9}
        color="#ffe2a8"
      />

      <Environment
        preset={
          isOutdoor
            ? isDay
              ? 'park'
              : isEvening
              ? 'sunset'
              : 'night'
            : isDay
            ? 'studio'
            : isEvening
            ? 'lobby'
            : 'night'
        }
        environmentIntensity={isDay ? 0.85 : isEvening ? 0.42 : 0.18}
      />

      {/* Starry night sky for Outdoor Evening (faint) & Night */}
      {isOutdoor && (isNight || isEvening) && (
        <Stars
          radius={95}
          depth={30}
          count={isNight ? 1500 : 380}
          factor={isNight ? 3.2 : 2.1}
          saturation={0.15}
          fade
          speed={0.35}
        />
      )}
    </>
  );
};

interface EventCanvasProps {
  canvasContainerRef: React.RefObject<HTMLDivElement | null>;
}

export const EventCanvas: React.FC<EventCanvasProps> = ({ canvasContainerRef }) => {
  const venueEnvironment = useEventStore((s) => s.venueEnvironment);
  const timeOfDay = useEventStore((s) => s.timeOfDay);

  return (
    <div ref={canvasContainerRef} className="w-full h-full relative">
      <Canvas
        shadows
        dpr={[1, 2]}
        gl={{ preserveDrawingBuffer: true, antialias: true, localClippingEnabled: true }}
        camera={{ position: CAMERA_TARGETS.hero.pos, fov: 44, near: 0.2, far: 520 }}
      >
        <LightingRig env={venueEnvironment} time={timeOfDay} />
        <VenueStage />
        <BackCurtain3D />
        <Backdrop3D />
        <BalloonGarland3D />
        <StageProps3D />
        <SeatingLayout3D />
        <CameraRig />
      </Canvas>
    </div>
  );
};
