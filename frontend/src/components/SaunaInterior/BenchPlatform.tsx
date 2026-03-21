interface BenchPlatformProps {
  top?: number | string;
  left?: number | string;
  right?: number | string;
  bottom?: number | string;
  height: number;
  depth?: number;
  color1?: string;
  color2?: string;
  isUpper?: boolean;
  slots?: number;
  slotColor?: string;
  slotRows?: number; // Number of rows for brick layout (default 1)
}

/** Bench platform — a pixel-depth 3D-looking shelf with slot indicators */
export function BenchPlatform({
  top,
  left,
  right,
  bottom,
  height,
  depth = 8,
  color1 = '#3d1e06',
  color2 = '#2a1204',
  isUpper,
  slots = 0,
  slotColor = isUpper ? '#57534e' : '#164e63', // grey for hot, darker blue for cooling
  slotRows = 1,
}: BenchPlatformProps) {
    return (
        <div className="absolute" style={{ top, left, right, bottom, height }}>
            {/* Top face — planks */}
            <div className="absolute inset-0 overflow-hidden" style={{
                backgroundImage: `repeating-linear-gradient(
                    90deg,
                    ${color1} 0px, ${color1} 38px,
                    ${color2} 38px, ${color2} 40px
                )`,
                borderTop: `2px solid ${isUpper ? '#6a3010' : '#4a2808'}`,
                borderLeft: `1px solid ${isUpper ? '#5a2808' : '#3a1e06'}`,
                borderRight: `1px solid #1a0c04`,
            }}>
                {/* Plank grain */}
                <div className="absolute inset-0 opacity-20" style={{
                    backgroundImage: `repeating-linear-gradient(180deg,
                        transparent 0px, transparent 6px,
                        rgba(0,0,0,0.3) 6px, rgba(0,0,0,0.3) 7px
                    )`,
                }} />
            {/* Heat tint on upper bench */}
            {isUpper && (
                <div className="absolute inset-0 pointer-events-none" style={{
                    background: 'linear-gradient(180deg, rgba(255,80,0,0.06) 0%, transparent 60%)',
                }} />
            )}

      {/* Slot indicators - seating covers */}
      {slots > 0 && (
        <div className="absolute inset-0 flex flex-col pointer-events-none">
          {Array.from({ length: slotRows }).map((rowIndex) => {
            // Calculate slots for each row (back row gets full or remaining)
            const SLOTS_PER_ROW = 4;
            const isBackRow = rowIndex === 0;
            const slotsInThisRow = isBackRow
              ? Math.min(SLOTS_PER_ROW, slots)
              : Math.max(0, slots - SLOTS_PER_ROW);
            const offsetForFrontRow = isBackRow ? 0 : 20; // px offset for brick pattern

            if (slotsInThisRow === 0) return null;

            return (
              <div
                key={rowIndex}
                className="flex items-end justify-around px-3 pb-1"
                style={{
                  flex: 1,
                  marginLeft: isBackRow ? 0 : offsetForFrontRow,
                  marginRight: isBackRow ? 0 : 0,
                }}
              >
                {Array.from({ length: slotsInThisRow }).map((_, i) => (
                  <div
                    key={`${rowIndex}-${i}`}
                    className="rounded-sm"
                    style={{
                      width: `${80 / slotsInThisRow}%`,
                      height: '70%',
                      backgroundColor: slotColor,
                      border: `1px solid ${isUpper ? '#44403c' : '#0e7490'}`,
                      opacity: isBackRow ? 1 : 0.85, // Front row slightly lighter
                    }}
                  />
                ))}
              </div>
            );
          })}
        </div>
      )}
        </div>
            {/* Front face — depth shadow */}
            <div className="absolute left-0 right-0" style={{
                top: height,
                height: depth,
                background: `linear-gradient(180deg, ${color2} 0%, #0e0604 100%)`,
                borderBottom: '1px solid #0d0604',
            }} />
        </div>
    );
}
