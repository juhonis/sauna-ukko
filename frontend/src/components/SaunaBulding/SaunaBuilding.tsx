import { useMemo } from "react";
import { type SaunaVisual } from "../../types/saunaBlueprints";
import { buildSaunaVisual } from "../../engine/saunaVisualBuilder";
import { renderExtra } from "./ExtraDecals";

export function SaunaBuilding({
    visual,
    isHot,
    isSelected,
}: {
    visual:     SaunaVisual;
    isHot:      boolean;
    isSelected: boolean;
}) {
    const { grid, smokePuffs, extras } = useMemo(() => buildSaunaVisual(visual), [visual]);

    return (
        <div
            className="relative w-full h-full pointer-events-none"
            style={{ imageRendering: 'pixelated' }}
        >
            {/* Smoke puffs */}
            {isHot && smokePuffs.map((s, i) => (
                <div
                    key={i}
                    className="absolute animate-sauna-smoke"
                    style={{ left: s.x, top: s.y, animationDelay: `${s.d}s` }}
                >
                    <div className="w-2 h-2 bg-stone-400/40 rounded-full blur-[1px]" />
                </div>
            ))}

            {/* Extras (wood pile, dock, etc.) */}
            {extras.map(renderExtra)}

            {/* Pixel grid */}
            <div className="flex flex-col w-full h-full">
                {grid.map((row, ri) => (
                <div key={ri} className="flex flex-1">
                    {row.map((color, ci) => (
                    <div
                        key={ci}
                        className="flex-1"
                        style={{ backgroundColor: color ?? 'transparent' }}
                    />
                    ))}
                </div>
                ))}
            </div>

            {/* Heat glow */}
            {isHot && (
                <div
                    className="absolute inset-0 pointer-events-none animate-pulse"
                    style={{
                        background: 'radial-gradient(ellipse at 75% 65%, rgba(255,80,0,0.12) 0%, transparent 65%)',
                    }}
                />
            )}

            {/* Selected outline */}
            {isSelected && (
                <div
                    className="absolute inset-0 pointer-events-none"
                    style={{ boxShadow: '0 0 0 2px rgba(245,158,11,0.8), 0 0 14px rgba(245,158,11,0.3)' }}
                />
            )}
        </div>
    );
}