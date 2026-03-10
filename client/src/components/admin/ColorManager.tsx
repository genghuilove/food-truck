import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchAdminColors, createAdminColor, updateAdminColor } from '../../api';
import { formatPrice, cn } from '../../lib/utils';
import { Pencil, Plus, X } from 'lucide-react';
import toast from 'react-hot-toast';

export function ColorManager() {
  const qc = useQueryClient();
  const { data: colors = [] } = useQuery({ queryKey: ['admin-colors'], queryFn: fetchAdminColors });
  const [editing, setEditing] = useState<any>(null);
  const [showForm, setShowForm] = useState(false);

  const saveMut = useMutation({
    mutationFn: (data: any) =>
      data.id ? updateAdminColor(data.id, data) : createAdminColor(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-colors'] });
      setShowForm(false);
      toast.success('保存成功');
    },
  });

  const openNew = () => {
    setEditing({ name: '', hexCode: '#FFFFFF', price: 0, isActive: true, sortOrder: 0 });
    setShowForm(true);
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">颜色管理</h2>
        <button onClick={openNew} className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600">
          <Plus size={16} /> 新增颜色
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {colors.map((c: any) => (
          <div key={c.id} className="bg-white rounded-xl p-4 shadow-sm border">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg border-2 border-gray-200" style={{ backgroundColor: c.hexCode }} />
              <div>
                <div className="font-medium">{c.name}</div>
                <div className="text-xs text-gray-400 font-mono">{c.hexCode}</div>
                <div className="text-sm text-blue-600">{c.price > 0 ? `+${formatPrice(c.price)}` : '免费'}</div>
              </div>
            </div>
            <button onClick={() => { setEditing(c); setShowForm(true); }} className="mt-3 text-xs text-blue-500 hover:underline">
              编辑
            </button>
          </div>
        ))}
      </div>

      {showForm && editing && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-[400px] p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold">{editing.id ? '编辑颜色' : '新增颜色'}</h3>
              <button onClick={() => setShowForm(false)}><X size={20} /></button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-gray-500">名称</label>
                <input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-sm" />
              </div>
              <div>
                <label className="text-xs text-gray-500">色值</label>
                <div className="flex gap-2">
                  <input type="color" value={editing.hexCode} onChange={(e) => setEditing({ ...editing, hexCode: e.target.value })}
                    className="w-12 h-10 border rounded cursor-pointer" />
                  <input value={editing.hexCode} onChange={(e) => setEditing({ ...editing, hexCode: e.target.value })}
                    className="flex-1 px-3 py-2 border rounded-lg text-sm font-mono" />
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-500">加价 (分)</label>
                <input type="number" value={editing.price} onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })}
                  className="w-full px-3 py-2 border rounded-lg text-sm" />
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={editing.isActive} onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })} />
                上架
              </label>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setShowForm(false)} className="px-4 py-2 border rounded-lg text-sm">取消</button>
              <button onClick={() => saveMut.mutate(editing)} disabled={saveMut.isPending}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg text-sm hover:bg-blue-600 disabled:opacity-50">
                保存
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
