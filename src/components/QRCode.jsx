// Pure SVG QR code — no external lib needed for demo.
// For production, replace with: npm install qrcode.react
// then: import { QRCodeCanvas } from "qrcode.react"

export default function QRCode({ value, size = 180, accent = "#c8a96e" }) {
  const cells = 21;
  const cell = size / cells;
  const seed = value.split("").reduce((a, c) => a + c.charCodeAt(0), 0);

  const matrix = Array.from({ length: cells }, (_, r) =>
    Array.from({ length: cells }, (_, c) => {
      // Finder patterns (corners)
      if ((r < 7 && c < 7) || (r < 7 && c >= cells - 7) || (r >= cells - 7 && c < 7))
        return 1;
      // Timing patterns
      if (r === 6 || c === 6) return (r + c) % 2 === 0 ? 1 : 0;
      // Data modules (stable pseudo-random)
      return ((seed * (r + 3) * (c + 7)) % 13 < 6) ? 1 : 0;
    })
  );

  const isCorner = (r, c) =>
    (r < 7 && c < 7) || (r < 7 && c >= cells - 7) || (r >= cells - 7 && c < 7);

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      style={{ display: "block", borderRadius: 10 }}
      aria-label={`QR code: ${value}`}
    >
      <rect width={size} height={size} fill="white" rx="10" />
      {matrix.flatMap((row, r) =>
        row.map((on, c) =>
          on ? (
            <rect
              key={`${r}-${c}`}
              x={c * cell + 1}
              y={r * cell + 1}
              width={cell - 1.5}
              height={cell - 1.5}
              rx={cell * 0.22}
              fill={isCorner(r, c) ? accent : "#1a1a14"}
            />
          ) : null
        )
      )}
    </svg>
  );
}
