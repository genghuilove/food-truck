import { useQuery } from '@tanstack/react-query';
import { fetchDashboard } from '../../api';
import { formatPrice } from '../../lib/utils';

export function Dashboard() {
  const { data, isLoading } = useQuery({ queryKey: ['dashboard'], queryFn: fetchDashboard });

  if (isLoading) return <div className="p-8 text-gray-500">加载中...</div>;
  if (!data) return null;

  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold mb-6">仪表盘</h2>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <StatCard title="今日新增方案" value={data.todayConfigurations} color="blue" />
        <StatCard title="本月提交订单" value={data.monthlySubmissions} color="green" />
        <StatCard title="平均方案价格" value={formatPrice(data.averagePrice)} color="purple" />
        <StatCard title="总方案数" value={data.truckDistribution.reduce((s: number, t: any) => s + t.count, 0)} color="orange" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3 className="font-semibold mb-4">热门设备 TOP5</h3>
          {data.topEquipments.length === 0 ? (
            <p className="text-gray-400 text-sm">暂无数据</p>
          ) : (
            <div className="space-y-3">
              {data.topEquipments.map((eq: any, i: number) => (
                <div key={i} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-gray-400 w-5">#{i + 1}</span>
                    <span className="text-sm">{eq.name}</span>
                  </div>
                  <span className="text-sm font-medium text-blue-600">{eq.count} 次</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3 className="font-semibold mb-4">车型分布</h3>
          {data.truckDistribution.length === 0 ? (
            <p className="text-gray-400 text-sm">暂无数据</p>
          ) : (
            <div className="space-y-3">
              {data.truckDistribution.map((t: any, i: number) => {
                const total = data.truckDistribution.reduce((s: number, x: any) => s + x.count, 0);
                const pct = total > 0 ? (t.count / total * 100).toFixed(0) : 0;
                return (
                  <div key={i}>
                    <div className="flex justify-between text-sm mb-1">
                      <span>{t.name}</span>
                      <span className="text-gray-500">{t.count} ({pct}%)</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div className="bg-blue-500 rounded-full h-2" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, color }: { title: string; value: string | number; color: string }) {
  const colors: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-600 border-blue-200',
    green: 'bg-green-50 text-green-600 border-green-200',
    purple: 'bg-purple-50 text-purple-600 border-purple-200',
    orange: 'bg-orange-50 text-orange-600 border-orange-200',
  };
  return (
    <div className={`rounded-xl p-5 border ${colors[color]}`}>
      <p className="text-sm opacity-80">{title}</p>
      <p className="text-2xl font-bold mt-1">{value}</p>
    </div>
  );
}
