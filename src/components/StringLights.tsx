const SWAGS = 12;
const COLORS = ["#ffd27a", "#ffb45c", "#ffe6ad", "#ff9d6b"];
// Bulb positions along one swag (percent across, px down), following the wire's curve.
const BULBS = [
  { x: 12.5, y: 11 },
  { x: 37.5, y: 19 },
  { x: 62.5, y: 19 },
  { x: 87.5, y: 11 },
];

export function StringLights() {
  return (
    <div className="lights" aria-hidden="true">
      {Array.from({ length: SWAGS }, (_, swag) => (
        <div className="swag" key={swag}>
          <svg viewBox="0 0 100 24" preserveAspectRatio="none">
            <path d="M0 3 Q50 37 100 3" />
          </svg>
          {BULBS.map((bulb, i) => {
            const n = swag * BULBS.length + i;
            return (
              <span
                key={i}
                className="bulb"
                style={{
                  left: `${bulb.x}%`,
                  top: bulb.y,
                  color: COLORS[n % COLORS.length],
                  animationDelay: `${-((n * 0.73) % 4)}s`,
                  animationDuration: `${3.2 + (n % 5) * 0.45}s`,
                }}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}
