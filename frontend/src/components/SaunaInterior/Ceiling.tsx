import { PlankWall } from './PlankWall';

interface CeilingProps {
    heat: boolean;
}

/** Ceiling with visible beams */
export function Ceiling({ heat }: CeilingProps) {
    return (
        <div className="absolute top-0 left-0 right-0 h-10 z-10 overflow-hidden">
            {/* Ceiling base */}
            <div className="absolute inset-0" style={{ backgroundColor: '#1a0c04' }}>
                <PlankWall color1="#1a0c04" color2="#120804" plankH={10} />
            </div>
            {/* Ceiling beams — vertical dark strips */}
            {[60, 140, 220, 310, 390].map((x, i) => (
                <div key={i} className="absolute top-0 bottom-0 w-3" style={{
                    left: x,
                    background: 'linear-gradient(90deg, #0d0604, #1a0c06, #0d0604)',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.8)',
                }} />
            ))}
            {/* Heat haze at ceiling when hot */}
            {heat && (
                <div className="absolute inset-0 pointer-events-none" style={{
                    background: 'linear-gradient(180deg, rgba(255,80,0,0.06) 0%, transparent 100%)',
                    animation: 'ceilHaze 3s ease-in-out infinite alternate',
                }} />
            )}
            {/* Ceiling shadow drop */}
            <div className="absolute bottom-0 left-0 right-0 h-4" style={{
                background: 'linear-gradient(180deg, rgba(0,0,0,0.6) 0%, transparent 100%)',
            }} />
        </div>
    );
}
