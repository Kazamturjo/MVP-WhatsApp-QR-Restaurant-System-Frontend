import { useCartStore } from "../utils/store";
import { formatCurrency } from "../utils/helpers";

export default function CartDrawer({ onClose, onWhatsApp }) {
  const { items, changeQty } = useCartStore();

  const count = items.reduce((sum, item) => sum + item.qty, 0);

  // calculate total price
  const total = items.reduce((sum, item) => sum + item.price * item.qty, 0);

  return (
    <div className="fixed inset-0 z-[800]">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Drawer panel */}
      <div
        className="absolute right-0 top-0 bottom-0 w-full max-w-sm bg-[#161610]
          border-l border-[#2a2215] animate-slide-in flex flex-col shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#2a2215]">
          <div>
            <h2 className="font-display text-xl text-gold">Your Order</h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              {count} item{count !== 1 ? "s" : ""}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-zinc-600 hover:text-zinc-300 text-2xl leading-none transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-5 py-3">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-3 text-zinc-600">
              <span className="text-5xl">🛒</span>
              <p className="text-sm">Your cart is empty</p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-3 py-3 border-b border-[#1e1e15] last:border-0"
              >
                <span className="text-3xl flex-shrink-0">{item.image}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[#f5f0e8] truncate">
                    {item.name}
                  </p>
                  <p className="text-xs text-gold mt-0.5">
                    {formatCurrency(item.price)} × {item.qty} ={" "}
                    <span className="font-semibold">
                      {formatCurrency(item.price * item.qty)}
                    </span>
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={() => changeQty(item.id, -1)}
                    className="w-7 h-7 rounded-lg border border-[#333] bg-[#1e1e15]
                      text-gold text-base flex items-center justify-center hover:border-gold transition-colors"
                  >
                    −
                  </button>
                  <span className="text-[#f5f0e8] font-bold w-5 text-center text-sm">
                    {item.qty}
                  </span>
                  <button
                    onClick={() => changeQty(item.id, 1)}
                    className="w-7 h-7 rounded-lg border border-[#333] bg-[#1e1e15]
                      text-gold text-base flex items-center justify-center hover:border-gold transition-colors"
                  >
                    +
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-[#2a2215] space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-zinc-400 text-sm">Order Total</span>
            <span className="font-display text-2xl text-gold">
              {formatCurrency(total)}
            </span>
          </div>
          <button
            onClick={onWhatsApp}
            disabled={items.length === 0}
            className="w-full py-3.5 rounded-xl font-bold text-sm text-white flex items-center
              justify-center gap-2 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            style={{ background: "linear-gradient(135deg,#25D366,#128C7E)" }}
          >
            📲 Send Order via WhatsApp
          </button>
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-xl text-sm text-zinc-500 hover:text-zinc-300
              border border-[#2a2215] hover:border-[#444] transition-colors"
          >
            Continue Browsing
          </button>
        </div>
      </div>
    </div>
  );
}
