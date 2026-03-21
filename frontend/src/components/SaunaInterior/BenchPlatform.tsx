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
  slotsPerRow?: number; // New: slots per row for multi-row layout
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
  slotsPerRow = 5, // Default to 5 for backward compatibility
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

      {/* Slot indicators - seating covers in rows */}
      {slots > 0 && (
        <div className="absolute inset-0 flex flex-col justify-end px-3 pb-2 pointer-events-none gap-1">
          {Array.from({ length: Math.ceil(slots / slotsPerRow) }).map((_, rowIndex) => {
            const totalRows = Math.ceil(slots / slotsPerRow);
            const slotsInThisRow = Math.min(slotsPerRow, slots - rowIndex * slotsPerRow);
            const rowOffset = (totalRows - 1 - rowIndex) % 2 === 1 ? '5%' : '0';
            
            return (
              <div
                key={rowIndex}
                className="flex justify-around items-end gap-1"
                style={{
                  height: `${90 / totalRows}%`,
                  marginLeft: rowOffset,
                }}
              >
                {Array.from({ length: slotsInThisRow }).map((_, colIndex) => (
                  <div
                    key={colIndex}
                    className="rounded-sm"
                    style={{
                      width: `${80 / slotsPerRow}%`,
                      height: '80%',
                      backgroundColor: slotColor,
                      border: `1px solid ${isUpper ? '#44403c' : '#0e7490'}`,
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
