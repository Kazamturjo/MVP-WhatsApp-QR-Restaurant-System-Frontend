import { useState, useEffect } from "react";
import { settingsApi } from "../utils/api";
import { useAdminStore } from "../utils/store";
import { useNavigate } from "react-router-dom";
import Toast from "../components/Toast";
import Spinner from "../components/Spinner";

export default function AdminSettings() {
  const [form, setForm] = useState({
    restaurantName: "",
    whatsappNumber: "",
    address: "",
    openHours: "",
    currency: "৳",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const logout = useAdminStore((s) => s.logout);
  const navigate = useNavigate();

  useEffect(() => {
    settingsApi
      .get()
      .then((res) => setForm(res.data || {}))
      .catch(() =>
        setToast({ message: "Failed to load settings", type: "error" }),
      )
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await settingsApi.update(form);
      setToast({ message: "Settings saved!", type: "success" });
    } catch {
      setToast({ message: "Failed to save", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/admin");
  };

  if (loading)
    return (
      <div className="flex justify-center py-20">
        <Spinner size={32} />
      </div>
    );

  return (
    <div className="animate-fade-up max-w-lg">
      <h2 className="font-display text-gold text-xl mb-6">
        Restaurant Settings
      </h2>

      <div className="space-y-4">
        {[
          { key: "restaurantName", label: "Restaurant Name" },
          {
            key: "whatsappNumber",
            label: "WhatsApp Number",
            hint: "International format, no + (e.g. 8801779012227)",
          },
          { key: "address", label: "Address" },
          {
            key: "openHours",
            label: "Opening Hours",
            placeholder: "11:00 AM – 11:00 PM",
          },
        ].map((f) => (
          <div key={f.key}>
            <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1.5">
              {f.label}
            </label>
            <input
              value={form[f.key] || ""}
              onChange={(e) =>
                setForm((p) => ({ ...p, [f.key]: e.target.value }))
              }
              placeholder={f.placeholder || ""}
              className="w-full bg-[#0d0d0a] border border-[#2a2215] rounded-xl px-3 py-2.5
                text-sm text-[#f5f0e8] outline-none focus:border-gold transition-colors"
            />
            {f.hint && <p className="text-xs text-zinc-600 mt-1">{f.hint}</p>}
          </div>
        ))}
      </div>

      <button
        onClick={handleSave}
        disabled={saving}
        className="btn-gold mt-6 bg-gold text-[#0d0d0a] rounded-xl px-6 py-2.5 text-sm
          font-bold transition-all disabled:opacity-50 flex items-center gap-2"
      >
        {saving && <Spinner size={14} color="#0d0d0a" />}
        Save Settings
      </button>

      <div className="mt-10 pt-6 border-t border-[#2a2215]">
        <h3 className="text-sm font-semibold text-zinc-400 mb-3">
          Danger Zone
        </h3>
        <button
          onClick={handleLogout}
          className="px-5 py-2 rounded-xl text-sm text-red-400 border border-red-900/50
            bg-red-900/20 hover:bg-red-900/40 transition-colors"
        >
          🔓 Logout
        </button>
      </div>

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
