import { useRef, useCallback, useMemo } from 'react';

// ─── SCALE IS DYNAMIC ─────────────────────────────────────────────────────────
// Scale now goes from (minTemp - 20, floor 10) to (maxTemp + 40)
const MIN_TEMP_FLOOR = 10; // Absolute minimum to prevent scale from going too low
const SIZE = 180; // px — overall thermometer size
const CENTER = SIZE / 2;
const RADIUS = 70; // outer scale radius
const INNER_RADIUS = 52; // inner dial radius
const MON = "'Courier New', monospace";

function toPercent(val: number, dynamicMin: number, dynamicMax: number): number {
  const range = dynamicMax - dynamicMin;
  return ((Math.min(Math.max(val, dynamicMin), dynamicMax) - dynamicMin) / range) * 100;
}

// Convert percentage to angle (270° is bottom, 90° is top, going clockwise)
function percentToAngle(percent: number): number {
  // Map 0-100% to 135° to 45° (going clockwise from bottom-left to top-right)
  // Actually, let's do: 0% = 225°, 100% = -45° (or 315°)
  // Scale range: 270° (bottom) to 90° (top) going through 0°/360°
  // 0% = 225° (bottom left), 50% = 270° (bottom), 100% = 315° (bottom right)  
  // Let's do classic gauge style: -135° to +135° from center
  return -135 + (percent / 100) * 270;
}

function polarToCartesian(centerX: number, centerY: number, radius: number, angleInDegrees: number) {
  const angleInRadians = (angleInDegrees - 90) * Math.PI / 180.0;
  return {
    x: centerX + (radius * Math.cos(angleInRadians)),
    y: centerY + (radius * Math.sin(angleInRadians))
  };
}

function describeArc(x: number, y: number, radius: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(x, y, radius, endAngle);
  const end = polarToCartesian(x, y, radius, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
  return [
    "M", start.x, start.y,
    "A", radius, radius, 0, largeArcFlag, 0, end.x, end.y
  ].join(" ");
}

export function SaunaThermometer2({ current, target, onChange, maxTemp, minTemp }: {
  current: number;
  target: number;
  onChange: (e: { target: { value: string } }) => void;
  maxTemp: number;
  minTemp: number;
}) {
  // Calculate dynamic scale: (minTemp - 20, floor 10) to (maxTemp + 40)
  const dynamicMin = Math.max(minTemp - 20, MIN_TEMP_FLOOR);
  const dynamicMax = maxTemp + 20;

  const dispCurrent = Math.min(Math.max(current, dynamicMin), dynamicMax);
  const dispTarget = Math.min(Math.max(target, minTemp), maxTemp);

  const currentPct = toPercent(dispCurrent, dynamicMin, dynamicMax);
  const targetPct = toPercent(dispTarget, dynamicMin, dynamicMax);
  const maxTempPct = toPercent(maxTemp, dynamicMin, dynamicMax);
  const minTempPct = toPercent(minTemp, dynamicMin, dynamicMax);

  // Mercury color shifts with actual temperature
  const mercuryColor =
    dispCurrent < 60 ? '#3a70a8' :
    dispCurrent < 100 ? '#c05020' :
    dispCurrent < 140 ? '#d97706' :
    '#dc2626';

  // Pointer interaction
  const dialRef = useRef<SVGSVGElement>(null);
  const handlePointer = useCallback((e: React.PointerEvent<SVGSVGElement>) => {
    if (!(e.buttons & 1) && e.type !== 'click') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    
    const rect = dialRef.current!.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    // Calculate angle from center
    const dx = e.clientX - centerX;
    const dy = e.clientY - centerY;
    let angle = Math.atan2(dy, dx) * 180 / Math.PI;
    
    // Convert to our scale (90° is bottom in atan2, we want 0% at bottom)
    // atan2: 0° is right, 90° is bottom, 180° is left, -90° is top
    // We want: -135° to +135° from vertical bottom
    angle = angle - 90; // Now 0° is bottom, -180/180 is top
    
    // Normalize to -135 to +135 range
    if (angle < -135) angle = -135;
    if (angle > 135) angle = 135;
    
    // Convert to percentage
    const percent = ((angle + 135) / 270) * 100;
    const range = dynamicMax - dynamicMin;
    const raw = dynamicMin + (percent / 100) * range;
    const clamped = Math.round(Math.min(Math.max(raw, minTemp), maxTemp));
    
    onChange({ target: { value: String(clamped) } });
  }, [minTemp, maxTemp, dynamicMin, dynamicMax, onChange]);

  // Generate tick marks based on dynamic scale
  const ticks: number[] = [];
  for (let v = dynamicMax; v >= dynamicMin; v -= 10) ticks.push(v);
  const majorTicks: number[] = [];
  for (let v = dynamicMax; v >= dynamicMin; v -= 20) majorTicks.push(v);

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      userSelect: 'none',
      position: 'relative',
    }}>
      {/* Main thermometer dial */}
      <div style={{
        width: SIZE,
        height: SIZE,
        position: 'relative',
        borderRadius: '50%',
        background: 'radial-gradient(circle at 30% 30%, #3a2820 0%, #1a0f0a 60%, #0a0502 100%)',
        boxShadow: `
          inset 0 0 30px rgba(0,0,0,0.8),
          0 4px 12px rgba(0,0,0,0.6),
          0 0 0 4px #2a1a10,
          0 0 0 6px #1a0f0a
        `,
      }}>
        <svg
          ref={dialRef}
          width={SIZE}
          height={SIZE}
          onPointerDown={handlePointer}
          onPointerMove={handlePointer}
          onClick={handlePointer}
          style={{
            cursor: 'pointer',
            touchAction: 'none',
          }}
        >
          {/* Background arc zones */}
          {/* Locked cold zone (below minTemp) */}
          <path
            d={describeArc(CENTER, CENTER, RADIUS - 8, -135, percentToAngle(minTempPct))}
            fill="none"
            stroke="rgba(40,100,180,0.3)"
            strokeWidth="12"
          />
          
          {/* Settable zone */}
          <path
            d={describeArc(CENTER, CENTER, RADIUS - 8, percentToAngle(minTempPct), percentToAngle(maxTempPct))}
            fill="none"
            stroke="rgba(16,185,129,0.25)"
            strokeWidth="12"
          />
          
          {/* Locked hot zone (above maxTemp) */}
          <path
            d={describeArc(CENTER, CENTER, RADIUS - 8, percentToAngle(maxTempPct), 135)}
            fill="none"
            stroke="#1a1a1a"
            strokeWidth="12"
          />

          {/* Tick marks */}
          {ticks.map(t => {
            const pct = toPercent(t, dynamicMin, dynamicMax);
            const angle = percentToAngle(pct);
            const isMajor = majorTicks.includes(t);
            const startR = isMajor ? RADIUS - 4 : RADIUS - 2;
            const endR = isMajor ? RADIUS - 14 : RADIUS - 8;
            const start = polarToCartesian(CENTER, CENTER, startR, angle);
            const end = polarToCartesian(CENTER, CENTER, endR, angle);
            
            return (
              <g key={t}>
                <line
                  x1={start.x}
                  y1={start.y}
                  x2={end.x}
                  y2={end.y}
                  stroke={isMajor ? '#8a6a50' : '#5a4a40'}
                  strokeWidth={isMajor ? 2 : 1}
                />
                {isMajor && (
                  <text
                    x={polarToCartesian(CENTER, CENTER, RADIUS - 22, angle).x}
                    y={polarToCartesian(CENTER, CENTER, RADIUS - 22, angle).y}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    style={{
                      fontFamily: MON,
                      fontSize: 11,
                      fontWeight: 900,
                      fill: t <= dispCurrent ? mercuryColor : '#6a5a4a',
                      transition: 'fill 1s',
                    }}
                  >
                    {t}
                  </text>
                )}
              </g>
            );
          })}

          {/* Current temperature arc */}
          <path
            d={describeArc(CENTER, CENTER, INNER_RADIUS + 6, -135, percentToAngle(currentPct))}
            fill="none"
            stroke={mercuryColor}
            strokeWidth="6"
            strokeLinecap="round"
            style={{ transition: 'all 1s ease-out' }}
          />

          {/* Target indicator */}
          <g>
            {(() => {
              const angle = percentToAngle(targetPct);
              const pos = polarToCartesian(CENTER, CENTER, RADIUS + 2, angle);
              return (
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r="5"
                  fill="#f0a030"
                  style={{
                    filter: 'drop-shadow(0 0 4px rgba(240,160,48,0.8))',
                    transition: 'all 0.25s',
                  }}
                />
              );
            })()}
          </g>

          {/* Max/Min limit markers */}
          {(() => {
            const maxAngle = percentToAngle(maxTempPct);
            const minAngle = percentToAngle(minTempPct);
            const maxPos = polarToCartesian(CENTER, CENTER, RADIUS + 2, maxAngle);
            const minPos = polarToCartesian(CENTER, CENTER, RADIUS + 2, minAngle);
            
            return (
              <>
                {/* Max marker */}
                <circle
                  cx={maxPos.x}
                  cy={maxPos.y}
                  r="4"
                  fill="#d97706"
                />
                {/* Min marker */}
                <circle
                  cx={minPos.x}
                  cy={minPos.y}
                  r="4"
                  fill="#3a70a8"
                />
              </>
            );
          })()}

          {/* Center glass cover effect */}
          <circle
            cx={CENTER}
            cy={CENTER}
            r={INNER_RADIUS - 10}
            fill="url(#glassGradient)"
            opacity="0.1"
          />

          <defs>
            <radialGradient id="glassGradient" cx="30%" cy="30%">
              <stop offset="0%" stopColor="white" stopOpacity="0.3" />
              <stop offset="100%" stopColor="white" stopOpacity="0" />
            </radialGradient>
          </defs>
        </svg>

        {/* Center temperature display */}
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
        }}>
          <span style={{
            fontFamily: MON,
            fontSize: 32,
            fontWeight: 900,
            color: mercuryColor,
            lineHeight: 1,
            textShadow: '0 0 10px rgba(0,0,0,0.8)',
            transition: 'color 1s',
          }}>
            {Math.floor(dispCurrent)}°
          </span>
          <span style={{
            fontFamily: MON,
            fontSize: 10,
            fontWeight: 900,
            color: '#8a6a50',
            marginTop: 2,
            letterSpacing: 1,
          }}>
            CURRENT
          </span>
        </div>
      </div>

      {/* Bottom info panel */}
      <div style={{
        marginTop: 16,
        display: 'flex',
        gap: 16,
        alignItems: 'center',
      }}>
        {/* Target display */}
        <div style={{
          backgroundColor: '#3a1e04',
          border: '1px solid #d97706',
          borderRadius: 4,
          padding: '6px 12px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          boxShadow: '0 0 8px rgba(217,119,6,0.4)',
        }}>
          <span style={{
            fontFamily: MON,
            fontSize: 14,
            fontWeight: 900,
            color: '#f0a030',
            lineHeight: 1,
          }}>
            {dispTarget}°
          </span>
          <span style={{
            fontFamily: MON,
            fontSize: 8,
            fontWeight: 900,
            color: '#8a6a50',
            letterSpacing: 1,
            marginTop: 2,
          }}>
            TARGET
          </span>
        </div>

        {/* Min/Max display */}
        <div style={{
          display: 'flex',
          gap: 8,
        }}>
          <div style={{
            backgroundColor: '#1a3050',
            borderRadius: 4,
            padding: '6px 10px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}>
            <span style={{
              fontFamily: MON,
              fontSize: 12,
              fontWeight: 900,
              color: '#80b0d8',
              lineHeight: 1,
            }}>
              {minTemp}°
            </span>
            <span style={{
              fontFamily: MON,
              fontSize: 7,
              fontWeight: 900,
              color: '#4a6a80',
              marginTop: 2,
            }}>
              MIN
            </span>
          </div>

          <div style={{
            backgroundColor: '#7a3808',
            borderRadius: 4,
            padding: '6px 10px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}>
            <span style={{
              fontFamily: MON,
              fontSize: 12,
              fontWeight: 900,
              color: '#f0c060',
              lineHeight: 1,
            }}>
              {maxTemp}°
            </span>
            <span style={{
              fontFamily: MON,
              fontSize: 7,
              fontWeight: 900,
              color: '#8a6a50',
              marginTop: 2,
            }}>
              MAX
            </span>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div style={{
        marginTop: 12,
        display: 'flex',
        gap: 12,
        justifyContent: 'center',
      }}>
        {[
          { color: '#d97706', label: 'max limit' },
          { color: '#f0a030', label: 'target' },
          { color: '#3a70a8', label: 'min limit' },
        ].map(({ color, label }) => (
          <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: color }} />
            <span style={{
              fontFamily: MON,
              fontSize: 9,
              fontWeight: 900,
              color: '#8a6a50',
              textTransform: 'uppercase',
              letterSpacing: 0.5,
            }}>
              {label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
