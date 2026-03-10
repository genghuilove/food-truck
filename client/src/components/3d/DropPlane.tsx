import { useRef } from 'react';
import * as THREE from 'three';
import { useConfigStore } from '../../stores/useConfigStore';

export function DropPlane() {
  const planeRef = useRef<THREE.Mesh>(null);
  const interior = useConfigStore((s) => s.selectedTruckInterior);

  if (!interior) return null;

  const l = interior.length / 100;
  const w = interior.width / 100;

  return (
    <mesh
      ref={planeRef}
      position={[l / 2, 0.026, w / 2]}
      rotation={[-Math.PI / 2, 0, 0]}
      receiveShadow
    >
      <planeGeometry args={[l, w]} />
      <meshStandardMaterial color="#94a3b8" transparent opacity={0.15} />
    </mesh>
  );
}
