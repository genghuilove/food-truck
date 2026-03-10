import { NavLink, Outlet } from 'react-router-dom';
import { useAdminStore } from '../../stores/useAdminStore';
import { LayoutDashboard, Box, Truck, Palette, ShoppingCart, LogOut } from 'lucide-react';
import { cn } from '../../lib/utils';

const navItems = [
  { to: '/admin', icon: LayoutDashboard, label: '仪表盘', end: true },
  { to: '/admin/equipments', icon: Box, label: '设备管理' },
  { to: '/admin/trucks', icon: Truck, label: '车型管理' },
  { to: '/admin/colors', icon: Palette, label: '颜色管理' },
  { to: '/admin/orders', icon: ShoppingCart, label: '订单管理' },
];

export function AdminLayout() {
  const logout = useAdminStore((s) => s.logout);
  const user = useAdminStore((s) => s.user);

  return (
    <div className="flex h-screen bg-gray-100">
      <aside className="w-56 bg-gray-900 text-white flex flex-col">
        <div className="p-4 border-b border-gray-700">
          <h1 className="text-lg font-bold">餐车管理后台</h1>
          <p className="text-xs text-gray-400 mt-1">{user?.username}</p>
        </div>
        <nav className="flex-1 py-4">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => cn(
                'flex items-center gap-3 px-4 py-2.5 text-sm transition',
                isActive ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-800'
              )}
            >
              <item.icon size={18} />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-gray-700">
          <button
            onClick={logout}
            className="flex items-center gap-2 text-gray-400 hover:text-white text-sm transition"
          >
            <LogOut size={16} /> 退出登录
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}
