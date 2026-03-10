import { useQuery } from '@tanstack/react-query';
import { fetchColors } from '../../api';
import { useConfigStore } from '../../stores/useConfigStore';
import { formatPrice, cn } from '../../lib/utils';

export function ColorSelector() {
  const { data: colors = [] } = useQuery({ queryKey: ['colors'], queryFn: fetchColors });
  const selectedId = useConfigStore((s) => s.selectedColorId);
  const setColor = useConfigStore((s) => s.setColor);

  return (
    <div className="p-4 border-t">
      <h3 className="text-sm font-semibold text-gray-700 mb-3">车身颜色</h3>
      <div className="flex flex-wrap gap-2">
        {colors.map((c: any) => (
          <button
            key={c.id}
            onClick={() => setColor(c.id, c.hexCode, c.price)}
            className={cn(
              'w-10 h-10 rounded-full border-3 transition-all',
              selectedId === c.id ? 'border-blue-500 scale-110 ring-2 ring-blue-200' : 'border-gray-300'
            )}
            style={{ backgroundColor: c.hexCode }}
            title={`${c.name} ${c.price > 0 ? '+' + formatPrice(c.price) : '免费'}`}
          />
        ))}
      </div>
      {selectedId && (
        <div className="text-xs text-gray-500 mt-2">
          {colors.find((c: any) => c.id === selectedId)?.name}
          {colors.find((c: any) => c.id === selectedId)?.price > 0 &&
            ` (+${formatPrice(colors.find((c: any) => c.id === selectedId)?.price)})`}
        </div>
      )}
    </div>
  );
}
