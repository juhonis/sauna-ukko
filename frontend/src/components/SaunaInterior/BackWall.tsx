import { PlankWall } from './PlankWall';

interface BackWallProps {
    heat: boolean;
}

/** Back wall with small window */
export function BackWall({ heat }: BackWallProps) {
    const glowColor = heat ? 'rgba(255,140,20,0.55)' : 'rgba(140,180,255,0.2)';
    const glowSize  = heat ? '60px' : '30px';
    return (
        <div className="absolute inset-0 pointer-events-none">
            <PlankWall color1="#1e0e05" color2="#170a03" grainColor="#0e0602" />
            {/* Window — top-right */}
            <div className="absolute" style={{ top: 44, right: 48, width: 36, height: 28 }}>
                {/* Frame */}
                <div className="absolute inset-0 border-2 rounded-sm" style={{ borderColor: '#3d1e08' }} />
                {/* Glass */}
                <div className="absolute inset-0.5 rounded-sm" style={{
                    backgroundColor: heat ? '#7a3010' : '#1a2a3a',
                    boxShadow: `inset 0 0 ${glowSize} ${glowColor}, 0 0 ${glowSize} ${glowColor}`,
                    transition: 'all 1s',
                }} />
                {/* Cross bar */}
                <div className="absolute inset-x-0 top-1/2 h-px -translate-y-px" style={{ backgroundColor: '#3d1e08' }} />
                <div className="absolute inset-y-0 left-1/2 w-px -translate-x-px" style={{ backgroundColor: '#3d1e08' }} />
            </div>
        </div>
    );
}
