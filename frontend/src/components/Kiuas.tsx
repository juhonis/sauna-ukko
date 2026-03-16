import { useState, useEffect } from "react";

// ─── PIXEL SCALE ──────────────────────────────────────────────────────────────
const PX = 4; // 4px per art pixel — adjust to taste

// ─── PALETTE ─────────────────────────────────────────────────────────────────
const C = {
    _:   null,       // transparent

    // Metal body
    M1:  '#1a1a1a',  // darkest metal
    M2:  '#2a2a2a',  // dark metal
    M3:  '#3c3c3c',  // mid metal
    M4:  '#505050',  // light metal
    M5:  '#686868',  // highlight metal
    Mb:  '#0e0e0e',  // metal shadow / rivet

    // Rust/heat tint on metal
    H1:  '#3d1a04',  // very dark heat
    H2:  '#6a2e08',  // dark orange heat
    H3:  '#a04010',  // mid orange
    H4:  '#d06020',  // bright orange
    H5:  '#ff8030',  // hot glow

    // Rocks
    Rk:  '#2c2820',  // dark rock
    Rl:  '#3e3830',  // mid rock
    Rh:  '#504840',  // light rock
    Rg:  '#ff6010',  // rock glow (hot)
    Rw:  '#ff9040',  // rock glow highlight

    // Water / cooldown
    Wb:  '#0a1a2e',  // water dark
    Wm:  '#1a3a5a',  // water mid
    Wl:  '#2a6090',  // water light
    Ws:  '#60a8d8',  // water shimmer

    // Steam
    St:  '#c8c8c8',  // steam light
    Sd:  '#909090',  // steam dark

    // Ladle
    La:  '#4a3010',  // ladle wood handle
    Lb:  '#6a4820',  // ladle wood light
    Lm:  '#484848',  // ladle metal bowl
    Ll:  '#707070',  // ladle metal highlight

    // Straps (metal bands)
    Sp:  '#141414',  // strap dark
    Sl:  '#242424',  // strap mid

    // Auto indicator
    Au:  '#d06020',  // auto LED
    Aub: '#ff8040',  // auto LED bright
};

// ─── PIXEL GRID ───────────────────────────────────────────────────────────────
// 14 wide × 26 tall
// Sections (top→bottom):
//   rows  0-1:  ladle (shown when ready)
//   rows  2-9:  rock basket
//   rows 10-25: stove body with legs

// LADLE — 14×2
const LADLE = [
    [C._,C._,C._,C._,C._,C._,C.Lm,C.Ll,C._,C.La,C.La,C.La,C.Lb,C._],
    [C._,C._,C._,C._,C._,C.Lm,C.Lm,C.Ll,C.La,C.La,C.Lb,C.La,C._,C._],
];

// ROCK BASKET — 14×8
// Outer cage is dark metal, rocks packed inside, steam vents on top
const BASKET = {
    cold: [
        [C.M2,C.M3,C.M3,C.M4,C.M4,C.M4,C.M4,C.M4,C.M4,C.M3,C.M3,C.M2,C.M1,C.M1],
        [C.M1,C.Rk,C.Rl,C.Rk,C.Rl,C.Rk,C.Rl,C.Rk,C.Rl,C.Rk,C.Rl,C.Rk,C.M1,C._],
        [C.M1,C.Rl,C.Rh,C.Rk,C.Rh,C.Rl,C.Rk,C.Rh,C.Rk,C.Rl,C.Rh,C.Rl,C.M1,C._],
        [C.M1,C.Rk,C.Rl,C.Rh,C.Rk,C.Rh,C.Rl,C.Rk,C.Rh,C.Rk,C.Rl,C.Rk,C.M1,C._],
        [C.M1,C.Rl,C.Rk,C.Rl,C.Rh,C.Rl,C.Rk,C.Rl,C.Rh,C.Rl,C.Rk,C.Rl,C.M1,C._],
        [C.M1,C.Rk,C.Rh,C.Rk,C.Rl,C.Rk,C.Rh,C.Rk,C.Rl,C.Rk,C.Rh,C.Rk,C.M1,C._],
        [C.M1,C.M2,C.Rl,C.Rk,C.Rk,C.Rl,C.Rk,C.Rl,C.Rk,C.Rk,C.Rl,C.M2,C.M1,C._],
        [C.M2,C.M3,C.M3,C.M4,C.M4,C.M4,C.M4,C.M4,C.M4,C.M3,C.M3,C.M2,C.M1,C._],
    ],
    hot: [
        [C.M2,C.M3,C.H1,C.H2,C.H2,C.H2,C.H2,C.H2,C.H2,C.H1,C.M3,C.M2,C.M1,C.M1],
        [C.H1,C.Rg,C.Rw,C.Rk,C.Rg,C.Rk,C.Rw,C.Rk,C.Rg,C.Rk,C.Rw,C.Rg,C.H1,C._],
        [C.H1,C.Rk,C.Rg,C.Rw,C.Rk,C.Rg,C.Rk,C.Rw,C.Rk,C.Rg,C.Rk,C.Rk,C.H1,C._],
        [C.H1,C.Rg,C.Rk,C.Rg,C.Rw,C.Rk,C.Rg,C.Rk,C.Rw,C.Rk,C.Rg,C.Rg,C.H1,C._],
        [C.H1,C.Rk,C.Rw,C.Rk,C.Rg,C.Rw,C.Rk,C.Rg,C.Rk,C.Rw,C.Rk,C.Rk,C.H1,C._],
        [C.H1,C.Rg,C.Rk,C.Rg,C.Rk,C.Rg,C.Rw,C.Rk,C.Rg,C.Rk,C.Rg,C.Rg,C.H1,C._],
        [C.H1,C.H2,C.Rk,C.Rg,C.Rk,C.Rk,C.Rg,C.Rk,C.Rk,C.Rg,C.H2,C.H2,C.H1,C._],
        [C.H2,C.H2,C.H2,C.H3,C.H3,C.H3,C.H3,C.H3,C.H3,C.H2,C.H2,C.H2,C.H1,C._],
    ],
};

// STOVE BODY — 14×18
// Metal cylinder with rivet bands, heat vent at bottom, legs at very bottom
// Water fill-up renders as overlay
const BODY_COLS = 14;
const BODY = [
    // row 0 — top rim
    [C.M3,C.M4,C.M5,C.M5,C.M5,C.M5,C.M5,C.M5,C.M5,C.M5,C.M4,C.M3,C.M2,C._],
    // row 1 — top band
    [C.Sp,C.Sp,C.Sp,C.Sp,C.Sp,C.Sp,C.Sp,C.Sp,C.Sp,C.Sp,C.Sp,C.Sp,C.M1,C._],
    // row 2
    [C.M1,C.M2,C.M3,C.M4,C.M4,C.M4,C.M4,C.M4,C.M4,C.M3,C.M2,C.M1,C.M1,C._],
    // row 3
    [C.M1,C.M2,C.M4,C.M4,C.M5,C.M5,C.M5,C.M5,C.M4,C.M4,C.M2,C.M1,C.M1,C._],
    // row 4 — mid band
    [C.Sp,C.Sl,C.Sl,C.Sl,C.Sl,C.Sl,C.Sl,C.Sl,C.Sl,C.Sl,C.Sl,C.Sp,C.M1,C._],
    // row 5
    [C.M1,C.M2,C.M3,C.M4,C.M4,C.M4,C.M4,C.M4,C.M4,C.M3,C.M2,C.M1,C.M1,C._],
    // row 6
    [C.M1,C.M2,C.M4,C.M4,C.M5,C.M5,C.M5,C.M5,C.M4,C.M4,C.M2,C.M1,C.M1,C._],
    // row 7 — door / vent detail
    [C.M1,C.M2,C.M3,C.Mb,C.Mb,C.M3,C.M3,C.Mb,C.Mb,C.M3,C.M2,C.M1,C.M1,C._],
    // row 8 — door interior
    [C.M1,C.M2,C.M3,C.Mb,C.H2,C.H3,C.H3,C.H2,C.Mb,C.M3,C.M2,C.M1,C.M1,C._],
    // row 9 — door interior hot
    [C.M1,C.M2,C.M3,C.Mb,C.H3,C.H4,C.H4,C.H3,C.Mb,C.M3,C.M2,C.M1,C.M1,C._],
    // row 10 — door bottom
    [C.M1,C.M2,C.M3,C.Mb,C.Mb,C.M3,C.M3,C.Mb,C.Mb,C.M3,C.M2,C.M1,C.M1,C._],
    // row 11 — lower band
    [C.Sp,C.Sl,C.Sl,C.Sl,C.Sl,C.Sl,C.Sl,C.Sl,C.Sl,C.Sl,C.Sl,C.Sp,C.M1,C._],
    // row 12
    [C.M1,C.M2,C.M3,C.M4,C.M4,C.M4,C.M4,C.M4,C.M4,C.M3,C.M2,C.M1,C.M1,C._],
    // row 13 — heat vent row
    [C.M1,C.M2,C.M3,C.M3,C.H1,C.H2,C.H2,C.H1,C.M3,C.M3,C.M2,C.M1,C.M1,C._],
    // row 14 — base rim
    [C.M2,C.M3,C.M4,C.M5,C.M5,C.M5,C.M5,C.M5,C.M5,C.M4,C.M3,C.M2,C.M1,C._],
    // row 15 — bottom band
    [C.Sp,C.Sp,C.Sp,C.Sp,C.Sp,C.Sp,C.Sp,C.Sp,C.Sp,C.Sp,C.Sp,C.Sp,C.M1,C._],
    // row 16 — legs gap
    [C.M1,C.M1,C.M2,C._,C._,C._,C._,C._,C._,C.M2,C.M1,C.M1,C.M1,C._],
    // row 17 — legs
    [C.M2,C.M2,C.M1,C._,C._,C._,C._,C._,C._,C.M1,C.M2,C.M2,C.M1,C._],
];

// Body when COLD (door interior dark)
const BODY_COLD = BODY.map((row, ri) =>
    ri === 8 || ri === 9
        ? row.map((c,ci) => (c === C.H2 || c === C.H3 || c === C.H4) ? C.M1 : c)
        : row
);

// Body when HOT
const BODY_HOT = BODY.map((row, ri) =>
    ri === 13
        ? row.map((c,ci) => (c === C.H1 || c === C.H2) ? C.H4 : c)
        : row
);

// ─── PIXEL COMPONENT ─────────────────────────────────────────────────────────
function Pixel({ color, size }: { color: string | null; size: number }) {
    return (
        <div style={{ width: size, height: size, backgroundColor: color || 'transparent', flexShrink: 0 }} />
    );
}

function PixelGrid({ rows, size }: { rows: (string | null)[][]; size: number }) {
    return (
        <div style={{ display: 'flex', flexDirection: 'column', imageRendering: 'pixelated', lineHeight: 0 }}>
            {rows.map((row, ri) => (
                <div key={ri} style={{ display: 'flex' }}>
                    {row.map((c, ci) => <Pixel key={ci} color={c} size={size} />)}
                </div>
            ))}
        </div>
    );
}

// ─── STEAM PARTICLE ──────────────────────────────────────────────────────────
function SteamParticle({ x, delay, size = PX }: { x: number; delay: number; size?: number }) {
    return (
        <div style={{
            position: 'absolute', bottom: 0, left: x,
            width: size, height: size * 2,
            backgroundColor: 'rgba(200,210,220,0.55)',
            borderRadius: '50%',
            animation: `kiuasSteam 1.8s ease-out infinite`,
            animationDelay: `${delay}s`,
            pointerEvents: 'none',
        }} />
    );
}

// ─── WATER FILL OVERLAY ───────────────────────────────────────────────────────
// Rendered as pixel rows over the body, blue tones filling upward
function WaterOverlay({ percent, bodyHeight, bodyWidth, size }: {
  percent: number; bodyHeight: number; bodyWidth: number; size: number
}) {
    const filledRows = Math.floor((percent / 100) * bodyHeight);
    if (filledRows === 0) return null;

    return (
        <div style={{
            position: 'absolute', bottom: size * 2, left: 0, // above legs
            width: bodyWidth * size,
            height: filledRows * size,
            overflow: 'hidden',
            pointerEvents: 'none',
        }}>
        {Array.from({ length: filledRows }).map((_, ri) => {
            const rowFromBottom = ri / filledRows;
            const color = rowFromBottom < 0.3 ? C.Wl : rowFromBottom < 0.7 ? C.Wm : C.Wb;
            // shimmer on top row
            const isTop = ri === filledRows - 1;
            return (
                <div key={ri} style={{ display: 'flex', height: size }}>
                    {Array.from({ length: bodyWidth }).map((_, ci) => (
                        <div key={ci} style={{
                            flex: 1, height: size,
                            backgroundColor: isTop && ci % 3 === 1 ? C.Ws : color,
                            opacity: 0.55,
                        }} />
                    ))}
                </div>
            );
        })}
        </div>
    );
}

// ─── AUTO MODE LED STRIP ──────────────────────────────────────────────────────
function AutoLED({ size }: { size: number }) {
    return (
        <div style={{
            position: 'absolute', top: -size * 1.5, right: -size,
            display: 'flex', gap: size * 0.5, alignItems: 'center',
        }}>
            {[0, 0.3, 0.6].map((d, i) => (
                <div key={i} style={{
                    width: size, height: size,
                    backgroundColor: C.Aub,
                    borderRadius: '50%',
                    boxShadow: `0 0 ${size * 2}px ${C.Au}`,
                    animation: 'kiuasLED 1s ease-in-out infinite',
                    animationDelay: `${d}s`,
                }} />
            ))}
        </div>
    );
}

// ─── MAIN KIUAS COMPONENT ─────────────────────────────────────────────────────
export function Kiuas({ isReady, cooldownPercent, onClick, autoMode, hasActiveUkkos }: {
    isReady: boolean;
    cooldownPercent: number;
    onClick: () => void;
    autoMode?: boolean;
    hasActiveUkkos?: boolean;
}) {
    // Tick for pulsing heat glow
    const [pulse, setPulse] = useState(0);
    const [showTooltip, setShowTooltip] = useState(false);

    const handleClick = () => {
        if (isReady && (!hasActiveUkkos || hasActiveUkkos === false)) {
            setShowTooltip(true);
            setTimeout(() => setShowTooltip(false), 2000);
            return;
        }
        onClick();
    };
    useEffect(() => {
        if (!isReady) return;
        const id = setInterval(() => setPulse(p => (p + 1) % 3), 600);
        return () => clearInterval(id);
    }, [isReady]);

    const basket = isReady ? BASKET.hot : BASKET.cold;
    const body   = isReady ? BODY_HOT : BODY_COLD;

    // Total pixel dimensions
    const totalW = 14 * PX;
    const ladleH  = 2  * PX;
    const basketH = 8  * PX;
    const bodyH   = 18 * PX;

    return (
        <div className="flex flex-col items-center gap-2 select-none">

            {/* Tooltip for empty sauna */}
            {showTooltip && (
                <div className="absolute right-full top-1/2 -translate-y-1/2 mr-2 z-[100]">
                    <div className="px-3 py-2 bg-red-600 border-2 border-red-400 rounded shadow-xl animate-pulse whitespace-nowrap">
                        <p className="text-[10px] font-black text-white uppercase">
                            Cannot throw löyly with empty sauna!
                        </p>
                    </div>
                </div>
            )}

            {/* ── Pixel Art Kiuas ── */}
            <div
                onClick={handleClick}
                style={{ position: 'relative', cursor: isReady ? 'pointer' : 'wait' }}
                className={`transition-transform duration-200 ${isReady ? 'hover:scale-105 active:scale-95' : ''}`}
            >
                {/* Auto LED indicator */}
                {autoMode && <AutoLED size={PX} />}

                {/* Heat glow bloom behind the whole thing when hot */}
                {isReady && (
                    <div style={{
                        position: 'absolute',
                        inset: -PX * 2,
                        borderRadius: PX,
                        background: `radial-gradient(ellipse at 50% 60%, rgba(200,80,0,${0.15 + pulse * 0.05}) 0%, transparent 65%)`,
                        pointerEvents: 'none',
                        transition: 'background 0.6s',
                    }} />
                )}

                {/* Steam particles rising from basket when hot */}
                {isReady && (
                    <div style={{ position: 'absolute', top: ladleH + 2, left: 0, width: totalW, height: basketH, overflow: 'visible', pointerEvents: 'none' }}>
                        <SteamParticle x={PX * 2} delay={0}    size={PX} />
                        <SteamParticle x={PX * 5} delay={0.5}  size={PX * 1.5} />
                        <SteamParticle x={PX * 8} delay={1.0}  size={PX} />
                        <SteamParticle x={PX * 11} delay={0.25} size={PX * 0.8} />
                    </div>
                )}

                {/* LADLE — slides in when ready */}
                <div style={{
                    transition: 'opacity 0.4s, transform 0.4s',
                    opacity: isReady ? 1 : 0,
                    transform: isReady ? 'translateY(0)' : 'translateY(8px)',
                }}>
                    <PixelGrid rows={LADLE} size={PX} />
                </div>

                {/* BASKET */}
                <div style={{ position: 'relative' }}>
                    <PixelGrid rows={basket} size={PX} />
                </div>

                {/* BODY */}
                <div style={{ position: 'relative' }}>
                    <PixelGrid rows={body} size={PX} />

                    {/* Water fill overlay */}
                    {!isReady && (
                        <WaterOverlay
                            percent={100 - cooldownPercent}
                            bodyHeight={16} // fillable rows above legs
                            bodyWidth={BODY_COLS}
                            size={PX}
                        />
                    )}
                </div>

                {/* Hot vent glow at base */}
                {isReady && (
                    <div style={{
                        position: 'absolute',
                        bottom: PX * 2,
                        left: PX * 3,
                        width: PX * 8,
                        height: PX,
                        backgroundColor: C.H5,
                        borderRadius: PX,
                        filter: `blur(${PX}px)`,
                        opacity: 0.6 + pulse * 0.15,
                        pointerEvents: 'none',
                        transition: 'opacity 0.6s',
                    }} />
                )}
            </div>

            {/* ── Label / Status Bar ── */}
            <div className="relative bg-stone-950 px-3 py-1 border border-stone-800 rounded shadow-xl flex flex-col items-center min-w-[80px]">
                <div className="text-[10px] font-black uppercase tracking-widest" style={{
                    color: isReady ? '#d97706' : '#4a6080',
                }}>
                    {autoMode ? 'Auto' : isReady ? 'Löyly!' : 'Heating'}
                </div>
                {!isReady && (
                <div className="w-full h-0.5 bg-stone-900 mt-1 rounded-full overflow-hidden">
                    <div
                        className="h-full transition-all ease-linear"
                        style={{
                            width: `${cooldownPercent}%`,
                            backgroundColor: cooldownPercent > 66 ? '#d97706' : cooldownPercent > 33 ? '#c05020' : '#3060a0',
                        }}
                    />
                </div>
                )}
            </div>

            <style>{`
                @keyframes kiuasSteam {
                    0%   { transform: translateY(0)      scale(1);   opacity: 0.55; }
                    60%  { transform: translateY(-${PX*5}px) scale(1.5); opacity: 0.3; }
                    100% { transform: translateY(-${PX*10}px) scale(2.2); opacity: 0; }
                }
                @keyframes kiuasLED {
                    0%, 100% { opacity: 0.5; }
                    50%      { opacity: 1;   }
                }
            `}</style>
        </div>
    );
}