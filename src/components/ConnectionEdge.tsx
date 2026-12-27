import { useCursor } from '@react-three/drei';
import { type ThreeEvent, useFrame } from '@react-three/fiber';
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { Mesh } from 'three';
import type { Connection, Person } from '../schema.ts';
import {
  CLICK_TOLERANCE_PIXELS,
  DIMMED_OPACITY,
  EDGE_BASE_RADIUS,
  EDGE_HIT_RADIUS,
  EDGE_RADIUS_PER_COMMUNICATION,
  MAX_COUNTED_COMMUNICATIONS,
  PULSE_SPEED,
  SCENE_COLORS,
} from '../constants.ts';
import type { Mode } from '../types.ts';
import { alignBetween, toVector } from '../utils/geometry.ts';
import { prefersReducedMotion } from '../utils/motion.ts';
import { SceneLabel } from './SceneLabel.tsx';

type ConnectionEdgeProps = {
  connection: Connection;
  source: Person;
  target: Person;
  communicationCount: number;
  mode: Mode;
  isHighlighted: boolean;
  isDimmed: boolean;
  onClick: () => void;
};

export const ConnectionEdge = ({
  connection,
  source,
  target,
  communicationCount,
  mode,
  isHighlighted,
  isDimmed,
  onClick,
}: ConnectionEdgeProps) => {
  const tubeRef = useRef<Mesh>(null);
  const pulseRef = useRef<Mesh>(null);
  const [isHovered, setIsHovered] = useState(false);
  const isInteractive = mode === 'select';
  const isEmphasized = isHighlighted || (isHovered && isInteractive);
  const start = useMemo(() => toVector(source), [source]);
  const end = useMemo(() => toVector(target), [target]);
  const radius =
    EDGE_BASE_RADIUS + Math.min(communicationCount, MAX_COUNTED_COMMUNICATIONS) * EDGE_RADIUS_PER_COMMUNICATION;
  useCursor(isHovered && isInteractive);

  useLayoutEffect(() => {
    if (tubeRef.current) {
      alignBetween(tubeRef.current, start, end);
    }
  }, [start, end]);

  // The pulse runs both ways because communication does.
  useFrame(({ clock }) => {
    pulseRef.current?.position.lerpVectors(start, end, (1 - Math.cos(clock.elapsedTime * PULSE_SPEED)) / 2);
  });

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();

    if (event.delta <= CLICK_TOLERANCE_PIXELS) {
      onClick();
    }
  };

  return (
    <>
      <mesh
        ref={tubeRef}
        castShadow={!isDimmed}
        onClick={isInteractive ? handleClick : undefined}
        onPointerOver={(event) => {
          event.stopPropagation();
          setIsHovered(true);
        }}
        onPointerOut={() => setIsHovered(false)}
      >
        <cylinderGeometry args={[radius, radius, 1, 16]} />
        <meshStandardMaterial
          color={SCENE_COLORS.connection}
          roughness={0.45}
          transparent
          opacity={isDimmed && !isHovered ? DIMMED_OPACITY : 1}
          depthWrite={!isDimmed}
        />
        {/* Thin tubes are hard to hit, so a wider invisible one catches the pointer. */}
        <mesh visible={false}>
          <cylinderGeometry args={[EDGE_HIT_RADIUS, EDGE_HIT_RADIUS, 1, 8]} />
        </mesh>
      </mesh>
      {isHighlighted && !prefersReducedMotion() && (
        <mesh ref={pulseRef}>
          <sphereGeometry args={[radius + 0.12, 20, 16]} />
          <meshStandardMaterial color={SCENE_COLORS.connection} emissive={SCENE_COLORS.connection} emissiveIntensity={0.5} />
        </mesh>
      )}
      {isEmphasized && connection.affiliation && (
        <SceneLabel position={start.clone().lerp(end, 0.5).toArray()} isOnTop>
          <span className="connection-label">
            {connection.affiliation}
          </span>
        </SceneLabel>
      )}
    </>
  );
};
