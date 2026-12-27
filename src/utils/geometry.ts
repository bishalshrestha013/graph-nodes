import { type Object3D, Vector3 } from 'three';
import type { Position } from '../schema.ts';

const UP = new Vector3(0, 1, 0);

export const toVector = ({ x, y, z }: Position) => new Vector3(x, y, z);

const roundCoordinate = (value: number) => Math.round(value * 100) / 100;

export const toPosition = ({ x, y, z }: Vector3): Position => ({
  x: roundCoordinate(x),
  y: roundCoordinate(y),
  z: roundCoordinate(z),
});

/** Stretches a unit-height cylinder so it runs from start to end. */
export const alignBetween = (object: Object3D, start: Vector3, end: Vector3) => {
  const direction = end.clone().sub(start);
  object.position.lerpVectors(start, end, 0.5);
  object.scale.set(1, Math.max(direction.length(), 0.001), 1);
  object.quaternion.setFromUnitVectors(UP, direction.normalize());
};
