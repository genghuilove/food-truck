import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchAdminConfigurations, updateConfigStatus } from '../../api';
import { formatPrice, cn } from '../../lib/utils';
import toast from 'react-hot-toast';

const statusMap: Record<string, { label: string; cls: string }> = {
  draft: { label: '草稿', cls: 'bg-gray-100 text-gray-500' },
  submitted: { label: '已提交', cls: 'bg-yellow-100 text-yellow-600' },
  confirmed: { label: '已确认', cls: 'bg-green-100 text-green-600' },
};

export function OrderManager() {
  const qc = useQueryClient();
  const { data: configs = [] } = useQuery({ queryKey: ['admin-configs'], queryFn: fetchAdminConfigurations });

  const statusMut = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => updateConfigStatus(id, { status }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-configs'] });
      toast.success('状态已更新');
    },
  });

  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold mb-6">订单管理</h2>
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="px-4 py-3">编号</th>
              <th className="px-4 py-3">客户</th>
              <th className="px-4 py-3">车型</th>
              <th className="px-4 py-3">设备数</th>
              <th className="px-4 py-3">总价</th>
              <th className="px-4 py-3">状态</th>
              <th className="px-4 py-3">提交时间</th>
              <th className="px-4 py-3">操作</th>
            </tr>
          </thead>
          <tbody>
            {configs.map((c: any) => (
              <tr key={c.id} className="border-t hover:bg-gray-50">
                <td className="px-4 py-3 font-mono text-xs">{c.id.slice(0, 8)}</td>
                <td className="px-4 py-3">
                  <div>{c.customerName || '-'}</div>
                  <div className="text-xs text-gray-400">{c.customerPhone || ''}</div>
                </td>
                <td className="px-4 py-3">{c.truckModel?.name}</td>
                <td className="px-4 py-3">{c.items?.length || 0}</td>
                <td className="px-4 py-3 font-medium text-blue-600">{formatPrice(c.totalPrice)}</td>
                <td className="px-4 py-3">
                  <span className={cn('text-xs px-2 py-0.5 rounded-full', statusMap[c.status]?.cls)}>
                    {statusMap[c.status]?.label}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-500 text-xs">{new Date(c.createdAt).toLocaleString('zh-CN')}</td>
                <td className="px-4 py-3">
                  {c.status === 'submitted' && (
                    <button
                      onClick={() => statusMut.mutate({ id: c.id, status: 'confirmed' })}
                      className="text-xs px-2 py-1 bg-green-500 text-white rounded hover:bg-green-600"
                    >
                      确认
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {configs.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-gray-400">暂无订单</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
