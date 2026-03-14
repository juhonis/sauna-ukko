interface SteamWispProps {
    x: string;
    delay: number;
}

/** Steam wisps */
export function SteamWisp({ x, delay }: SteamWispProps) {
    return (
        <div className="absolute pointer-events-none" style={{
            bottom: '35%', left: x,
            width: 6, height: 12,
            borderRadius: '50%',
            backgroundColor: 'rgba(220,220,210,0.25)',
            animation: `steamRise 2.2s ease-out infinite`,
            animationDelay: `${delay}s`,
        }} />
    );
}
