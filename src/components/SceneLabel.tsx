import { Html } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { type ReactNode, useRef } from 'react';

type SceneLabelProps = { position: [number, number, number]; isOnTop?: boolean; children: ReactNode };

/** Text pinned to a 3D point. */
export const SceneLabel = ({ position, isOnTop = false, children }: SceneLabelProps) => {
  // Html's default parent changes just after mount, which blanks the first label; a fixed one avoids that.
  const canvas = useThree((state) => state.gl.domElement);
  const portalRef = useRef(canvas.parentElement!);

  return (
    <Html
      center
      portal={portalRef}
      position={position}
      zIndexRange={isOnTop ? [15, 11] : [10, 0]}
      className="scene-label-anchor"
    >
      {children}
    </Html>
  );
};
