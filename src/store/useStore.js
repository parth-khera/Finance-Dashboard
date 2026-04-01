import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { INITIAL_TRANSACTIONS } from '../data/mockData';

export const useStore = create(
  persist(
    (set, get) => ({
      transactions: INITIAL_TRANSACTIONS,
      role: 'admin',
      dark: true,
      activeTab: 'dashboard',
      filters: { search: '', category: 'all', type: 'all', month: 'all' },
      sort: { field: 'date', dir: 'desc' },

      setRole: (role) => set({ role }),
      toggleDark: () => {
        const dark = !get().dark;
        set({ dark });
        document.documentElement.classList.toggle('dark', dark);
      },
      setTab: (activeTab) => set({ activeTab }),
      setFilter: (patch) => set(s => ({ filters: { ...s.filters, ...patch } })),
      setSort: (sort) => set({ sort }),
      addTransaction: (t) => set(s => ({ transactions: [t, ...s.transactions] })),
      editTransaction: (t) => set(s => ({
        transactions: s.transactions.map(x => x.id === t.id ? t : x),
      })),
      deleteTransaction: (id) => set(s => ({
        transactions: s.transactions.filter(x => x.id !== id),
      })),
    }),
    {
      name: 'financeiq',
      onRehydrateStorage: () => (state) => {
        if (state) document.documentElement.classList.toggle('dark', state.dark);
      },
    }
  )
);
