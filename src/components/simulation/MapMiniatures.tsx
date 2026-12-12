import { useLayoutEffect, useMemo, useRef } from 'react';
import { InstancedMesh, Matrix4 } from 'three';
import { buildRank } from '../../experience/world/figures';
import type { CampaignUnitState } from '../../simulation/campaignTypes';

// Only these routes represent troop movements. Keep fleets, trade and civic
// influence symbolic. The miniatures indicate formation, never troop strength.
const columns = new Set([
  'timur-guard', 'ottoman-line', 'ming-garrison', 'continental-army', 'redcoats', 'militia',
  'national-guard', 'royalist-column', 'republican-army', 'imperial-rail-corps', 'cossack-column',
  'khanate-riders', 'british-expedition', 'union-army', 'confederate-army', 'western-corps',
  'freed-militia', 'red-guards', 'white-columns', 'intervention-force', 'schlieffen-army',
  'entente-line', 'russian-corps', 'ottoman-flank', 'allied-expedition', 'wehrmacht', 'red-army',
  'kpa', 'rok-army', 'un-marines', 'chinese-volunteers',
]);

function Column({ color, chapter, compact }: { color: string; chapter: string; compact: boolean }) {
  const mesh = useRef<InstancedMesh>(null);
  const rank = useMemo(() => buildRank(color, '#f4da9e', chapter === 'timur-legacy' ? 'conical' :
    ['us-independence', 'french-revolution'].includes(chapter) ? 'folded' : 'round'), [chapter, color]);
  const files = compact ? 6 : 9;
  useLayoutEffect(() => {
    const group = mesh.current;
    if (!group) return;
    const transform = new Matrix4();
    const scale = 4.7 / files;
    for (let row = 0; row < files; row++) {
      for (let i = 0; i < files; i++) {
        transform.makeScale(scale, scale, scale).setPosition((i - (files - 1) / 2) * scale, 0, -row * scale * 1.24);
        group.setMatrixAt(row * files + i, transform);
      }
    }
    group.instanceMatrix.needsUpdate = true;
    group.computeBoundingSphere();
  }, [files]);
  return <instancedMesh key={files} ref={mesh} args={[rank, undefined, files * files]}>
    <meshStandardMaterial vertexColors roughness={0.85} />
  </instancedMesh>;
}

export function UnitPiece({ unit, chapter, compact }: { unit: CampaignUnitState; chapter: string; compact: boolean }) {
  const troops = columns.has(unit.id);
  return <group scale={unit.size}>
    {troops && <Column chapter={chapter} color={unit.color} compact={compact} />}
    <mesh position={[0, 0.1, 0]}>
      <cylinderGeometry args={[0.8, 1, 0.24, 6]} />
      <meshStandardMaterial color={unit.color} emissive={unit.color} emissiveIntensity={0.35} />
    </mesh>
    <mesh position={[0, 1.54, 0]}>
      <cylinderGeometry args={[0.065, 0.09, 3.1, 5]} />
      <meshStandardMaterial color="#f0ddba" />
    </mesh>
    <mesh position={[0.89, 2.45, 0]} rotation={[0, 0, troops ? -0.07 : 0]}>
      <boxGeometry args={[1.8, 1.08, 0.16]} />
      <meshStandardMaterial color={unit.color} emissive={unit.color} emissiveIntensity={0.42} />
    </mesh>
  </group>;
}

export function Settlement({ color, importance }: { color: string; importance: number }) {
  const mesh = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const group = mesh.current;
    if (!group) return;
    const transform = new Matrix4();
    for (let i = 0; i < 9; i++) {
      const height = i === 4 ? 0.54 : 0.15 + (i * 13 % 5) * 0.04;
      transform.makeScale(0.13, height, 0.14).setPosition((i % 3 - 1) * 0.19, height / 2, (Math.floor(i / 3) - 1) * 0.19);
      group.setMatrixAt(i, transform);
    }
    group.instanceMatrix.needsUpdate = true;
    group.computeBoundingSphere();
  }, []);
  return <group scale={0.65 + importance * 0.52} rotation-y={Math.PI / 6}>
    <mesh position-y={-0.15}>
      <cylinderGeometry args={[0.43, 0.49, 0.3, 12]} />
      <meshStandardMaterial color="#344052" />
    </mesh>
    <mesh rotation-x={-Math.PI / 2} position-y={0.01}>
      <ringGeometry args={[0.36, 0.46, 24]} />
      <meshBasicMaterial color={color} />
    </mesh>
    <instancedMesh ref={mesh} args={[undefined, undefined, 9]} castShadow>
      <boxGeometry />
      <meshStandardMaterial color="#ffedc9" emissive={color} emissiveIntensity={0.26} />
    </instancedMesh>
  </group>;
}
