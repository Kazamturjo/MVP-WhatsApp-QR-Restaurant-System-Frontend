import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { menuApi, ordersApi, settingsApi } from "../utils/api";
import { useCartStore } from "../utils/store";
import { buildWhatsAppUrl, formatCurrency } from "../utils/helpers";
import CartDrawer from "../components/CartDrawer";
import Toast from "../components/Toast";
import Spinner from "../components/Spinner";

const CATEGORIES = [
  "All",
  "Rice",
  "Chicken",
  "Beef",
  "Fish",
  "Snacks",
  "Drinks",
  "Dessert",
];

export default function MenuPage() {
  const [searchParams] = useSearchParams();
  const tableId = searchParams.get("table") || "T01";

  const [menu, setMenu] = useState([]);
  const [settings, setSettings] = useState({
    restaurantName: "Dhaka Kitchen",
    whatsappNumber: "8801779012227",
  });
  const [loading, setLoading] = useState(true);
  const [cat, setCat] = useState("All");
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [ordering, setOrdering] = useState(false);

  const { items: cartItems, addItem, total, count } = useCartStore();

  useEffect(() => {
    Promise.all([menuApi.getAll(), settingsApi.get()])
      .then(([menuRes, settingsRes]) => {
        setMenu(menuRes.data || []);
        setSettings(settingsRes.data || {});
      })
      .catch(() => setToast({ message: "Failed to load menu", type: "error" }))
      .finally(() => setLoading(false));
  }, []);

  const handleAdd = useCallback(
    (item) => {
      addItem(item);
      setToast({ message: `${item.name} added to cart`, type: "success" });
    },
    [addItem],
  );

  const handleWhatsApp = useCallback(async () => {
    if (!cartItems.length) return;
    setOrdering(true);
    try {
      // Save order to backend
      await ordersApi.create({
        tableId,
        items: cartItems.map((i) => ({
          name: i.name,
          qty: i.qty,
          price: i.price,
        })),
        total,
        phone: "WhatsApp",
      });
      // Open WhatsApp
      const url = buildWhatsAppUrl(
        cartItems,
        total,
        tableId,
        settings.whatsappNumber,
      );
      window.open(url, "_blank");
      useCartStore.getState().clearCart();
      setCartOpen(false);
      setToast({ message: "Order placed! Opening WhatsApp…", type: "success" });
    } catch {
      setToast({
        message: "Failed to save order, but WhatsApp opened",
        type: "warning",
      });
      const url = buildWhatsAppUrl(
        cartItems,
        total,
        tableId,
        settings.whatsappNumber,
      );
      window.open(url, "_blank");
    } finally {
      setOrdering(false);
    }
  }, [cartItems, total, tableId, settings.whatsappNumber]);

  const filtered =
    cat === "All" ? menu : menu.filter((i) => i.category === cat);
  const availableCategories = CATEGORIES.filter(
    (c) => c === "All" || menu.some((i) => i.category === c),
  );

  return (
    <div className="min-h-screen bg-[#0d0d0a]">
      {/* Hero Header */}
      <div className="sticky top-0 z-50 bg-[#0d0d0a]/95 backdrop-blur-md border-b border-[#2a2215]">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-start justify-between gap-3">
          <div>
            <h1
              className="font-display text-gold leading-tight"
              style={{ fontSize: "clamp(20px,5vw,30px)" }}
            >
              {settings.restaurantName}
            </h1>
            <p className="text-xs text-zinc-500 mt-0.5">
              Table {tableId} · Scan &amp; Order
            </p>
          </div>
          <button
            onClick={() => setCartOpen(true)}
            className="relative flex items-center gap-2 bg-[#1a1508] border border-[#2a2215]
              hover:border-gold rounded-xl px-4 py-2.5 text-sm font-semibold text-gold
              transition-colors flex-shrink-0"
          >
            🛒 Cart
            {count > 0 && (
              <span
                className="absolute -top-2 -right-2 bg-gold text-[#0d0d0a] rounded-full
                text-xs font-black px-1.5 py-0 min-w-[20px] text-center leading-5"
              >
                {count}
              </span>
            )}
          </button>
        </div>

        {/* Category Tabs */}
        <div className="max-w-2xl mx-auto px-4 pb-3">
          <div
            className="flex gap-2 overflow-x-auto pb-1"
            style={{ scrollbarWidth: "none" }}
          >
            {availableCategories.map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                className="px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap
                  transition-all flex-shrink-0 border"
                style={{
                  background: cat === c ? "#c8a96e" : "transparent",
                  color: cat === c ? "#0d0d0a" : "#888",
                  borderColor: cat === c ? "#c8a96e" : "#333",
                }}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Menu Grid */}
      <div className="max-w-2xl mx-auto px-4 py-5 pb-28">
        {loading ? (
          <div className="flex justify-center py-20">
            <Spinner size={36} />
          </div>
        ) : filtered.length === 0 ? (
          <p className="text-center text-zinc-600 py-20">
            No items in this category
          </p>
        ) : (
          <div
            className="grid gap-4"
            style={{
              gridTemplateColumns:
                "repeat(auto-fill,minmax(min(100%,260px),1fr))",
            }}
          >
            {filtered.map((item, i) => (
              <div
                key={item.id}
                className="item-card bg-surface border border-[#2a2215] rounded-2xl overflow-hidden
                  animate-fade-up hover:border-[#3a3020] transition-colors"
                style={{ animationDelay: `${i * 0.05}s` }}
              >
                <div
                  className="item-thumb h-28 bg-[#1e1c12] flex items-center justify-center
                    text-6xl transition-transform duration-300 overflow-hidden"
                >
                  {item.image}
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-[#f5f0e8] text-sm mb-1">
                    {item.name}
                  </h3>
                  <p className="text-xs text-zinc-600 mb-3 leading-relaxed line-clamp-2">
                    {item.desc}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="font-display text-lg text-gold">
                      {formatCurrency(item.price)}
                    </span>
                    <button
                      onClick={() => handleAdd(item)}
                      className="btn-gold bg-gold text-[#0d0d0a] rounded-lg px-4 py-1.5
                        text-sm font-bold transition-all"
                    >
                      + Add
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Sticky cart bar */}
      {count > 0 && !cartOpen && (
        <div
          className="fixed bottom-0 left-0 right-0 z-40 px-4 pb-5 pt-2
          bg-gradient-to-t from-[#0d0d0a] to-transparent"
        >
          <button
            onClick={() => setCartOpen(true)}
            className="w-full max-w-2xl mx-auto flex items-center justify-between
              py-4 px-5 rounded-2xl font-bold text-[#0d0d0a] text-sm shadow-2xl transition-all"
            style={{
              background: "linear-gradient(135deg,#c8a96e,#a07840)",
              display: "flex",
            }}
          >
            <span className="bg-[#0d0d0a]/20 rounded-lg px-2 py-0.5 text-xs">
              {count} items
            </span>
            <span>View Order</span>
            <span className="font-display text-base">
              {formatCurrency(total)}
            </span>
          </button>
        </div>
      )}

      {cartOpen && (
        <CartDrawer
          onClose={() => setCartOpen(false)}
          onWhatsApp={handleWhatsApp}
          ordering={ordering}
        />
      )}

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
