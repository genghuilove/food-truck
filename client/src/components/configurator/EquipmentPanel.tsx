import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { fetchEquipments, fetchCategories } from '../../api';
import { useConfigStore } from '../../stores/useConfigStore';
import { formatPrice, cn } from '../../lib/utils';
import { checkPlacement } from '../../lib/collisionEngine';
import toast from 'react-hot-toast';

export function EquipmentPanel() {
  const { data: equipments = [] } = useQuery({ queryKey: ['equipments'], queryFn: fetchEquipments });
  const { data: categories = [] } = useQuery({ queryKey: ['categories'], queryFn: fetchCategories });
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const selectedTruckId = useConfigStore((s) => s.selectedTruckId);
  const interior = useConfigStore((s) => s.selectedTruckInterior);
  const placedEquipments = useConfigStore((s) => s.placedEquipments);
  const addEquipment = useConfigStore((s) => s.addEquipment);

  const filtered = activeCategory
    ? equipments.filter((e: any) => e.categoryId === activeCategory)
    : equipments;

  const handleAddEquipment = (eq: any) => {
    if (!selectedTruckId || !interior) {
      toast.error('请先选择车型');
      return;
    }

    const usedX = placedEquipments.reduce(
      (sum, p) => sum + p.width + p.safetyGapLeft + p.safetyGapRight, 0
    );

    const newEq = {
      instanceId: `${eq.id}_${Date.now()}`,
      equipmentId: eq.id,
      name: eq.name,
      icon: eq.icon,
      price: eq.price,
      width: Number(eq.width),
      depth: Number(eq.depth),
      height: Number(eq.height),
      safetyGapLeft: Number(eq.safetyGapLeft),
      safetyGapRight: Number(eq.safetyGapRight),
      safetyGapBack: Number(eq.safetyGapBack),
      tags: eq.tags,
      noAdjacentTags: eq.noAdjacentTags,
      positionX: usedX + Number(eq.safetyGapLeft),
      positionZ: 0,
      rotationY: 0,
      modelUrl: eq.modelUrl,
    };

    const result = checkPlacement(newEq, placedEquipments, interior);
    if (!result.valid) {
      result.errors.forEach((err) => toast.error(err.message));
      return;
    }
    result.warnings.forEach((w) => toast(w.message, { icon: '⚠️' }));
    addEquipment(newEq);
    toast.success(`已放置 ${eq.name}`);
  };

  const handleDragStart = (e: React.DragEvent, eq: any) => {
    e.dataTransfer.setData('application/json', JSON.stringify({
      equipmentId: eq.id,
      name: eq.name,
      icon: eq.icon,
      price: eq.price,
      width: Number(eq.width),
      depth: Number(eq.depth),
      height: Number(eq.height),
      safetyGapLeft: Number(eq.safetyGapLeft),
      safetyGapRight: Number(eq.safetyGapRight),
      safetyGapBack: Number(eq.safetyGapBack),
      tags: eq.tags,
      noAdjacentTags: eq.noAdjacentTags,
      modelUrl: eq.modelUrl,
    }));
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b">
        <h3 className="text-sm font-semibold text-gray-700 mb-2">设备列表</h3>
        <div className="flex flex-wrap gap-1">
          <button
            onClick={() => setActiveCategory(null)}
            className={cn(
              'px-2 py-1 rounded text-xs transition',
              !activeCategory ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            )}
          >
            全部
          </button>
          {categories.map((cat: any) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={cn(
                'px-2 py-1 rounded text-xs transition',
                activeCategory === cat.id ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              )}
            >
              {cat.icon} {cat.name}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {filtered.map((eq: any) => (
          <div
            key={eq.id}
            draggable
            onDragStart={(e) => handleDragStart(e, eq)}
            className="bg-white border border-gray-200 rounded-lg p-3 cursor-grab hover:shadow-md transition-shadow active:cursor-grabbing"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-lg">{eq.icon}</span>
                <div>
                  <div className="text-sm font-medium">{eq.name}</div>
                  <div className="text-xs text-gray-400">{Number(eq.width)}×{Number(eq.depth)}×{Number(eq.height)} cm</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-semibold text-blue-600">{formatPrice(eq.price)}</div>
                <button
                  onClick={() => handleAddEquipment(eq)}
                  disabled={!selectedTruckId}
                  className="mt-1 text-xs px-2 py-0.5 rounded bg-blue-500 text-white hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  + 添加
                </button>
              </div>
            </div>
            {eq.tags?.length > 0 && (
              <div className="flex gap-1 mt-2">
                {eq.tags.map((tag: string) => (
                  <span key={tag} className={cn(
                    'text-xs px-1.5 py-0.5 rounded',
                    tag === 'heat' ? 'bg-red-100 text-red-600' :
                    tag === 'cool' ? 'bg-blue-100 text-blue-600' :
                    tag === 'water' ? 'bg-cyan-100 text-cyan-600' :
                    tag === 'electric' ? 'bg-yellow-100 text-yellow-600' :
                    'bg-gray-100 text-gray-600'
                  )}>
                    {tag === 'heat' ? '热源' : tag === 'cool' ? '冷源' : tag === 'water' ? '用水' : tag === 'electric' ? '用电' : tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
