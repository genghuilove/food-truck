import api from './client';

// 前台 API
export const fetchTrucks = () => api.get('/trucks').then(r => r.data);
export const fetchTruck = (id: string) => api.get(`/trucks/${id}`).then(r => r.data);
export const fetchEquipments = () => api.get('/equipments').then(r => r.data);
export const fetchCategories = () => api.get('/categories').then(r => r.data);
export const fetchColors = () => api.get('/colors').then(r => r.data);

export const createConfiguration = (data: any) => api.post('/configurations', data).then(r => r.data);
export const updateConfiguration = (id: string, data: any) => api.put(`/configurations/${id}`, data).then(r => r.data);
export const getConfiguration = (id: string) => api.get(`/configurations/${id}`).then(r => r.data);
export const submitConfiguration = (id: string, data: any) => api.post(`/configurations/${id}/submit`, data).then(r => r.data);
export const validatePlacement = (data: any) => api.post('/validate-placement', data).then(r => r.data);

// 后台 API
export const adminLogin = (data: { username: string; password: string }) =>
  api.post('/admin/login', data).then(r => r.data);
export const fetchAdminEquipments = () => api.get('/admin/equipments').then(r => r.data);
export const createAdminEquipment = (data: any) => api.post('/admin/equipments', data).then(r => r.data);
export const updateAdminEquipment = (id: string, data: any) => api.put(`/admin/equipments/${id}`, data).then(r => r.data);
export const deleteAdminEquipment = (id: string) => api.delete(`/admin/equipments/${id}`).then(r => r.data);
export const uploadEquipmentModel = (id: string, file: File) => {
  const fd = new FormData();
  fd.append('model', file);
  return api.post(`/admin/equipments/${id}/upload-model`, fd).then(r => r.data);
};
export const uploadTruckModel = (id: string, file: File) => {
  const fd = new FormData();
  fd.append('model', file);
  return api.post(`/admin/trucks/${id}/upload-model`, fd).then(r => r.data);
};
export const fetchAdminTrucks = () => api.get('/admin/trucks').then(r => r.data);
export const createAdminTruck = (data: any) => api.post('/admin/trucks', data).then(r => r.data);
export const updateAdminTruck = (id: string, data: any) => api.put(`/admin/trucks/${id}`, data).then(r => r.data);
export const fetchAdminColors = () => api.get('/admin/colors').then(r => r.data);
export const createAdminColor = (data: any) => api.post('/admin/colors', data).then(r => r.data);
export const updateAdminColor = (id: string, data: any) => api.put(`/admin/colors/${id}`, data).then(r => r.data);
export const fetchAdminConfigurations = () => api.get('/admin/configurations').then(r => r.data);
export const updateConfigStatus = (id: string, data: any) => api.put(`/admin/configurations/${id}/status`, data).then(r => r.data);
export const fetchDashboard = () => api.get('/admin/dashboard').then(r => r.data);
