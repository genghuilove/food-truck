import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchAdminTrucks, createAdminTruck, updateAdminTruck, uploadTruckModel } from '../../api';
import { formatPrice, cn } from '../../lib/utils';
import { Pencil, Plus, X, Upload } from 'lucide-react';
import toast from 'react-hot-toast';

export function TruckManager() {
  const qc = useQueryClient();
  const { data: trucks = [] } = useQuery({ queryKey: ['admin-trucks'], queryFn: fetchAdminTrucks });
  const [editing, setEditing] = useState<any>(null);
  const [showForm, setShowForm] = useState(false);
  const [uploading, setUploading] = useState(false);

  const saveMut = useMutation({
    mutationFn: (data: any) =>
      data.id ? updateAdminTruck(data.id, data) : createAdminTruck(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-trucks'] });
      setShowForm(false);
      toast.success('保存成功');
    },
  });

  const openNew = () => {
    setEditing({ name: '', slug: '', interiorLength: 300, interiorWidth: 180, interiorHeight: 200, basePrice: 10000000, modelUrl: '/models/trucks/default.glb', isActive: true, sortOrder: 0 });
    setShowForm(true);
  };

  const openEdit = (t: any) => {
    setEditing({ ...t, interiorLength: Number(t.interiorLength), interiorWidth: Number(t.interiorWidth), interiorHeight: Number(t.interiorHeight) });
    setShowForm(true);
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">车型管理</h2>
        <button onClick={openNew} className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600">
          <Plus size={16} /> 新增车型
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {trucks.map((t: any) => (
          <div key={t.id} className="bg-white rounded-xl p-5 shadow-sm border">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-bold text-lg">{t.name}</h3>
                <p className="text-xs text-gray-400 font-mono">{t.slug}</p>
              </div>
              <button onClick={() => openEdit(t)} className="p-1.5 text-gray-400 hover:text-blue-500"><Pencil size={14} /></button>
            </div>
            <div className="text-sm text-gray-500 mt-3">
              内部尺寸: {Number(t.interiorLength)}×{Number(t.interiorWidth)}×{Number(t.interiorHeight)} cm
            </div>
            <div className="text-lg font-bold text-blue-600 mt-2">{formatPrice(t.basePrice)}</div>
            <span className={cn('inline-block mt-2 text-xs px-2 py-0.5 rounded-full', t.isActive ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500')}>
              {t.isActive ? '上架' : '下架'}
            </span>
          </div>
        ))}
      </div>

      {showForm && editing && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-[500px] p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold">{editing.id ? '编辑车型' : '新增车型'}</h3>
              <button onClick={() => setShowForm(false)}><X size={20} /></button>
            </div>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-500">名称</label>
                  <input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-sm" />
                </div>
                <div>
                  <label className="text-xs text-gray-500">标识 (slug)</label>
                  <input value={editing.slug} onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-sm" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs text-gray-500">内部长度 cm</label>
                  <input type="number" value={editing.interiorLength} onChange={(e) => setEditing({ ...editing, interiorLength: Number(e.target.value) })}
                    className="w-full px-3 py-2 border rounded-lg text-sm" />
                </div>
                <div>
                  <label className="text-xs text-gray-500">内部宽度 cm</label>
                  <input type="number" value={editing.interiorWidth} onChange={(e) => setEditing({ ...editing, interiorWidth: Number(e.target.value) })}
                    className="w-full px-3 py-2 border rounded-lg text-sm" />
                </div>
                <div>
                  <label className="text-xs text-gray-500">内部高度 cm</label>
                  <input type="number" value={editing.interiorHeight} onChange={(e) => setEditing({ ...editing, interiorHeight: Number(e.target.value) })}
                    className="w-full px-3 py-2 border rounded-lg text-sm" />
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-500">基础价格 (分)</label>
                <input type="number" value={editing.basePrice} onChange={(e) => setEditing({ ...editing, basePrice: Number(e.target.value) })}
                  className="w-full px-3 py-2 border rounded-lg text-sm" />
              </div>
              <div>
                <label className="text-xs text-gray-500">3D 模型文件 (.glb / .gltf)</label>
                {editing.modelUrl && (
                  <p className="text-xs text-green-600 mt-1 mb-1 truncate">当前: {editing.modelUrl}</p>
                )}
                {editing.id ? (
                  <label className={cn(
                    'flex items-center justify-center gap-2 w-full px-3 py-2 border-2 border-dashed rounded-lg text-sm cursor-pointer transition',
                    uploading ? 'border-gray-300 text-gray-400' : 'border-blue-300 text-blue-500 hover:border-blue-500 hover:bg-blue-50'
                  )}>
                    <Upload size={16} />
                    {uploading ? '上传中...' : '点击上传模型'}
                    <input type="file" accept=".glb,.gltf" className="hidden" disabled={uploading}
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setUploading(true);
                        try {
                          const res = await uploadTruckModel(editing.id, file);
                          setEditing({ ...editing, modelUrl: res.modelUrl });
                          toast.success('模型上传成功');
                          qc.invalidateQueries({ queryKey: ['admin-trucks'] });
                        } catch {
                          toast.error('上传失败');
                        } finally {
                          setUploading(false);
                          e.target.value = '';
                        }
                      }}
                    />
                  </label>
                ) : (
                  <p className="text-xs text-gray-400 mt-1">请先保存车型后再上传模型文件</p>
                )}
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={editing.isActive} onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })} />
                上架
              </label>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setShowForm(false)} className="px-4 py-2 border rounded-lg text-sm">取消</button>
              <button onClick={() => { const { createdAt, updatedAt, ...d } = editing; saveMut.mutate(d); }} disabled={saveMut.isPending}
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
