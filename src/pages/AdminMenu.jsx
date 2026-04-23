import { useState, useEffect } from "react";
import { menuApi } from "../utils/api";
import { formatCurrency } from "../utils/helpers";
import Toast from "../components/Toast";
import Spinner from "../components/Spinner";

const CATEGORIES = ["Rice", "Chicken", "Beef", "Fish", "Snacks", "Drinks", "Dessert"];
const EMOJIS = ["🍚","🍗","🥩","🐟","🍲","🥭","🥛","🍮","🍜","🍛","🥗","🍱","🧆","🫓","☕","🧃"];

const EMPTY_FORM = { name: "", price: "", category: "Rice", image: "🍽️", desc: "", available: true };

export default function AdminMenu() {
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [toast, setToast] = useState(null);
  const [filterCat, setFilterCat] = useState("All");

  useEffect(() => {
    menuApi.getAll()
      .then((res) => setMenu(res.data || []))
      .catch(() => setToast({ message: "Failed to load menu", type: "error" }))
      .finally(() => setLoading(false));
  }, []);

  const openAdd = () => { setEditing(null); setForm(EMPTY_FORM); setShowForm(true); };
  const openEdit = (item) => {
    setEditing(item);
    setForm({ name: item.name, price: String(item.price), category: item.category,
               image: item.image, desc: item.desc || "", available: item.available !== false });
    setShowForm(true);
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.price) {
      setToast({ message: "Name and price are required", type: "error" }); return;
    }
    setSaving(true);
    try {
      if (editing) {
        const res = await menuApi.update(editing.id, { ...form, price: Number(form.price) });
        setMenu((m) => m.map((i) => i.id === editing.id ? { ...i, ...res.data } : i));
        setToast({ message: "Item updated!", type: "success" });
      } else {
        const res = await menuApi.add({ ...form, price: Number(form.price) });
        setMenu((m) => [...m, res.data]);
        setToast({ message: "Item added!", type: "success" });
      }
      setShowForm(false); setEditing(null); setForm(EMPTY_FORM);
    } catch (e) {
      setToast({ message: e.message, type: "error" });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item) => {
    if (!confirm(`Delete "${item.name}"?`)) return;
    try {
      await menuApi.delete(item.id);
      setMenu((m) => m.filter((i) => i.id !== item.id));
      setToast({ message: "Item deleted", type: "info" });
    } catch {
      setToast({ message: "Failed to delete", type: "error" });
    }
  };

  const handleToggle = async (item) => {
    try {
      await menuApi.update(item.id, { available: !item.available });
      setMenu((m) => m.map((i) => i.id === item.id ? { ...i, available: !i.available } : i));
    } catch {
      setToast({ message: "Failed to toggle availability", type: "error" });
    }
  };

  const displayed = filterCat === "All" ? menu : menu.filter((i) => i.category === filterCat);

  return (
    <div className="animate-fade-up">
      {/* Toolbar */}
      <div className="flex items-center justify-between mb-5 gap-3 flex-wrap">
        <div className="flex gap-1.5 flex-wrap">
          {["All", ...CATEGORIES].map((c) => (
            <button key={c} onClick={() => setFilterCat(c)}
              className="px-3 py-1.5 rounded-full text-xs font-semibold border transition-all"
              style={{
                background: filterCat === c ? "#c8a96e" : "transparent",
                color: filterCat === c ? "#0d0d0a" : "#888",
                borderColor: filterCat === c ? "#c8a96e" : "#333",
              }}>
              {c}
            </button>
          ))}
        </div>
        <button onClick={openAdd}
          className="btn-gold bg-gold text-[#0d0d0a] rounded-xl px-5 py-2 text-sm
            font-bold transition-all flex-shrink-0">
          + Add Item
        </button>
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <div className="bg-[#161610] border border-gold/30 rounded-2xl p-5 mb-5 animate-fade-up">
          <h3 className="font-display text-gold text-lg mb-4">
            {editing ? "Edit Item" : "New Menu Item"}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Name" required>
              <input value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="e.g. Kacchi Biriyani" className={inputCls} />
            </Field>
            <Field label="Price (৳)" required>
              <input type="number" value={form.price} onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                placeholder="e.g. 320" className={inputCls} />
            </Field>
            <Field label="Category">
              <select value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                className={inputCls}>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </Field>
            <Field label="Emoji Icon">
              <div className="flex gap-1.5 flex-wrap">
                {EMOJIS.map((e) => (
                  <button key={e} type="button"
                    onClick={() => setForm((p) => ({ ...p, image: e }))}
                    className={`text-xl p-1 rounded-lg border transition-all ${form.image === e ? "border-gold bg-gold/20" : "border-[#333] bg-[#0d0d0a]"}`}>
                    {e}
                  </button>
                ))}
              </div>
            </Field>
            <Field label="Description" full>
              <input value={form.desc} onChange={(e) => setForm((p) => ({ ...p, desc: e.target.value }))}
                placeholder="Short description shown to customers" className={inputCls} />
            </Field>
          </div>
          <div className="flex gap-2 mt-4">
            <button onClick={handleSave} disabled={saving}
              className="btn-gold bg-gold text-[#0d0d0a] rounded-xl px-6 py-2.5 text-sm
                font-bold transition-all disabled:opacity-50 flex items-center gap-2">
              {saving && <Spinner size={14} color="#0d0d0a" />}
              {editing ? "Save Changes" : "Add Item"}
            </button>
            <button onClick={() => { setShowForm(false); setEditing(null); }}
              className="rounded-xl px-5 py-2.5 text-sm text-zinc-500 border border-[#333]
                hover:border-[#555] transition-colors">
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Items list */}
      {loading ? (
        <div className="flex justify-center py-20"><Spinner size={32} /></div>
      ) : (
        <div className="space-y-2">
          {displayed.map((item) => (
            <div key={item.id}
              className="flex items-center gap-3 bg-[#161610] border border-[#2a2215]
                rounded-xl px-4 py-3 hover:border-[#3a3020] transition-colors">
              <span className="text-3xl flex-shrink-0">{item.image}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-[#f5f0e8] text-sm">{item.name}</span>
                  <span className="text-xs text-zinc-600 border border-[#333] rounded-full px-2 py-0.5">
                    {item.category}
                  </span>
                  {!item.available && (
                    <span className="text-xs text-red-400 border border-red-900/50 rounded-full px-2 py-0.5 bg-red-900/20">
                      Unavailable
                    </span>
                  )}
                </div>
                <div className="text-xs text-zinc-600 mt-0.5 truncate">{item.desc}</div>
              </div>
              <span className="font-display text-gold text-base flex-shrink-0">
                {formatCurrency(item.price)}
              </span>
              <div className="flex gap-1.5 flex-shrink-0">
                <button onClick={() => handleToggle(item)}
                  className={`px-2.5 py-1 rounded-lg text-xs border transition-colors ${
                    item.available
                      ? "text-emerald-400 border-emerald-900/50 bg-emerald-900/20 hover:bg-emerald-900/40"
                      : "text-zinc-500 border-[#333] bg-[#1e1e15] hover:border-[#555]"
                  }`}>
                  {item.available ? "On" : "Off"}
                </button>
                <button onClick={() => openEdit(item)}
                  className="px-2.5 py-1 rounded-lg text-xs text-gold border border-[#333]
                    bg-[#1e1e15] hover:border-gold transition-colors">
                  Edit
                </button>
                <button onClick={() => handleDelete(item)}
                  className="px-2.5 py-1 rounded-lg text-xs text-red-500 border border-red-900/40
                    bg-red-900/20 hover:bg-red-900/40 transition-colors">
                  Del
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}

function Field({ label, children, required, full }) {
  return (
    <div className={full ? "sm:col-span-2" : ""}>
      <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1.5">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  );
}

const inputCls = "w-full bg-[#0d0d0a] border border-[#2a2215] rounded-xl px-3 py-2 text-sm " +
  "text-[#f5f0e8] outline-none focus:border-gold transition-colors font-body";
