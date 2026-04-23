export default function Spinner({ size = 20, color = "#c8a96e" }) {
  return (
    <span
      style={{
        display: "inline-block",
        width: size,
        height: size,
        border: `2.5px solid ${color}33`,
        borderTopColor: color,
        borderRadius: "50%",
      }}
      className="animate-spin-fast"
    />
  );
}
