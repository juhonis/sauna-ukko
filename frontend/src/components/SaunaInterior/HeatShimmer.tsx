interface HeatShimmerProps {
    temp: number;
}

/** Ambient heat shimmer overlay */
export function HeatShimmer({ temp }: HeatShimmerProps) {
    const intensity = Math.min(1, (temp - 40) / 120);
    if (intensity <= 0) return null;
    return (
        <div className="absolute inset-0 pointer-events-none z-30" style={{
            background: `radial-gradient(ellipse at 85% 75%, rgba(255,80,0,${intensity * 0.18}) 0%, transparent 55%)`,
            animation: 'heatPulse 2.5s ease-in-out infinite alternate',
        }} />
    );
}
