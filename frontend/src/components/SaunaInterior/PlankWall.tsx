import { PLANK_H } from './constants';

interface PlankWallProps {
    color1?: string;
    color2?: string;
    grainColor?: string;
    plankH?: number;
}

/** Horizontal wood plank wall — fills its container */
export function PlankWall({
    color1 = '#2a1508',
    color2 = '#221004',
    grainColor = '#1a0c04',
    plankH = PLANK_H,
}: PlankWallProps) {
    return (
        <div className="absolute inset-0 pointer-events-none" style={{
            backgroundImage: `
                repeating-linear-gradient(
                    180deg,
                    ${color1} 0px,
                    ${color1} ${plankH - 2}px,
                    ${color2} ${plankH - 2}px,
                    ${color2} ${plankH}px
                )
            `,
        }}>
            {/* Grain lines */}
            <div className="absolute inset-0" style={{
                backgroundImage: `repeating-linear-gradient(
                    180deg,
                    transparent 0px,
                    transparent ${Math.floor(plankH * 0.4)}px,
                    ${grainColor}22 ${Math.floor(plankH * 0.4)}px,
                    ${grainColor}22 ${Math.floor(plankH * 0.4) + 1}px,
                    transparent ${Math.floor(plankH * 0.4) + 1}px,
                    transparent ${plankH}px
                )`,
            }} />
            {/* Vertical grain streaks */}
            <div className="absolute inset-0 opacity-10" style={{
                backgroundImage: `repeating-linear-gradient(
                    92deg,
                    transparent 0px, transparent 28px,
                    ${grainColor} 28px, ${grainColor} 29px,
                    transparent 29px, transparent 60px,
                    ${grainColor}80 60px, ${grainColor}80 61px
                )`,
            }} />
        </div>
    );
}
