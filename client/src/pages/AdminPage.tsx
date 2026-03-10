import { useAdminStore } from '../stores/useAdminStore';
import { AdminLogin } from '../components/admin/AdminLogin';
import { AdminLayout } from '../components/admin/AdminLayout';

export function AdminPage() {
  const isAuth = useAdminStore((s) => s.isAuth)();

  if (!isAuth) return <AdminLogin />;
  return <AdminLayout />;
}
