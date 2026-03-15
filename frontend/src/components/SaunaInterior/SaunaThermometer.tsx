import { useRef, useCallback, useMemo } from 'react';

// ─── SCALE IS DYNAMIC ─────────────────────────────────────────────────────────
// Scale now goes from (minTemp - 20, with floor of 10) to (maxTemp + 40)
const MIN_TEMP_FLOOR = 10; // Absolute minimum to prevent scale from going too low
const TUBE_H = 240; // px — fixed glass column height
const TUBE_W = 20;
const FRAME_W = 14;
const MON = "'Courier New', monospace";

// Convert a temperature value to a % position from bottom of tube
function toPercent(val: number, dynamicMin: number, dynamicMax: number): number {
  const range = dynamicMax - dynamicMin;
  return ((Math.min(Math.max(val, dynamicMin), dynamicMax) - dynamicMin) / range) * 100;
}

// ─── ZONE COLORS ──────────────────────────────────────────────────────────────
const ZONE = {
    locked:  '#1a1a1a',        // above maxTemp — can't set here
    settable:'rgba(16,185,129,0.18)', // green tint — valid target zone
    hot:     'rgba(200,60,0,0.12)',   // extra warm zone (>120°)
    minFloor:'rgba(40,100,180,0.18)', // below minTemp — also locked
};

export function SaunaThermometer({ current, target, onChange, maxTemp, minTemp }: {
  current: number;
  target: number;
  onChange: (e: { target: { value: string } }) => void;
  maxTemp: number;
  minTemp: number;
}) {
  // Calculate dynamic scale: (minTemp - 20, floor 10) to (maxTemp + 40)
  const dynamicMin = Math.max(minTemp - 20, MIN_TEMP_FLOOR);
  const dynamicMax = maxTemp + 20;

  // Clamp display values to dynamic scale
  const dispCurrent = Math.min(Math.max(current, dynamicMin), dynamicMax);
  const dispTarget = Math.min(Math.max(target, minTemp), maxTemp);

  const currentPct = toPercent(dispCurrent, dynamicMin, dynamicMax);
  const targetPct = toPercent(dispTarget, dynamicMin, dynamicMax);
  const maxTempPct = toPercent(maxTemp, dynamicMin, dynamicMax);
  const minTempPct = toPercent(minTemp, dynamicMin, dynamicMax);

    // Mercury color shifts with actual temperature
    const mercuryColor =
        dispCurrent < 60  ? '#3a70a8' :
        dispCurrent < 100 ? '#c05020' :
        dispCurrent < 140 ? '#d97706' :
                            '#dc2626';

  // ── Pointer interaction — clamped to [minTemp, maxTemp] ──
  const tubeRef = useRef<HTMLDivElement>(null);
  const handlePointer = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (!(e.buttons & 1) && e.type !== 'click') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = tubeRef.current!.getBoundingClientRect();
    const frac = 1 - Math.min(Math.max((e.clientY - rect.top) / rect.height, 0), 1);
    // Map to dynamic range, then clamp to this sauna's settable range
    const range = dynamicMax - dynamicMin;
    const raw = dynamicMin + frac * range;
    const clamped = Math.round(Math.min(Math.max(raw, minTemp), maxTemp));
    onChange({ target: { value: String(clamped) } });
  }, [minTemp, maxTemp, dynamicMin, dynamicMax, onChange]);

  // Tick marks every 20° across the dynamic scale
  const ticks: number[] = [];
  for (let v = dynamicMax; v >= dynamicMin; v -= 20) ticks.push(v);
  // major ticks every 40°
  const isMajor = (v: number) => v % 40 === 0;

    return (
        <div style={{
            display: 'flex', alignItems: 'flex-start', gap: 0,
            userSelect: 'none', position: 'relative',
            paddingBottom: 50,
        }}>

            {/* ── LEFT WOOD FRAME ──────────────────────────────────────── */}
            <div style={{
                width: FRAME_W,
                height: TUBE_H + 24 + 12, // cap + tube + connector
                marginTop: 8,
                backgroundImage: `repeating-linear-gradient(180deg,
                    #3d1e06 0px,#3d1e06 5px,
                    #2a1204 5px,#2a1204 6px)`,
                borderLeft:  '2px solid #1a0c04',
                borderRight: '1px solid #5a2808',
                flexShrink: 0,
            }} />

            {/* ── THERMOMETER CENTER COLUMN ────────────────────────────── */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>

                {/* Top metal cap */}
                <div style={{
                    width: TUBE_W + 8, height: 16,
                    background: 'linear-gradient(180deg,#505050,#2a2a2a)',
                    borderTop: '2px solid #686868', borderLeft: '2px solid #484848', borderRight: '2px solid #1a1a1a',
                    borderRadius: '3px 3px 0 0',
                    display: 'flex', justifyContent: 'center', alignItems: 'center',
                }}>
                    <div style={{ width: 4, height: 4, borderRadius: '50%', backgroundColor: '#707070', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.25)' }} />
                </div>

                {/* ── GLASS TUBE ── */}
                <div
                    ref={tubeRef}
                    onPointerDown={handlePointer}
                    onPointerMove={handlePointer}
                    onClick={handlePointer}
                    style={{
                        width: TUBE_W, height: TUBE_H,
                        backgroundColor: '#0a0a0a',
                        border: '2px solid #282828',
                        borderTop: 'none', borderBottom: 'none',
                        position: 'relative',
                        cursor: 'ns-resize',
                        overflow: 'hidden',
                        touchAction: 'none',
                    }}
                >
                    {/* ── ZONE BACKGROUNDS (painted bottom→top) ── */}

                    {/* Below minTemp — locked cold zone (dark blue tint) */}
                    <div style={{
                        position: 'absolute',
                        bottom: 0, left: 0, right: 0,
                        height: `${minTempPct}%`,
                        backgroundColor: ZONE.minFloor,
                        pointerEvents: 'none',
                    }} />

                    {/* Settable zone — green tint from minTemp to maxTemp */}
                    <div style={{
                        position: 'absolute',
                        bottom: `${minTempPct}%`, left: 0, right: 0,
                        height: `${maxTempPct - minTempPct}%`,
                        backgroundColor: ZONE.settable,
                        pointerEvents: 'none',
                    }} />

                    {/* Above maxTemp — locked dark zone */}
                    <div style={{
                        position: 'absolute',
                        bottom: `${maxTempPct}%`, left: 0, right: 0,
                        top: 0,
                        backgroundColor: ZONE.locked,
                        // diagonal hatch to signal "unavailable"
                        backgroundImage: `repeating-linear-gradient(
                            -45deg,
                            transparent, transparent 3px,
                            rgba(255,255,255,0.025) 3px, rgba(255,255,255,0.025) 4px
                        )`,
                        pointerEvents: 'none',
                    }} />

                    {/* ── MERCURY FILL ── */}
                    <div style={{
                        position: 'absolute',
                        bottom: 0, left: 2, right: 2,
                        height: `${currentPct}%`,
                        background: `linear-gradient(180deg, ${mercuryColor}bb 0%, ${mercuryColor} 50%)`,
                        transition: 'height 1s ease-out, background 1s',
                        pointerEvents: 'none',
                    }}>
                        {/* glint strip */}
                        <div style={{ position: 'absolute', top: 0, left: 2, width: 3, height: '100%', backgroundColor: 'rgba(255,255,255,0.14)' }} />
                        {/* top shimmer */}
                        <div style={{ position: 'absolute', top: -1, left: 0, right: 0, height: 2, backgroundColor: 'rgba(255,255,255,0.4)' }} />
                    </div>

                    {/* ── LIMIT MARKERS ── */}

                    {/* maxTemp ceiling line — solid amber */}
                    <div style={{
                        position: 'absolute',
                        bottom: `${maxTempPct}%`,
                        left: 0, right: 0, height: 2,
                        backgroundColor: '#d97706',
                        boxShadow: '0 0 5px rgba(217,119,6,0.7)',
                        pointerEvents: 'none',
                    }}>
                        {/* left cap nub */}
                        <div style={{ position: 'absolute', left: -4, top: -3, width: 0, height: 0,
                            borderTop: '4px solid transparent', borderBottom: '4px solid transparent',
                            borderLeft: '5px solid #d97706' }} />
                    </div>

                    {/* minTemp floor line — blue */}
                    <div style={{
                        position: 'absolute',
                        bottom: `${minTempPct}%`,
                        left: 0, right: 0, height: 2,
                        backgroundColor: '#3a70a8',
                        boxShadow: '0 0 4px rgba(58,112,168,0.6)',
                        pointerEvents: 'none',
                    }}>
                        <div style={{ position: 'absolute', left: -4, top: -3, width: 0, height: 0,
                            borderTop: '4px solid transparent', borderBottom: '4px solid transparent',
                            borderLeft: '5px solid #3a70a8' }} />
                    </div>

                    {/* ── TARGET LINE ── */}
                    <div style={{
                        position: 'absolute',
                        bottom: `${targetPct}%`,
                        left: 0, right: 0, height: 2,
                        backgroundColor: '#f0a030',
                        boxShadow: '0 0 6px rgba(240,160,48,0.9)',
                        transition: 'bottom 0.25s',
                        pointerEvents: 'none',
                        zIndex: 5,
                    }}>
                        {/* right arrow nub */}
                        <div style={{ position: 'absolute', right: -5, top: -3, width: 0, height: 0,
                            borderTop: '4px solid transparent', borderBottom: '4px solid transparent',
                            borderRight: '5px solid #f0a030' }} />
                    </div>

                    {/* ── TICK GUIDE LINES in glass ── */}
                    {ticks.map(t => (
                        <div key={t} style={{
                            position: 'absolute',
                            bottom: `${toPercent(t, dynamicMin, dynamicMax)}%`,
                            left: 0, right: 0, height: 1,
                            backgroundColor: isMajor(t)
                                ? 'rgba(255,255,255,0.07)'
                                : 'rgba(255,255,255,0.025)',
                            pointerEvents: 'none',
                        }} />
                    ))}

                    {/* Glass right-edge highlight */}
                    <div style={{
                        position: 'absolute', inset: 0,
                        background: 'linear-gradient(90deg, transparent 65%, rgba(255,255,255,0.04) 100%)',
                        pointerEvents: 'none',
                    }} />
                </div>

                {/* Connector to bulb */}
                <div style={{
                    width: 8, height: 12,
                    background: 'linear-gradient(180deg,#1e1e1e,#2a2a2a)',
                    border: '2px solid #282828',
                    borderTop: 'none', borderBottom: 'none',
                }} />

                {/* Bulb */}
                <div style={{
                    width: 38, height: 38, borderRadius: '50%',
                    background: `radial-gradient(circle at 35% 32%, ${mercuryColor}, ${mercuryColor}77)`,
                    border: '3px solid #181818',
                    boxShadow: `0 0 12px ${mercuryColor}55, inset 0 2px 4px rgba(255,255,255,0.12)`,
                    transition: 'background 1s, box-shadow 1s',
                    position: 'relative', flexShrink: 0,
                }}>
                    <div style={{ position: 'absolute', top: 7, left: 9, width: 10, height: 8, borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.2)' }} />
                </div>

                {/* Current temp badge */}
                <div style={{
                    position: 'absolute', bottom: -46,
                    left: '50%', transform: 'translateX(-50%)',
                    backgroundColor: '#0a0502',
                    border: '1px solid #3d1e06', borderRadius: 3,
                    padding: '4px 10px', minWidth: 58,
                    display: 'flex', flexDirection: 'column', alignItems: 'center',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.7)',
                }}>
      <span style={{ fontFamily: MON, fontSize: 18, fontWeight: 900, color: mercuryColor, lineHeight: 1, transition: 'color 1s' }}>
        {Math.floor(dispCurrent)}°
      </span>
      <span style={{ fontFamily: MON, fontSize: 9, fontWeight: 900, color: '#4a2010', letterSpacing: 2, textTransform: 'uppercase', marginTop: 2 }}>
        cur
      </span>
                </div>
            </div>

            {/* ── RIGHT WOOD FRAME + LABELS ────────────────────────────── */}
            <div style={{
                width: 64,  // wider to fit larger labels
                height: TUBE_H + 24 + 12,
                marginTop: 8,
                backgroundImage: `repeating-linear-gradient(180deg,
                    #3d1e06 0px,#3d1e06 5px,
                    #2a1204 5px,#2a1204 6px)`,
                borderLeft:  '1px solid #5a2808',
                borderRight: '2px solid #1a0c04',
                flexShrink: 0,
                position: 'relative',
            }}>
                {/* Tick marks + labels — positioned absolutely within the tube height */}
                <div style={{
                    position: 'absolute',
                    top: 16 + 8, // cap height + marginTop
                    left: 0, right: 0,
                    height: TUBE_H,
                    pointerEvents: 'none',
                }}>
                    {ticks.map(t => {
                        const pct    = toPercent(t, dynamicMin, dynamicMax);
                        const inZone = t >= minTemp && t <= maxTemp;
                        const below  = t < minTemp;
                        return (
                            <div key={t} style={{
                                position: 'absolute',
                                bottom: `${pct}%`,
                                left: 0, right: 0,
                                height: 0, overflow: 'visible',
                                display: 'flex', alignItems: 'center',
                            }}>
                                {/* tick nub - more visible */}
                                <div style={{
                                    width:  isMajor(t) ? 12 : 6,
                                    height: isMajor(t) ? 3 : 2,
                                    backgroundColor:
                                        inZone  ? (t <= dispCurrent ? mercuryColor : '#c0a070') :
                                        below   ? '#5080a0' :
                                                  '#605040',
                                    transition: 'background-color 1s',
                                    flexShrink: 0,
                                }} />
            {isMajor(t) && (
              <span style={{
                fontFamily: MON, fontSize: 13, fontWeight: 900,
                marginLeft: 5, lineHeight: 1,
                color:
                  inZone ? (t <= dispCurrent ? '#f0d090' : '#b09070') :
                  below ? '#6090b0' :
                  '#605040',
                textShadow: '0 1px 1px rgba(0,0,0,0.5)',
                transition: 'color 1s',
              }}>{t}°</span>
            )}
                            </div>
                        );
                    })}
                </div>

                {/* maxTemp badge — floats at the ceiling line */}
                <div style={{
                    position: 'absolute',
                    bottom: `calc(${maxTempPct / 100 * TUBE_H}px + ${16 + 8}px - 8px)`,
                    left: 2,
                    display: 'flex', alignItems: 'center', gap: 2,
                    pointerEvents: 'none', zIndex: 10,
                }}>
                    <div style={{
                        backgroundColor: '#7a3808', borderRadius: 3,
                        padding: '3px 6px',
                        boxShadow: '0 0 6px rgba(217,119,6,0.6)',
                    }}>
                        <span style={{ fontFamily: MON, fontSize: 11, fontWeight: 900, color: '#ffd080', lineHeight: 1 }}>
                            ▲{maxTemp}°
                        </span>
                    </div>
                </div>

                {/* minTemp badge — floats at the floor line */}
                <div style={{
                    position: 'absolute',
                    bottom: `calc(${minTempPct / 100 * TUBE_H}px + ${16 + 8}px - 8px)`,
                    left: 2,
                    display: 'flex', alignItems: 'center', gap: 2,
                    pointerEvents: 'none', zIndex: 10,
                }}>
                    <div style={{
                        backgroundColor: '#1a4060', borderRadius: 3,
                        padding: '3px 6px',
                        boxShadow: '0 0 6px rgba(58,112,168,0.6)',
                    }}>
                        <span style={{ fontFamily: MON, fontSize: 11, fontWeight: 900, color: '#80c0e8', lineHeight: 1 }}>
                            ▼{minTemp}°
                        </span>
                    </div>
                </div>

                {/* Target badge — floats next to the amber target line */}
                <div style={{
                    position: 'absolute',
                    bottom: `calc(${targetPct / 100 * TUBE_H}px + ${16 + 8}px - 8px)`,
                    left: 2,
                    transition: 'bottom 0.25s',
                    pointerEvents: 'none', zIndex: 11,
                }}>
                    <div style={{
                        backgroundColor: '#3a2510', borderRadius: 3,
                        border: '2px solid #d97706',
                        padding: '3px 6px',
                        boxShadow: '0 0 8px rgba(217,119,6,0.7)',
                    }}>
                        <span style={{ fontFamily: MON, fontSize: 11, fontWeight: 900, color: '#ffd080', lineHeight: 1 }}>
                            ◆{dispTarget}°
                        </span>
                    </div>
                </div>
            </div>

            {/* ── LEGEND (below) ───────────────────────────────────────── */}
            <div style={{
                position: 'absolute',
                bottom: -2, left: 0, right: 0,
                display: 'flex', gap: 10, justifyContent: 'center',
                pointerEvents: 'none',
            }}>
                {[
                    { color: '#d97706', label: 'max' },
                    { color: '#f0a030', label: 'target' },
                    { color: '#3a70a8', label: 'min' },
                ].map(({ color, label }) => (
                    <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <div style={{ width: 10, height: 3, backgroundColor: color, borderRadius: 1 }} />
                        <span style={{ fontFamily: MON, fontSize: 9, fontWeight: 900, color: '#4a3020', textTransform: 'uppercase', letterSpacing: 1 }}>
                            {label}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}