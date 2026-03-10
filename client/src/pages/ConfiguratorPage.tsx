import { Scene } from '../components/3d/Scene';
import { TruckSelector } from '../components/configurator/TruckSelector';
import { ColorSelector } from '../components/configurator/ColorSelector';
import { EquipmentPanel } from '../components/configurator/EquipmentPanel';
import { InfoPanel } from '../components/configurator/InfoPanel';
import { useConfigStore } from '../stores/useConfigStore';

export function ConfiguratorPage() {
  const selectedTruck = useConfigStore((s) => s.selectedTruckId);

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <header className="h-14 bg-white border-b flex items-center px-6 shrink-0">
        <h1 className="text-lg font-bold text-gray-800">
          🚚 餐车在线 3D 选装系统
        </h1>
        <a href="/admin" className="ml-auto text-sm text-gray-400 hover:text-gray-600">
          管理后台
        </a>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* 左侧面板 */}
        <div className="w-72 bg-white border-r flex flex-col overflow-hidden shrink-0">
          {!selectedTruck ? (
            <TruckSelector />
          ) : (
            <>
              <div className="p-3 border-b bg-gray-50">
                <button
                  onClick={() => useConfigStore.getState().setTruck('', { length: 0, width: 0, height: 0 }, 0, '')}
                  className="text-xs text-blue-500 hover:underline"
                >
                  ← 重新选择车型
                </button>
              </div>
              <ColorSelector />
              <div className="flex-1 overflow-hidden flex flex-col">
                <EquipmentPanel />
              </div>
            </>
          )}
        </div>

        {/* 中间 3D 场景 */}
        <div className="flex-1 relative">
          {selectedTruck ? (
            <Scene />
          ) : (
            <div className="flex items-center justify-center h-full bg-gradient-to-br from-gray-100 to-gray-200">
              <div className="text-center">
                <div className="text-6xl mb-4">🚚</div>
                <h2 className="text-xl font-bold text-gray-600">请先选择车型</h2>
                <p className="text-sm text-gray-400 mt-2">从左侧面板选择一个车型开始配置</p>
              </div>
            </div>
          )}
        </div>

        {/* 右侧信息面板 */}
        <div className="w-80 bg-white border-l flex flex-col overflow-hidden shrink-0">
          <InfoPanel />
        </div>
      </div>
    </div>
  );
}
