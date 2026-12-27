import { Line, useCursor } from '@react-three/drei';
import { type ThreeEvent, useThree } from '@react-three/fiber';
import { useRef, useState } from 'react';
import { Plane, Vector3 } from 'three';
import type { Person, Position } from '../schema.ts';
import {
  CLICK_TOLERANCE_PIXELS,
  DIMMED_OPACITY,
  MAX_COUNTED_CONNECTIONS,
  PERSON_BASE_RADIUS,
  PERSON_RADIUS_PER_CONNECTION,
  SCENE_COLORS,
} from '../constants.ts';
import type { Mode } from '../types.ts';
import { toPosition, toVector } from '../utils/geometry.ts';
import { SceneLabel } from './SceneLabel.tsx';

type PersonNodeProps = {
  person: Person;
  connectionCount: number;
  mode: Mode;
  isSelected: boolean;
  isDimmed: boolean;
  onClick: () => void;
  onMove: (position: Position) => void;
  onMoveEnd: (position: Position) => void;
};

type Drag = { plane: Plane; grabOffset: Vector3; startX: number; startY: number; position: Position | null };

export const PersonNode = ({
  person,
  connectionCount,
  mode,
  isSelected,
  isDimmed,
  onClick,
  onMove,
  onMoveEnd,
}: PersonNodeProps) => {
  const camera = useThree((state) => state.camera);
  const controls = useThree((state) => state.controls) as { enabled: boolean } | null;
  const dragRef = useRef<Drag | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const isInteractive = mode !== 'add';
  const radius =
    PERSON_BASE_RADIUS + Math.min(connectionCount, MAX_COUNTED_CONNECTIONS) * PERSON_RADIUS_PER_CONNECTION;
  useCursor(isHovered && isInteractive);

  const handlePointerDown = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();

    if (mode !== 'select' || event.button !== 0) {
      return;
    }

    // Drag across the plane that faces the camera, so any 3D position is reachable by orbiting first.
    const center = toVector(person);
    const plane = new Plane().setFromNormalAndCoplanarPoint(camera.getWorldDirection(new Vector3()), center);
    const grabPoint = event.ray.intersectPlane(plane, new Vector3()) ?? center;
    dragRef.current = {
      plane,
      grabOffset: center.sub(grabPoint),
      startX: event.clientX,
      startY: event.clientY,
      position: null,
    };
    (event.target as Element).setPointerCapture(event.pointerId);

    if (controls) {
      controls.enabled = false;
    }

    const endDrag = () => {
      window.removeEventListener('pointerup', endDrag);
      window.removeEventListener('pointercancel', endDrag);

      if (controls) {
        controls.enabled = true;
      }

      const finalPosition = dragRef.current?.position;
      dragRef.current = null;

      if (finalPosition) {
        onMoveEnd(finalPosition);
      }
    };
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
  };

  const handlePointerMove = (event: ThreeEvent<PointerEvent>) => {
    const drag = dragRef.current;

    if (!drag) {
      return;
    }

    event.stopPropagation();
    const distance = Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY);
    const point = event.ray.intersectPlane(drag.plane, new Vector3());

    if (!point || (!drag.position && distance <= CLICK_TOLERANCE_PIXELS)) {
      return;
    }

    drag.position = toPosition(point.add(drag.grabOffset));
    onMove(drag.position);
  };

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();

    if (event.delta <= CLICK_TOLERANCE_PIXELS) {
      onClick();
    }
  };

  return (
    <group position={[person.x, person.y, person.z]}>
      <mesh
        castShadow={!isDimmed}
        scale={isHovered && isInteractive ? 1.1 : 1}
        onPointerDown={isInteractive ? handlePointerDown : undefined}
        onPointerMove={isInteractive ? handlePointerMove : undefined}
        onClick={isInteractive ? handleClick : undefined}
        onPointerOver={(event) => {
          event.stopPropagation();
          setIsHovered(true);
        }}
        onPointerOut={() => setIsHovered(false)}
      >
        <sphereGeometry args={[radius, 48, 32]} />
        <meshPhysicalMaterial
          color={isSelected ? SCENE_COLORS.accent : SCENE_COLORS.person}
          roughness={0.35}
          clearcoat={1}
          clearcoatRoughness={0.15}
          transparent
          opacity={isDimmed ? DIMMED_OPACITY : 1}
          depthWrite={!isDimmed}
        />
      </mesh>
      {isSelected && (
        <Line
          points={[[0, 0, 0], [0, -person.y, 0]]}
          color={SCENE_COLORS.accent}
          lineWidth={1.5}
          dashed
          dashSize={0.25}
          gapSize={0.2}
        />
      )}
      <SceneLabel position={[0, -radius - 0.45, 0]}>
        <span className={`person-label ${isSelected ? 'is-selected' : ''} ${isDimmed ? 'is-dimmed' : ''}`}>
          {person.name}
        </span>
      </SceneLabel>
    </group>
  );
};
