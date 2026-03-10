import { useState } from 'react';
import { useConfigStore } from '../../stores/useConfigStore';
import { formatPrice } from '../../lib/utils';
import { createConfiguration, submitConfiguration } from '../../api';
import { getSessionId } from '../../lib/utils';
import toast from 'react-hot-toast';
import { Trash2, ChevronDown, ChevronUp } from 'lucide-react';

export function InfoPanel() {
  const store = useConfigStore();
  const [showSubmit, setShowSubmit] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ customerName: '', customerPhone: '', customerEmail: '', notes: '' });

  const totalPrice = store.totalPrice();
  const usedLength = store.usedLength();
  const maxLength = store.selectedTruckInterior?.length || 0;
  const usagePercent = maxLength > 0 ? Math.min((usedLength / maxLength) * 100, 100) : 0;

  const handleSubmit = async () => {
    if (!form.customerName || !form.customerPhone) {
      toast.error('请填写姓名和电话');
      return;
    }
    setSubmitting(true);
    try {
      const config = await createConfiguration({
        sessionId: getSessionId(),
        truckModelId: store.selectedTruckId,
        colorId: store.selectedColorId,
        totalPrice,
        items: store.placedEquipments.map((e) => ({
          equipmentId: e.equipmentId,
          positionX: e.positionX,
          positionZ: e.positionZ,
          rotationY: e.rotationY,
          priceAtTime: e.price,
        })),
      });
      await submitConfiguration(config.id, form);
      store.setConfigurationId(config.id);
      setSubmitted(true);
      toast.success('方案提交成功！');
    } catch {
      toast.error('提交失败，请重试');
    }
    setSubmitting(false);
  };

  if (submitted) {
    return (
      <div className="p-6 text-center">
        <div className="text-4xl mb-3">🎉</div>
        <h3 className="text-lg font-bold text-green-600">提交成功</h3>
        <p className="text-sm text-gray-500 mt-2">我们会尽快与您联系确认方案</p>
        <p className="text-xs text-gray-400 mt-4">方案编号: {store.configurationId?.slice(0, 8)}</p>
        <button
          onClick={() => { store.clearAll(); setSubmitted(false); setShowSubmit(false); }}
          className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg text-sm hover:bg-blue-600"
        >
          创建新方案
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b">
        <h3 className="text-sm font-semibold text-gray-700">配置详情</h3>
      </div>

      {/* 空间使用进度 */}
      {maxLength > 0 && (
        <div className="p-4 border-b">
          <div className="flex justify-between text-xs text-gray-500 mb-1">
            <span>空间占用</span>
            <span>{usedLength.toFixed(0)} / {maxLength} cm</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all ${usagePercent > 90 ? 'bg-red-500' : usagePercent > 70 ? 'bg-yellow-500' : 'bg-green-500'}`}
              style={{ width: `${usagePercent}%` }}
            />
          </div>
        </div>
      )}

      {/* 已放置设备列表 */}
      <div className="flex-1 overflow-y-auto p-4">
        {store.placedEquipments.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-8">
            {store.selectedTruckId ? '从左侧添加设备' : '请先选择车型'}
          </p>
        ) : (
          <div className="space-y-2">
            {store.placedEquipments.map((eq) => (
              <div key={eq.instanceId} className="flex items-center justify-between bg-gray-50 rounded-lg p-2">
                <div className="flex items-center gap-2">
                  <span>{eq.icon}</span>
                  <div>
                    <div className="text-sm font-medium">{eq.name}</div>
                    <div className="text-xs text-gray-400">
                      X: {eq.positionX.toFixed(0)} Z: {eq.positionZ.toFixed(0)}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-blue-600">{formatPrice(eq.price)}</span>
                  <button
                    onClick={() => store.removeEquipment(eq.instanceId)}
                    className="p-1 text-gray-400 hover:text-red-500 transition"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 价格汇总 */}
      <div className="border-t p-4 bg-gray-50">
        <div className="space-y-1 text-sm">
          <div className="flex justify-between text-gray-500">
            <span>车型底价</span>
            <span>{formatPrice(store.truckBasePrice)}</span>
          </div>
          {store.colorPrice > 0 && (
            <div className="flex justify-between text-gray-500">
              <span>车身颜色</span>
              <span>+{formatPrice(store.colorPrice)}</span>
            </div>
          )}
          {store.placedEquipments.length > 0 && (
            <div className="flex justify-between text-gray-500">
              <span>设备 ({store.placedEquipments.length}件)</span>
              <span>+{formatPrice(store.placedEquipments.reduce((s, e) => s + e.price, 0))}</span>
            </div>
          )}
          <div className="flex justify-between font-bold text-lg pt-2 border-t border-gray-200">
            <span>总计</span>
            <span className="text-blue-600">{formatPrice(totalPrice)}</span>
          </div>
        </div>

        {!showSubmit ? (
          <button
            onClick={() => setShowSubmit(true)}
            disabled={!store.selectedTruckId || !store.selectedColorId || store.placedEquipments.length === 0}
            className="w-full mt-4 py-2.5 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            提交方案
          </button>
        ) : (
          <div className="mt-4 space-y-3">
            <input
              placeholder="您的姓名 *"
              value={form.customerName}
              onChange={(e) => setForm({ ...form, customerName: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
            />
            <input
              placeholder="联系电话 *"
              value={form.customerPhone}
              onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
            />
            <input
              placeholder="邮箱（选填）"
              value={form.customerEmail}
              onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
            />
            <textarea
              placeholder="备注说明（选填）"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
              rows={2}
            />
            <div className="flex gap-2">
              <button
                onClick={() => setShowSubmit(false)}
                className="flex-1 py-2 border rounded-lg text-sm text-gray-600 hover:bg-gray-100"
              >
                取消
              </button>
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="flex-1 py-2 bg-green-500 text-white rounded-lg text-sm font-medium hover:bg-green-600 disabled:opacity-50"
              >
                {submitting ? '提交中...' : '确认提交'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
