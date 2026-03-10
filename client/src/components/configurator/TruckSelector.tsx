import { useQuery } from '@tanstack/react-query';
import { fetchTrucks } from '../../api';
import { useConfigStore } from '../../stores/useConfigStore';
import { formatPrice, cn } from '../../lib/utils';

export function TruckSelector() {
  const { data: trucks = [], isLoading } = useQuery({ queryKey: ['trucks'], queryFn: fetchTrucks });
  const selectedId = useConfigStore((s) => s.selectedTruckId);
  const setTruck = useConfigStore((s) => s.setTruck);

  if (isLoading) return <div className="p-4 text-gray-500">加载车型中...</div>;

  return (
    <div className="p-4">
      <h3 className="text-sm font-semibold text-gray-700 mb-3">选择车型</h3>
      <div className="space-y-2">
        {trucks.map((t: any) => (
          <button
            key={t.id}
            onClick={() => setTruck(t.id, {
              length: Number(t.interiorLength),
              width: Number(t.interiorWidth),
              height: Number(t.interiorHeight),
            }, t.basePrice, t.modelUrl)}
            className={cn(
              'w-full text-left p-3 rounded-lg border-2 transition-all',
              selectedId === t.id
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-gray-300 bg-white'
            )}
          >
            <div className="font-medium text-sm">{t.name}</div>
            <div className="text-xs text-gray-500 mt-1">
              内部 {Number(t.interiorLength)}×{Number(t.interiorWidth)}×{Number(t.interiorHeight)} cm
            </div>
            <div className="text-sm font-semibold text-blue-600 mt-1">{formatPrice(t.basePrice)}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
