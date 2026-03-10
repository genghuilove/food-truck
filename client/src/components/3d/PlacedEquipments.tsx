import { Component, useRef, useState, useCallback, useMemo, Suspense } from 'react';
import type { ReactNode } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { Html, useGLTF } from '@react-three/drei';
import { useConfigStore } from '../../stores/useConfigStore';
import type { PlacedEquipment } from '../../stores/useConfigStore';
import { checkPlacement } from '../../lib/collisionEngine';

/** 错误边界：模型加载失败时回退到方块 */
class ModelErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() { return { hasError: true }; }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

/** 加载 GLB 模型并缩放到设备尺寸 */
function GlbModel({ url, width, height, depth }: { url: string; width: number; height: number; depth: number }) {
  const { scene } = useGLTF(url);
  const cloned = useMemo(() => scene.clone(true), [scene]);

  // 计算包围盒，将模型缩放到设备的 cm->m 尺寸
  useMemo(() => {
    const box = new THREE.Box3().setFromObject(cloned);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());

    const targetW = width / 100;
    const targetH = height / 100;
    const targetD = depth / 100;

    // 按最大轴等比缩放，使模型适配设备尺寸
    const sx = size.x > 0 ? targetW / size.x : 1;
    const sy = size.y > 0 ? targetH / size.y : 1;
    const sz = size.z > 0 ? targetD / size.z : 1;

    cloned.scale.set(sx, sy, sz);
    // 将模型中心对齐到原点
    cloned.position.set(-center.x * sx, -center.y * sy, -center.z * sz);
  }, [cloned, width, height, depth]);

  return <primitive object={cloned} />;
}

/** 纯色方块（回退方案） */
function FallbackBox({ width, height, depth, color, opacity }: {
  width: number; height: number; depth: number; color: string; opacity: number;
}) {
  return (
    <mesh castShadow>
      <boxGeometry args={[width / 100, height / 100, depth / 100]} />
      <meshStandardMaterial color={color} transparent opacity={opacity} />
    </mesh>
  );
}

function EquipmentItem({ eq }: { eq: PlacedEquipment }) {
  const meshRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const [dragging, setDragging] = useState(false);
  const updatePosition = useConfigStore((s) => s.updateEquipmentPosition);
  const removeEquipment = useConfigStore((s) => s.removeEquipment);
  const interior = useConfigStore((s) => s.selectedTruckInterior);
  const setIsDragging = useConfigStore((s) => s.setIsDraggingEquipment);
  const { camera, raycaster, pointer } = useThree();

  // cm -> m
  const wm = eq.width / 100;
  const dm = eq.depth / 100;
  const hm = eq.height / 100;
  const px = eq.positionX / 100;
  const pz = eq.positionZ / 100;

  const getColor = () => {
    if (dragging) return '#fbbf24';
    if (eq.tags.includes('heat')) return '#ef4444';
    if (eq.tags.includes('cool')) return '#3b82f6';
    if (eq.tags.includes('water')) return '#06b6d4';
    return '#8b5cf6';
  };

  // 只有通过后台上传的模型（/uploads/models/）才是真实存在的文件
  const hasRealModel = eq.modelUrl
    && eq.modelUrl.startsWith('/uploads/models/')
    && (eq.modelUrl.endsWith('.glb') || eq.modelUrl.endsWith('.gltf'));

  const floorPlane = useRef(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0));
  const intersectPoint = useRef(new THREE.Vector3());

  const getFloorPoint = useCallback(() => {
    raycaster.setFromCamera(pointer, camera);
    raycaster.ray.intersectPlane(floorPlane.current, intersectPoint.current);
    return intersectPoint.current;
  }, [raycaster, pointer, camera]);

  const handlePointerDown = (e: any) => {
    e.stopPropagation();
    setDragging(true);
    setIsDragging(true);
    (e.target as HTMLElement)?.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e: any) => {
    if (!dragging || !interior) return;
    e.stopPropagation();
    const pt = getFloorPoint();
    let newX = pt.x * 100 - eq.width / 2;
    let newZ = pt.z * 100 - eq.depth / 2;
    newX = Math.max(0, Math.min(newX, interior.length - eq.width));
    newZ = Math.max(0, Math.min(newZ, interior.width - eq.depth));
    updatePosition(eq.instanceId, Math.round(newX), Math.round(newZ));
  };

  const handlePointerUp = (e: any) => {
    if (!dragging) return;
    e.stopPropagation();
    setDragging(false);
    setIsDragging(false);
  };

  const handleDoubleClick = (e: any) => {
    e.stopPropagation();
    removeEquipment(eq.instanceId);
  };

  return (
    <group
      ref={meshRef}
      position={[px + wm / 2, hm / 2, pz + dm / 2]}
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true); }}
      onPointerOut={() => setHovered(false)}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onDoubleClick={handleDoubleClick}
    >
      {hasRealModel ? (
        <ModelErrorBoundary fallback={
          <FallbackBox width={eq.width} height={eq.height} depth={eq.depth}
            color={getColor()} opacity={dragging ? 0.5 : hovered ? 0.9 : 0.75} />
        }>
          <Suspense fallback={
            <FallbackBox width={eq.width} height={eq.height} depth={eq.depth}
              color={getColor()} opacity={0.5} />
          }>
            <GlbModel url={eq.modelUrl} width={eq.width} height={eq.height} depth={eq.depth} />
          </Suspense>
        </ModelErrorBoundary>
      ) : (
        <FallbackBox width={eq.width} height={eq.height} depth={eq.depth}
          color={getColor()} opacity={dragging ? 0.5 : hovered ? 0.9 : 0.75} />
      )}

      {/* hover / 拖拽时显示边框和提示 */}
      {(hovered || dragging) && (
        <>
          <lineSegments>
            <edgesGeometry args={[new THREE.BoxGeometry(wm + 0.02, hm + 0.02, dm + 0.02)]} />
            <lineBasicMaterial color={dragging ? '#facc15' : '#fff'} linewidth={2} />
          </lineSegments>
          <Html position={[0, hm / 2 + 0.15, 0]} center>
            <div className="bg-gray-900/90 text-white text-xs px-2 py-1 rounded whitespace-nowrap pointer-events-none">
              {eq.icon} {eq.name}
              {dragging && <span className="ml-1 text-yellow-300">拖拽中</span>}
              {!dragging && <span className="ml-1 text-gray-400">双击删除</span>}
            </div>
          </Html>
        </>
      )}
    </group>
  );
}

export function PlacedEquipments() {
  const placed = useConfigStore((s) => s.placedEquipments);
  return (
    <>
      {placed.map((eq) => (
        <EquipmentItem key={eq.instanceId} eq={eq} />
      ))}
    </>
  );
}
