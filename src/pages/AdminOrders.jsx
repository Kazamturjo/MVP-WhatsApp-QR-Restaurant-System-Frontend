import { useState, useEffect, useCallback } from "react";
import { ordersApi } from "../utils/api";
import { formatCurrency, formatTime } from "../utils/helpers";
import Toast from "../components/Toast";
import Spinner from "../components/Spinner";

const STATUS_STYLES = {
  pending:    { bg: "bg-amber-900/40",  text: "text-amber-300",  border: "border-amber-700/40",  label: "⏳ Pending"    },
  preparing:  { bg: "bg-blue-900/40",   text: "text-blue-300",   border: "border-blue-700/40",   label: "👨‍🍳 Preparing" },
  done:       { bg: "bg-emerald-900/40",text: "text-emerald-300",border: "border-emerald-700/40",label: "✓ Done"        },
  cancelled:  { bg: "bg-red-900/40",    text: "text-red-300",    border: "border-red-700/40",    label: "✕ Cancelled"  },
};

const NEXT_STATUS = { pending: "preparing", preparing: "done", done: "pending" };

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [filter, setFilter] = useState("all");

  const load = useCallback(() => {
    ordersApi.getAll()
      .then((res) => setOrders(res.data || []))
      .catch(() => setToast({ message: "Failed to load orders", type: "error" }))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); const t = setInterval(load, 15000); return () => clearInterval(t); }, [load]);

  const handleStatus = async (id, current) => {
    const next = NEXT_STATUS[current] || "pending";
    try {
      await ordersApi.updateStatus(id, next);
      setOrders((o) => o.map((r) => r.id === id ? { ...r, status: next } : r));
      setToast({ message: `Order marked as ${next}`, type: "success" });
    } catch {
      setToast({ message: "Failed to update status", type: "error" });
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this order?")) return;
    try {
      await ordersApi.delete(id);
      setOrders((o) => o.filter((r) => r.id !== id));
      setToast({ message: "Order deleted", type: "info" });
    } catch {
      setToast({ message: "Failed to delete order", type: "error" });
    }
  };

  const filtered = filter === "all" ? orders : orders.filter((o) => o.status === filter);
  const stats = {
    total: orders.length,
    pending: orders.filter((o) => o.status === "pending").length,
    preparing: orders.filter((o) => o.status === "preparing").length,
    done: orders.filter((o) => o.status === "done").length,
    revenue: orders.filter((o) => o.status === "done").reduce((s, o) => s + o.total, 0),
  };

  return (
    <div className="animate-fade-up">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {[
          { label: "Total Orders",  val: stats.total,            color: "text-gold"          },
          { label: "Pending",       val: stats.pending,          color: "text-amber-400"      },
          { label: "Preparing",     val: stats.preparing,        color: "text-blue-400"       },
          { label: "Revenue",       val: formatCurrency(stats.revenue), color: "text-emerald-400" },
        ].map((s) => (
          <div key={s.label} className="bg-[#161610] border border-[#2a2215] rounded-xl p-4">
            <div className={`font-display text-2xl ${s.color}`}>{s.val}</div>
            <div className="text-xs text-zinc-600 mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filter + Refresh */}
      <div className="flex items-center gap-2 flex-wrap mb-4">
        {["all", "pending", "preparing", "done", "cancelled"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className="px-3 py-1.5 rounded-full text-xs font-semibold border capitalize transition-all"
            style={{
              background: filter === f ? "#c8a96e" : "transparent",
              color: filter === f ? "#0d0d0a" : "#888",
              borderColor: filter === f ? "#c8a96e" : "#333",
            }}
          >
            {f === "all" ? `All (${orders.length})` : f}
          </button>
        ))}
        <button onClick={load} className="ml-auto text-xs text-zinc-500 hover:text-gold transition-colors">
          ↻ Refresh
        </button>
      </div>

      {/* Orders list */}
      {loading ? (
        <div className="flex justify-center py-20"><Spinner size={32} /></div>
      ) : filtered.length === 0 ? (
        <p className="text-center text-zinc-600 py-20 text-sm">No orders found</p>
      ) : (
        <div className="space-y-3">
          {filtered.map((order) => {
            const s = STATUS_STYLES[order.status] || STATUS_STYLES.pending;
            return (
              <div key={order.id}
                className="bg-[#161610] border border-[#2a2215] rounded-xl p-4
                  hover:border-[#3a3020] transition-colors">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-[#f5f0e8]">Table {order.tableId}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full border font-semibold
                        ${s.bg} ${s.text} ${s.border}`}>
                        {s.label}
                      </span>
                    </div>
                    <div className="text-xs text-zinc-600 mt-1 space-x-3">
                      <span>#{order.orderId || order.id}</span>
                      <span>{formatTime(order.createdAt)}</span>
                      {order.phone !== "—" && <span>📞 {order.phone}</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="font-display text-lg text-gold">{formatCurrency(order.total)}</span>
                  </div>
                </div>

                {/* Items */}
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {(order.items || []).map((it, i) => (
                    <span key={i}
                      className="bg-[#1e1c12] border border-[#2a2215] rounded-md
                        px-2 py-0.5 text-xs text-zinc-400">
                      {it.name} ×{it.qty}
                    </span>
                  ))}
                </div>

                {/* Actions */}
                {order.status !== "cancelled" && (
                  <div className="flex gap-2 mt-3">
                    <button
                      onClick={() => handleStatus(order.id, order.status)}
                      className="flex-1 py-1.5 rounded-lg text-xs font-bold border transition-all
                        hover:brightness-110"
                      style={{
                        background: order.status === "pending" ? "#92400e33" :
                                    order.status === "preparing" ? "#1e3a5f33" : "#064e3b33",
                        color: order.status === "pending" ? "#fde68a" :
                               order.status === "preparing" ? "#93c5fd" : "#6ee7b7",
                        borderColor: order.status === "pending" ? "#92400e66" :
                                     order.status === "preparing" ? "#1e40af66" : "#065f4666",
                      }}
                    >
                      {order.status === "pending" ? "→ Mark Preparing" :
                       order.status === "preparing" ? "→ Mark Done" : "↺ Reopen"}
                    </button>
                    <button
                      onClick={() => handleDelete(order.id)}
                      className="px-3 py-1.5 rounded-lg text-xs text-red-500 border border-red-900/40
                        bg-red-900/20 hover:bg-red-900/40 transition-colors"
                    >
                      Del
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
