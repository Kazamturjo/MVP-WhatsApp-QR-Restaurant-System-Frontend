import { useEffect } from "react";

const COLORS = {
  success: "bg-emerald-900 border-emerald-700 text-emerald-100",
  error:   "bg-red-900   border-red-700   text-red-100",
  info:    "bg-blue-900  border-blue-700  text-blue-100",
  warning: "bg-amber-900 border-amber-700 text-amber-100",
};

export default function Toast({ message, type = "info", onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3400);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <div className={`fixed bottom-7 left-1/2 z-[9999] animate-toast border rounded-xl px-5 py-3
      text-sm font-medium shadow-2xl whitespace-nowrap ${COLORS[type] || COLORS.info}`}>
      {message}
    </div>
  );
}
