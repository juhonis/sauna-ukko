import { type ExtraDecal } from "../../engine/saunaVisualLayers";

// Extra decal components
export function WoodPile({ side }: { side: 'left'|'right' }) {
    const colors = ['#5c2d0a','#4a2408','#6a3410'];
    return (
        <div style={{
            position: 'absolute',
            bottom: '18%',
            [side]: '-12%',
            display: 'flex', flexDirection: 'column', gap: 1,
        }}>
            {[3,4,3].map((n, ri) => (
                <div key={ri} style={{ display: 'flex', gap: 1 }}>
                    {Array.from({length: n}).map((_, ci) => (
                        <div key={ci} style={{ width: 4, height: 4, backgroundColor: colors[(ri+ci)%3], borderRadius: 1 }} />
                    ))}
                </div>
            ))}
        </div>
    );
}

export function Dock({ side }: { side: 'left'|'right' }) {
  return (
    <div style={{
      position: 'absolute',
      bottom: 0,
      [side]: '-18%',
      width: '16%', height: '30%',
      backgroundImage: 'repeating-linear-gradient(90deg, #3d1e06 0px, #3d1e06 3px, #2a1204 3px, #2a1204 5px)',
      borderTop: '2px solid #5a2808',
    }} />
  );
}

export function Barrel({ side }: { side: 'left'|'right' }) {
    return (
        <div style={{
            position: 'absolute',
            bottom: '18%',
            [side]: '-10%',
            width: 8, height: 10,
            backgroundColor: '#5c2d0a',
            borderRadius: '2px 2px 3px 3px',
            border: '1px solid #3d1e06',
        }}>
            {[3, 6].map(t => (
                <div key={t} style={{ position: 'absolute', top: t, left: 0, right: 0, height: 1, backgroundColor: '#3d1e06' }} />
            ))}
        </div>
    );
}

export function HotTub({ side }: { side: 'left'|'right' }) {
    return (
            <div style={{
                position: 'absolute',
                bottom: '10%',
                [side]: '-22%',
                width: '20%', height: '20%',
                borderRadius: '50%',
                backgroundColor: '#1a3a5a',
                border: '2px solid #3d1e06',
                boxShadow: '0 0 6px rgba(58,112,168,0.4)',
            }} 
            />
    );
}

export function renderExtra(decal: ExtraDecal) {
    switch (decal.type) {
        case 'woodpile': return <WoodPile key={decal.type} side={decal.side} />;
        case 'dock':     return <Dock     key={decal.type} side={decal.side} />;
        case 'barrel':   return <Barrel   key={decal.type} side={decal.side} />;
        case 'hot_tub':  return <HotTub   key={decal.type} side={decal.side} />;
        default: return null;
    }
}