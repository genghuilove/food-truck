import { useRef, useState, useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows, PerspectiveCamera } from '@react-three/drei';
import { TruckModel } from './TruckModel';
import { PlacedEquipments } from './PlacedEquipments';
import { DropPlane } from './DropPlane';
import { useConfigStore } from '../../stores/useConfigStore';
import { checkPlacement } from '../../lib/collisionEngine';
import toast from 'react-hot-toast';

export function Scene() {
  const truckInterior = useConfigStore((s) => s.selectedTruckInterior);
  const addEquipment = useConfigStore((s) => s.addEquipment);
  const placedEquipments = useConfigStore((s) => s.placedEquipments);
  const isDraggingEquipment = useConfigStore((s) => s.isDraggingEquipment);
  const [dragOver, setDragOver] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    setDragOver(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const data = e.dataTransfer.getData('application/json');
    if (!data || !truckInterior) return;

    const eq = JSON.parse(data);
    const interior = truckInterior;

    // 计算放置位置：沿X轴线性排列
    const usedX = placedEquipments.reduce(
      (sum, p) => sum + p.width + p.safetyGapLeft + p.safetyGapRight, 0
    );
    const posX = usedX + Number(eq.safetyGapLeft);
    // Z轴居中
    const posZ = Math.round((interior.width - Number(eq.depth)) / 2);

    const newEq = {
      ...eq,
      instanceId: `${eq.equipmentId}_${Date.now()}`,
      positionX: posX,
      positionZ: Math.max(0, posZ),
      rotationY: 0,
    };

    const result = checkPlacement(newEq, placedEquipments, interior);
    if (!result.valid) {
      result.errors.forEach((err) => toast.error(err.message));
      return;
    }
    result.warnings.forEach((w) => toast(w.message, { icon: '⚠️' }));
    addEquipment(newEq);
    toast.success(`已放置 ${eq.name}`);
  }, [truckInterior, placedEquipments, addEquipment]);

  return (
    <div
      className="w-full h-full relative"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {dragOver && (
        <div className="absolute inset-0 z-10 border-4 border-dashed border-blue-400 bg-blue-50/30 flex items-center justify-center pointer-events-none rounded-lg">
          <div className="bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium shadow-lg">
            松开鼠标放置设备
          </div>
        </div>
      )}
      <Canvas shadows style={{ background: '#e8ecf1' }}>
        <PerspectiveCamera makeDefault position={[4, 3, 4]} fov={50} />
        <ambientLight intensity={0.5} />
        <directionalLight position={[5, 8, 5]} intensity={1} castShadow shadow-mapSize={2048} />
        <Environment preset="city" />

        <TruckModel />
        <PlacedEquipments />
        {truckInterior && <DropPlane />}

        <ContactShadows position={[0, -0.01, 0]} opacity={0.4} blur={2} />
        <gridHelper args={[10, 20, '#999', '#ddd']} position={[0, -0.01, 0]} />
        <OrbitControls
          makeDefault
          enabled={!isDraggingEquipment}
          minPolarAngle={0.2}
          maxPolarAngle={Math.PI / 2.1}
          minDistance={2}
          maxDistance={12}
        />
      </Canvas>
    </div>
  );
}
