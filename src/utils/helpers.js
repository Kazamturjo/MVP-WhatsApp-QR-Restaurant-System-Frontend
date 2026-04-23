export function buildWhatsAppUrl(items, total, tableId, waNumber) {
  const lines = items
    .map((i) => `• ${i.name} ×${i.qty} = ৳${i.price * i.qty}`)
    .join("%0A");

  const safeTotal =
    typeof total === "number"
      ? total
      : items.reduce((sum, i) => sum + i.price * i.qty, 0);

  const msg = [
    `🍽️ *New Order*`,
    `Table: *${tableId}*`,
    ``,
    lines,
    ``,
    `*Total: ৳${safeTotal}*`,
    ``,
    `Please confirm my order! 🙏`,
  ].join("%0A");

  return `https://wa.me/${waNumber}?text=${msg}`;
}

export function formatCurrency(amount) {
  return `৳${Number(amount).toLocaleString("en-BD")}`;
}

export function formatTime(isoString) {
  if (!isoString) return "—";
  return new Date(isoString).toLocaleTimeString("en-BD", {
    hour: "2-digit",
    minute: "2-digit",
  });
}
