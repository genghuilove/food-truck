import { create } from 'zustand';

interface AdminState {
  token: string | null;
  user: { id: string; username: string; role: string } | null;
  login: (token: string, user: any) => void;
  logout: () => void;
  isAuth: () => boolean;
}

export const useAdminStore = create<AdminState>((set, get) => ({
  token: localStorage.getItem('admin_token'),
  user: JSON.parse(localStorage.getItem('admin_user') || 'null'),

  login: (token, user) => {
    localStorage.setItem('admin_token', token);
    localStorage.setItem('admin_user', JSON.stringify(user));
    set({ token, user });
  },

  logout: () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    set({ token: null, user: null });
  },

  isAuth: () => !!get().token,
}));
