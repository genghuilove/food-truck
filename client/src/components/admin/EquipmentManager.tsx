import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchAdminEquipments, createAdminEquipment, updateAdminEquipment, deleteAdminEquipment, uploadEquipmentModel, fetchCategories } from '../../api';
import { formatPrice, cn } from '../../lib/utils';
import { Pencil, Trash2, Plus, X, Upload } from 'lucide-react';
import toast from 'react-hot-toast';

const emptyForm = {
  name: '', brand: '', icon: '', price: 0, categoryId: '',
  width: 60, depth: 55, height: 80,
  safetyGapLeft: 5, safetyGapRight: 5, safetyGapBack: 5,
  tags: [] as string[], noAdjacentTags: [] as string[],
  snapToWall: false, maxCount: null as number | null,
  modelUrl: '/models/equipments/default.glb',
  description: '', isActive: true, sortOrder: 0,
};

export function EquipmentManager() {
  const qc = useQueryClient();
  const { data: equipments = [] } = useQuery({ queryKey: ['admin-equipments'], queryFn: fetchAdminEquipments });
  const { data: categories = [] } = useQuery({ queryKey: ['categories'], queryFn: fetchCategories });
  const [editing, setEditing] = useState<any>(null);
  const [showForm, setShowForm] = useState(false);
  const [uploading, setUploading] = useState(false);

  const saveMut = useMutation({
    mutationFn: (data: any) =>
      data.id ? updateAdminEquipment(data.id, data) : createAdminEquipment(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-equipments'] });
      setShowForm(false);
      setEditing(null);
      toast.success('保存成功');
    },
  });

  const deleteMut = useMutation({
    mutationFn: deleteAdminEquipment,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-equipments'] });
      toast.success('已删除');
    },
  });

  const openNew = () => { setEditing({ ...emptyForm }); setShowForm(true); };
  const openEdit = (eq: any) => {
    setEditing({
      ...eq,
      price: eq.price,
      width: Number(eq.width), depth: Number(eq.depth), height: Number(eq.height),
      safetyGapLeft: Number(eq.safetyGapLeft), safetyGapRight: Number(eq.safetyGapRight), safetyGapBack: Number(eq.safetyGapBack),
    });
    setShowForm(true);
  };

  const handleSave = () => {
    if (!editing.name || !editing.categoryId) {
      toast.error('请填写必填字段');
      return;
    }
    const { category, ...data } = editing;
    saveMut.mutate(data);
  };

  const allTags = ['heat', 'cool', 'water', 'electric', 'heavy'];
  const tagLabels: Record<string, string> = { heat: '热源', cool: '冷源', water: '用水', electric: '用电', heavy: '重型' };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">设备管理</h2>
        <button onClick={openNew} className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600">
          <Plus size={16} /> 新增设备
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="px-4 py-3">设备</th>
              <th className="px-4 py-3">分类</th>
              <th className="px-4 py-3">尺寸 (cm)</th>
              <th className="px-4 py-3">价格</th>
              <th className="px-4 py-3">标签</th>
              <th className="px-4 py-3">状态</th>
              <th className="px-4 py-3">操作</th>
            </tr>
          </thead>
          <tbody>
            {equipments.map((eq: any) => (
              <tr key={eq.id} className="border-t hover:bg-gray-50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span>{eq.icon}</span>
                    <span className="font-medium">{eq.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-gray-500">{eq.category?.name}</td>
                <td className="px-4 py-3 text-gray-500 font-mono text-xs">
                  {Number(eq.width)}×{Number(eq.depth)}×{Number(eq.height)}
                </td>
                <td className="px-4 py-3 text-blue-600 font-medium">{formatPrice(eq.price)}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-1">
                    {eq.tags?.map((t: string) => (
                      <span key={t} className="text-xs px-1.5 py-0.5 rounded bg-gray-100">{tagLabels[t] || t}</span>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className={cn('text-xs px-2 py-0.5 rounded-full', eq.isActive ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500')}>
                    {eq.isActive ? '上架' : '下架'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-1">
                    <button onClick={() => openEdit(eq)} className="p-1.5 text-gray-400 hover:text-blue-500"><Pencil size={14} /></button>
                    <button onClick={() => { if (confirm('确定删除？')) deleteMut.mutate(eq.id); }} className="p-1.5 text-gray-400 hover:text-red-500"><Trash2 size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 编辑表单弹窗 */}
      {showForm && editing && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-[600px] max-h-[85vh] overflow-y-auto p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold">{editing.id ? '编辑设备' : '新增设备'}</h3>
              <button onClick={() => setShowForm(false)} className="p-1 text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-gray-500">名称 *</label>
                <input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-sm" />
              </div>
              <div>
                <label className="text-xs text-gray-500">分类 *</label>
                <select value={editing.categoryId} onChange={(e) => setEditing({ ...editing, categoryId: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-sm">
                  <option value="">选择分类</option>
                  {categories.map((c: any) => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-gray-500">品牌</label>
                <input value={editing.brand || ''} onChange={(e) => setEditing({ ...editing, brand: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-sm" />
              </div>
              <div>
                <label className="text-xs text-gray-500">图标 (Emoji)</label>
                <input value={editing.icon || ''} onChange={(e) => setEditing({ ...editing, icon: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-sm" />
              </div>
              <div>
                <label className="text-xs text-gray-500">价格 (分)</label>
                <input type="number" value={editing.price} onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })}
                  className="w-full px-3 py-2 border rounded-lg text-sm" />
              </div>
              <div>
                <label className="text-xs text-gray-500">排序</label>
                <input type="number" value={editing.sortOrder} onChange={(e) => setEditing({ ...editing, sortOrder: Number(e.target.value) })}
                  className="w-full px-3 py-2 border rounded-lg text-sm" />
              </div>

              <div className="col-span-2 grid grid-cols-3 gap-4">
                <div>
                  <label className="text-xs text-gray-500">宽度 cm</label>
                  <input type="number" value={editing.width} onChange={(e) => setEditing({ ...editing, width: Number(e.target.value) })}
                    className="w-full px-3 py-2 border rounded-lg text-sm" />
                </div>
                <div>
                  <label className="text-xs text-gray-500">深度 cm</label>
                  <input type="number" value={editing.depth} onChange={(e) => setEditing({ ...editing, depth: Number(e.target.value) })}
                    className="w-full px-3 py-2 border rounded-lg text-sm" />
                </div>
                <div>
                  <label className="text-xs text-gray-500">高度 cm</label>
                  <input type="number" value={editing.height} onChange={(e) => setEditing({ ...editing, height: Number(e.target.value) })}
                    className="w-full px-3 py-2 border rounded-lg text-sm" />
                </div>
              </div>

              <div className="col-span-2 grid grid-cols-3 gap-4">
                <div>
                  <label className="text-xs text-gray-500">左间距 cm</label>
                  <input type="number" value={editing.safetyGapLeft} onChange={(e) => setEditing({ ...editing, safetyGapLeft: Number(e.target.value) })}
                    className="w-full px-3 py-2 border rounded-lg text-sm" />
                </div>
                <div>
                  <label className="text-xs text-gray-500">右间距 cm</label>
                  <input type="number" value={editing.safetyGapRight} onChange={(e) => setEditing({ ...editing, safetyGapRight: Number(e.target.value) })}
                    className="w-full px-3 py-2 border rounded-lg text-sm" />
                </div>
                <div>
                  <label className="text-xs text-gray-500">背面间距 cm</label>
                  <input type="number" value={editing.safetyGapBack} onChange={(e) => setEditing({ ...editing, safetyGapBack: Number(e.target.value) })}
                    className="w-full px-3 py-2 border rounded-lg text-sm" />
                </div>
              </div>

              <div className="col-span-2">
                <label className="text-xs text-gray-500">属性标签</label>
                <div className="flex gap-2 mt-1">
                  {allTags.map((tag) => (
                    <button key={tag} onClick={() => {
                      const tags = editing.tags.includes(tag)
                        ? editing.tags.filter((t: string) => t !== tag)
                        : [...editing.tags, tag];
                      setEditing({ ...editing, tags });
                    }}
                      className={cn('px-2 py-1 rounded text-xs border transition',
                        editing.tags.includes(tag) ? 'bg-blue-500 text-white border-blue-500' : 'border-gray-300 text-gray-600'
                      )}>
                      {tagLabels[tag]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="col-span-2">
                <label className="text-xs text-gray-500">不可相邻标签</label>
                <div className="flex gap-2 mt-1">
                  {allTags.map((tag) => (
                    <button key={tag} onClick={() => {
                      const noAdjacentTags = editing.noAdjacentTags.includes(tag)
                        ? editing.noAdjacentTags.filter((t: string) => t !== tag)
                        : [...editing.noAdjacentTags, tag];
                      setEditing({ ...editing, noAdjacentTags });
                    }}
                      className={cn('px-2 py-1 rounded text-xs border transition',
                        editing.noAdjacentTags.includes(tag) ? 'bg-red-500 text-white border-red-500' : 'border-gray-300 text-gray-600'
                      )}>
                      {tagLabels[tag]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={editing.snapToWall}
                    onChange={(e) => setEditing({ ...editing, snapToWall: e.target.checked })} />
                  必须贴墙
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={editing.isActive}
                    onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })} />
                  上架
                </label>
              </div>

              <div>
                <label className="text-xs text-gray-500">最大数量</label>
                <input type="number" value={editing.maxCount ?? ''} onChange={(e) => setEditing({ ...editing, maxCount: e.target.value ? Number(e.target.value) : null })}
                  className="w-full px-3 py-2 border rounded-lg text-sm" placeholder="不限" />
              </div>

              <div className="col-span-2">
                <label className="text-xs text-gray-500">3D 模型文件 (.glb / .gltf)</label>
                {editing.modelUrl && !editing.modelUrl.includes('default.glb') && (
                  <p className="text-xs text-green-600 mt-1 mb-1">当前模型: {editing.modelUrl}</p>
                )}
                {editing.id ? (
                  <div className="flex items-center gap-3 mt-1">
                    <label className="flex items-center gap-2 px-3 py-2 border border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition text-sm text-gray-600">
                      <Upload size={16} />
                      <span>{uploading ? '上传中...' : '选择模型文件'}</span>
                      <input type="file" accept=".glb,.gltf" className="hidden" disabled={uploading}
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          setUploading(true);
                          try {
                            const res = await uploadEquipmentModel(editing.id, file);
                            setEditing({ ...editing, modelUrl: res.modelUrl });
                            toast.success('模型上传成功');
                          } catch {
                            toast.error('模型上传失败');
                          }
                          setUploading(false);
                        }} />
                    </label>
                  </div>
                ) : (
                  <p className="text-xs text-gray-400 mt-1">请先保存设备，然后再上传模型文件</p>
                )}
              </div>

              <div className="col-span-2">
                <label className="text-xs text-gray-500">描述</label>
                <textarea value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-sm" rows={2} />
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setShowForm(false)} className="px-4 py-2 border rounded-lg text-sm hover:bg-gray-50">取消</button>
              <button onClick={handleSave} disabled={saveMut.isPending}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg text-sm hover:bg-blue-600 disabled:opacity-50">
                {saveMut.isPending ? '保存中...' : '保存'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
