import { useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { useLayoutEffect, type ReactNode } from 'react';
import type { Vec3 } from '../../simulation/campaignTypes';

interface MicroSceneProps {
  active: boolean;
  target: Vec3;
  children: ReactNode;
}

/** Frame once on a scene change. Orbit, zoom and pan then belong to the player. */
export default function MicroScene({ active, target, children }: MicroSceneProps) {
  const { camera, size } = useThree();
  const [x, y, z] = target;
  const distance = active ? 7 : Math.min(32, Math.max(14, 22 * size.height / size.width));
  useLayoutEffect(() => {
    camera.position.set(x, y + distance * 0.75, z + distance * 0.66);
    camera.lookAt(x, y, z);
  }, [camera, x, y, z, distance]);

  return <>
    <group visible={active}>{children}</group>
    <OrbitControls target={target} minDistance={3} maxDistance={34}
      minPolarAngle={0.12} maxPolarAngle={Math.PI / 2.15} />
  </>;
}
