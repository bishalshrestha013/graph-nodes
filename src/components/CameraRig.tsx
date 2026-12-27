import { OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import { Vector3 } from 'three';
import type { Position } from '../schema.ts';
import { CAMERA_EASE_SPEED, CAMERA_TARGET } from '../constants.ts';
import { toVector } from '../utils/geometry.ts';
import { prefersReducedMotion } from '../utils/motion.ts';

type CameraRigProps = { focusPosition: Position | null; isZoomEnabled: boolean };

/** Orbit, pan and zoom, plus an eased glide to whichever person was picked from a list. */
export const CameraRig = ({ focusPosition, isZoomEnabled }: CameraRigProps) => {
  const controls = useThree((state) => state.controls) as { target: Vector3 } | null;
  const goalRef = useRef<Vector3 | null>(null);

  useEffect(() => {
    goalRef.current = focusPosition && toVector(focusPosition);
  }, [focusPosition]);

  useFrame(({ camera }, delta) => {
    if (!goalRef.current || !controls) {
      return;
    }

    const easing = prefersReducedMotion() ? 1 : 1 - Math.exp(-CAMERA_EASE_SPEED * delta);
    const step = goalRef.current.clone().sub(controls.target).multiplyScalar(easing);
    controls.target.add(step);
    camera.position.add(step);

    if (controls.target.distanceTo(goalRef.current) < 0.01) {
      goalRef.current = null;
    }
  });

  return (
    <OrbitControls
      makeDefault
      target={CAMERA_TARGET as unknown as [number, number, number]}
      enableZoom={isZoomEnabled}
      minDistance={3}
      maxDistance={120}
      onStart={() => {
        goalRef.current = null;
      }}
    />
  );
};
