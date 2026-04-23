import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { settingsApi } from "../utils/api";
import { useAdminStore } from "../utils/store";
import Spinner from "../components/Spinner";

export default function AdminLogin() {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const login = useAdminStore((s) => s.login);

  const handleSubmit = async () => {
    if (pin.length < 4) { setError("Enter a 4-digit PIN"); return; }
    setLoading(true); setError("");
    try {
      await settingsApi.verifyPin(pin);
      login(pin);
      navigate("/admin/orders");
    } catch {
      setError("Incorrect PIN. Try again.");
      setPin("");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a08] flex items-center justify-center px-4">
      <div className="w-full max-w-sm bg-[#161610] border border-[#2a2215] rounded-2xl p-8 text-center
        shadow-2xl animate-fade-up">
        <div className="text-5xl mb-4">🔐</div>
        <h1 className="font-display text-2xl text-gold mb-1">Admin Login</h1>
        <p className="text-zinc-500 text-sm mb-8">Enter your 4-digit PIN to access the dashboard</p>

        <input
          type="password"
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
          onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
          placeholder="• • • •"
          maxLength={4}
          className="w-full bg-[#0d0d0a] border border-[#2a2215] rounded-xl px-4 py-3
            text-center text-2xl tracking-[1rem] text-[#f5f0e8] outline-none
            focus:border-gold transition-colors mb-3 font-mono-custom"
        />

        {error && (
          <p className="text-red-400 text-sm mb-4">{error}</p>
        )}

        <button
          onClick={handleSubmit}
          disabled={loading || pin.length < 4}
          className="btn-gold w-full py-3 rounded-xl bg-gold text-[#0d0d0a] font-bold
            text-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed flex
            items-center justify-center gap-2"
        >
          {loading ? <Spinner size={18} color="#0d0d0a" /> : null}
          {loading ? "Verifying…" : "Unlock Dashboard"}
        </button>

        <p className="text-zinc-700 text-xs mt-6">
          Demo PIN: <span className="text-zinc-500 font-mono-custom">1234</span>
        </p>
      </div>
    </div>
  );
}
