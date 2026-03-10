import { useRef, useMemo } from 'react';
import * as THREE from 'three';
import { useConfigStore } from '../../stores/useConfigStore';

// 用简单的box几何体代替glb模型（开发阶段）
export function TruckModel() {
  const interior = useConfigStore((s) => s.selectedTruckInterior);
  const colorHex = useConfigStore((s) => s.selectedColorHex);
  const meshRef = useRef<THREE.Mesh>(null);

  const color = useMemo(() => new THREE.Color(colorHex), [colorHex]);

  if (!interior) return null;

  // 将cm转为m用于3D场景
  const l = interior.length / 100;
  const w = interior.width / 100;
  const h = interior.height / 100;

  return (
    <group>
      {/* 车厢底部 */}
      <mesh position={[l / 2, 0, w / 2]} receiveShadow>
        <boxGeometry args={[l, 0.05, w]} />
        <meshStandardMaterial color="#888" />
      </mesh>

      {/* 车厢后壁 */}
      <mesh position={[l / 2, h / 2, 0]} receiveShadow>
        <boxGeometry args={[l, h, 0.05]} />
        <meshStandardMaterial color={color} transparent opacity={0.6} />
      </mesh>

      {/* 车厢左壁 */}
      <mesh position={[0, h / 2, w / 2]}>
        <boxGeometry args={[0.05, h, w]} />
        <meshStandardMaterial color={color} transparent opacity={0.4} />
      </mesh>

      {/* 车厢右壁 */}
      <mesh position={[l, h / 2, w / 2]}>
        <boxGeometry args={[0.05, h, w]} />
        <meshStandardMaterial color={color} transparent opacity={0.4} />
      </mesh>

      {/* 车厢顶部（半透明） */}
      <mesh position={[l / 2, h, w / 2]} ref={meshRef}>
        <boxGeometry args={[l, 0.03, w]} />
        <meshStandardMaterial color={color} transparent opacity={0.15} />
      </mesh>

      {/* 操作面（前面开口，用线框标注） */}
      <lineSegments position={[l / 2, h / 2, w]}>
        <edgesGeometry args={[new THREE.PlaneGeometry(l, h)]} />
        <lineBasicMaterial color="#666" />
      </lineSegments>
    </group>
  );
}
