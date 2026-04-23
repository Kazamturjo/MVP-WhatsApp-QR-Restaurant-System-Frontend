import { useState } from "react";
import QRCode from "../components/QRCode";
import Toast from "../components/Toast";

const TABLES = ["T01","T02","T03","T04","T05","T06","T07","T08","T09","T10"];

export default function AdminQR() {
  const [selected, setSelected] = useState(null);
  const [toast, setToast] = useState(null);

  const baseUrl = `${window.location.origin}/menu`;

  const copyLink = (tableId) => {
    const url = `${baseUrl}?table=${tableId}`;
    navigator.clipboard.writeText(url)
      .then(() => setToast({ message: `Link for ${tableId} copied!`, type: "success" }))
      .catch(() => setToast({ message: "Copy failed", type: "error" }));
  };

  return (
    <div className="animate-fade-up">
      <div className="mb-6">
        <h2 className="font-display text-gold text-xl mb-1">QR Code Generator</h2>
        <p className="text-zinc-500 text-sm">Each table gets its own scan-to-order QR link.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-8">
        {TABLES.map((t) => (
          <button
            key={t}
            onClick={() => setSelected(selected === t ? null : t)}
            className="border rounded-xl p-4 text-left transition-all"
            style={{
              background: selected === t ? "rgba(200,169,110,0.1)" : "#161610",
              borderColor: selected === t ? "#c8a96e" : "#2a2215",
            }}
          >
            <div className="font-bold text-[#f5f0e8] text-sm">Table {t}</div>
            <div className="text-xs text-zinc-600 mt-0.5 font-mono-custom truncate">
              /menu?table={t}
            </div>
          </button>
        ))}
      </div>

      {selected && (
        <div className="bg-[#161610] border border-[#2a2215] rounded-2xl p-6 flex flex-col
          items-center gap-5 max-w-xs mx-auto animate-fade-up">
          <div className="font-display text-gold text-lg">Table {selected}</div>

          <div className="p-3 bg-white rounded-2xl shadow-xl shadow-gold/10">
            <QRCode value={`${baseUrl}?table=${selected}`} size={180} />
          </div>

          <div className="text-xs text-zinc-600 font-mono-custom text-center break-all">
            {baseUrl}?table={selected}
          </div>

          <div className="flex gap-2 w-full">
            <button
              onClick={() => copyLink(selected)}
              className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-gold
                border border-[#2a2215] hover:border-gold transition-colors bg-[#0d0d0a]"
            >
              ⧉ Copy Link
            </button>
            <a
              href={`/menu?table=${selected}`}
              target="_blank"
              rel="noreferrer"
              className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-center
                bg-gold text-[#0d0d0a] hover:brightness-110 transition-all"
            >
              Preview ↗
            </a>
          </div>

          <p className="text-xs text-zinc-700 text-center">
            Print this QR and place it on Table {selected}.<br />
            Customers scan → browse menu → order via WhatsApp.
          </p>
        </div>
      )}

      {!selected && (
        <p className="text-center text-zinc-700 text-sm py-8">
          Select a table above to view its QR code
        </p>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
