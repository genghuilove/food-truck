import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { ConfiguratorPage } from './pages/ConfiguratorPage';
import { AdminPage } from './pages/AdminPage';
import { Dashboard } from './components/admin/Dashboard';
import { EquipmentManager } from './components/admin/EquipmentManager';
import { TruckManager } from './components/admin/TruckManager';
import { ColorManager } from './components/admin/ColorManager';
import { OrderManager } from './components/admin/OrderManager';
import { AdminLayout } from './components/admin/AdminLayout';
import { useAdminStore } from './stores/useAdminStore';
import { AdminLogin } from './components/admin/AdminLogin';

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30000 } },
});

function AdminGuard({ children }: { children: React.ReactNode }) {
  const token = useAdminStore((s) => s.token);
  if (!token) return <AdminLogin />;
  return <>{children}</>;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<ConfiguratorPage />} />
          <Route path="/admin" element={<AdminGuard><AdminLayout /></AdminGuard>}>
            <Route index element={<Dashboard />} />
            <Route path="equipments" element={<EquipmentManager />} />
            <Route path="trucks" element={<TruckManager />} />
            <Route path="colors" element={<ColorManager />} />
            <Route path="orders" element={<OrderManager />} />
          </Route>
        </Routes>
      </BrowserRouter>
      <Toaster position="top-center" />
    </QueryClientProvider>
  );
}

export default App;
