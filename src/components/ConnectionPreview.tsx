import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import { type Mesh, Raycaster, Vector3 } from 'three';
import type { Person } from '../schema.ts';
import { EDGE_BASE_RADIUS, SCENE_COLORS } from '../constants.ts';
import { alignBetween, toVector } from '../utils/geometry.ts';

type ConnectionPreviewProps = { source: Person; target?: Person };

/** The unsaved edge: ends at the target once chosen, and at the pointer until then. */
export const ConnectionPreview = ({ source, target }: ConnectionPreviewProps) => {
  const tubeRef = useRef<Mesh>(null);
  const raycasterRef = useRef(new Raycaster());

  useFrame(({ camera, pointer }) => {
    if (!tubeRef.current) {
      return;
    }

    const start = toVector(source);
    raycasterRef.current.setFromCamera(pointer, camera);
    const end = target
      ? toVector(target)
      : raycasterRef.current.ray.at(camera.position.distanceTo(start), new Vector3());
    alignBetween(tubeRef.current, start, end);
  });

  return (
    <mesh ref={tubeRef}>
      <cylinderGeometry args={[EDGE_BASE_RADIUS, EDGE_BASE_RADIUS, 1, 12]} />
      <meshBasicMaterial color={SCENE_COLORS.accent} transparent opacity={0.7} />
    </mesh>
  );
};
