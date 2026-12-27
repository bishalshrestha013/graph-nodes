import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import { type Group, MathUtils, type Mesh, Raycaster, Vector3 } from 'three';
import type { Position } from '../schema.ts';
import {
  CAMERA_TARGET,
  PERSON_BASE_RADIUS,
  PLACEMENT_DEPTH_RANGE,
  PLACEMENT_SCROLL_SPEED,
  SCENE_COLORS,
} from '../constants.ts';
import { toPosition } from '../utils/geometry.ts';
import { SceneLabel } from './SceneLabel.tsx';

const ignoreRaycast = () => null;

/** Ghost person under the pointer. Scrolling pushes it away or pulls it closer; clicking places it. */
export const PlacementCursor = ({ onPlace }: { onPlace: (position: Position) => void }) => {
  const camera = useThree((state) => state.camera);
  const canvas = useThree((state) => state.gl.domElement);
  const controls = useThree((state) => state.controls) as { target: Vector3 } | null;
  const ghostRef = useRef<Group>(null);
  const dropLineRef = useRef<Mesh>(null);
  const readoutRef = useRef<HTMLSpanElement>(null);
  const raycasterRef = useRef(new Raycaster());
  const depthRef = useRef(camera.position.distanceTo(controls?.target ?? new Vector3(...CAMERA_TARGET)));

  useEffect(() => {
    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();
      depthRef.current = MathUtils.clamp(
        depthRef.current * Math.exp(-event.deltaY * PLACEMENT_SCROLL_SPEED),
        ...PLACEMENT_DEPTH_RANGE,
      );
    };
    canvas.addEventListener('wheel', handleWheel, { passive: false });

    return () => canvas.removeEventListener('wheel', handleWheel);
  }, [canvas]);

  useFrame(({ pointer }) => {
    const ghost = ghostRef.current;

    if (!ghost) {
      return;
    }

    raycasterRef.current.setFromCamera(pointer, camera);
    raycasterRef.current.ray.at(depthRef.current, ghost.position);

    if (dropLineRef.current) {
      dropLineRef.current.scale.y = Math.max(Math.abs(ghost.position.y), 0.001);
      dropLineRef.current.position.y = -ghost.position.y / 2;
    }

    if (readoutRef.current) {
      const { x, y, z } = ghost.position;
      readoutRef.current.textContent = `x ${x.toFixed(1)}  y ${y.toFixed(1)}  z ${z.toFixed(1)}`;
    }
  });

  return (
    <group
      ref={ghostRef}
      onPointerMissed={(event) => {
        if (event.type === 'click' && ghostRef.current) {
          onPlace(toPosition(ghostRef.current.position));
        }
      }}
    >
      <mesh raycast={ignoreRaycast}>
        <sphereGeometry args={[PERSON_BASE_RADIUS, 32, 24]} />
        <meshStandardMaterial color={SCENE_COLORS.accent} transparent opacity={0.55} />
      </mesh>
      <mesh ref={dropLineRef} raycast={ignoreRaycast}>
        <cylinderGeometry args={[0.025, 0.025, 1, 6]} />
        <meshBasicMaterial color={SCENE_COLORS.accent} />
      </mesh>
      <SceneLabel position={[0, 1.2, 0]} isOnTop>
        <span ref={readoutRef} className="placement-readout" />
      </SceneLabel>
    </group>
  );
};
