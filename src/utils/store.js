import { create } from "zustand";
import { persist } from "zustand/middleware";

// ── Cart Store ────────────────────────────────────────────────────────────────
export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],

      addItem: (item) => {
        const existing = get().items.find((i) => i.id === item.id);
        if (existing) {
          set((s) => ({
            items: s.items.map((i) =>
              i.id === item.id ? { ...i, qty: i.qty + 1 } : i,
            ),
          }));
        } else {
          set((s) => ({ items: [...s.items, { ...item, qty: 1 }] }));
        }
      },

      changeQty: (id, delta) => {
        set((s) => ({
          items: s.items
            .map((i) => (i.id === id ? { ...i, qty: i.qty + delta } : i))
            .filter((i) => i.qty > 0),
        }));
      },

      clearCart: () => set({ items: [] }),
    }),
    {
      name: "restaurant-cart",
      // Only persist items array
      partialize: (state) => ({ items: state.items }),
    },
  ),
);

// ── Admin Auth Store ──────────────────────────────────────────────────────────
export const useAdminStore = create((set) => ({
  isAuthenticated: !!localStorage.getItem("adminPin"),

  login: (pin) => {
    localStorage.setItem("adminPin", String(pin));
    set({ isAuthenticated: true });
  },

  logout: () => {
    localStorage.removeItem("adminPin");
    set({ isAuthenticated: false });
  },
}));
