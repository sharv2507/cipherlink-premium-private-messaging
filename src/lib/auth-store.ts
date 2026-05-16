import { create } from 'zustand';
import type { User } from '@shared/types';
interface AuthState {
  user: User | null;
  login: (user: User) => void;
  logout: () => void;
}
export const useAuthStore = create<AuthState>((set) => ({
  user: JSON.parse(localStorage.getItem('cipherlink_user') || 'null'),
  login: (user) => {
    localStorage.setItem('cipherlink_user', JSON.stringify(user));
    set({ user });
  },
  logout: () => {
    localStorage.removeItem('cipherlink_user');
    set({ user: null });
  },
}));