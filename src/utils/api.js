import axios from "axios";

// ── Fallback data (used when backend is unreachable) ──────────────────────────
const FALLBACK_MENU = [
  {
    id: "m1",
    name: "Kacchi Biriyani",
    price: 320,
    category: "Rice",
    image: "🍚",
    desc: "Slow-cooked mutton with aromatic basmati",
    available: true,
  },
  {
    id: "m2",
    name: "Chicken Roast",
    price: 280,
    category: "Chicken",
    image: "🍗",
    desc: "Tender whole-leg roast, Dhaka style",
    available: true,
  },
  {
    id: "m3",
    name: "Beef Bhuna",
    price: 260,
    category: "Beef",
    image: "🥩",
    desc: "Slow-braised beef in rich masala gravy",
    available: true,
  },
  {
    id: "m4",
    name: "Hilsha Fry",
    price: 350,
    category: "Fish",
    image: "🐟",
    desc: "Crispy fried hilsha with mustard sauce",
    available: true,
  },
  {
    id: "m5",
    name: "Shahi Haleem",
    price: 180,
    category: "Snacks",
    image: "🍲",
    desc: "Slow-cooked wheat & lentil with beef",
    available: true,
  },
  {
    id: "m6",
    name: "Mango Lassi",
    price: 80,
    category: "Drinks",
    image: "🥭",
    desc: "Chilled mango yogurt drink",
    available: true,
  },
  {
    id: "m7",
    name: "Borhani",
    price: 60,
    category: "Drinks",
    image: "🥛",
    desc: "Spiced yogurt drink",
    available: true,
  },
  {
    id: "m8",
    name: "Firni",
    price: 120,
    category: "Dessert",
    image: "🍮",
    desc: "Rose-scented rice pudding in clay pot",
    available: true,
  },
];

const FALLBACK_SETTINGS = {
  restaurantName: "Dhaka Kitchen",
  whatsappNumber: "8801779012227",
  address: "Dhaka, Bangladesh",
  openHours: "11:00 AM – 11:00 PM",
  currency: "৳",
};

// ── Axios instance ────────────────────────────────────────────────────────────
const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 5000,
  headers: { "Content-Type": "application/json" },
});

// Attach admin PIN header automatically
api.interceptors.request.use((config) => {
  const pin = localStorage.getItem("adminPin");
  if (pin) config.headers["x-admin-pin"] = pin;
  return config;
});

// Normalize responses — always return { success, data }
api.interceptors.response.use(
  (res) => res.data,
  (err) => {
    const msg = err.response?.data?.error || err.message || "Network error";
    return Promise.reject(new Error(msg));
  },
);

// ── Menu API ──────────────────────────────────────────────────────────────────
export const menuApi = {
  getAll: async () => {
    try {
      const res = await api.get("/menu");
      // Backend returns { success, data } — handle both shapes
      return { data: res.data ?? res };
    } catch (err) {
      console.warn("menuApi.getAll failed, using fallback data:", err.message);
      return { data: FALLBACK_MENU };
    }
  },

  add: (item) => api.post("/menu", item),
  update: (id, data) => api.put(`/menu/${id}`, data),
  delete: (id) => api.delete(`/menu/${id}`),
};

// ── Orders API ────────────────────────────────────────────────────────────────
export const ordersApi = {
  getAll: async () => {
    const res = await api.get("/orders");
    return { data: res.data ?? res };
  },

  create: async (order) => {
    try {
      const res = await api.post("/orders", order);
      return { data: res.data ?? res };
    } catch (err) {
      // Don't block WhatsApp opening if backend save fails
      console.warn("ordersApi.create failed:", err.message);
      throw err;
    }
  },

  updateStatus: (id, status) => api.patch(`/orders/${id}/status`, { status }),
  delete: (id) => api.delete(`/orders/${id}`),
};

// ── Settings API ──────────────────────────────────────────────────────────────
export const settingsApi = {
  get: async () => {
    try {
      const res = await api.get("/settings");
      return { data: res.data ?? res };
    } catch (err) {
      console.warn("settingsApi.get failed, using fallback:", err.message);
      return { data: FALLBACK_SETTINGS };
    }
  },

  update: (data) => api.put("/settings", data),

  verifyPin: async (pin) => {
    try {
      const res = await api.post("/settings/auth/verify-pin", { pin });
      return res;
    } catch (err) {
      // Offline fallback: accept hardcoded PIN so admin can still log in
      if (pin === (import.meta.env.VITE_ADMIN_PIN || "1234")) {
        return { success: true };
      }
      throw err;
    }
  },
};

export default api;
