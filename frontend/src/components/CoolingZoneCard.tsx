import { useGameStore } from '../store/useGameStore';

export function CoolingZoneCard({ zone }) {
    const { ukkos, updateUkko } = useGameStore();
    const ukkosInZone = ukkos.filter(u => u.locationId === zone.id);

    return (
        <div className="cooling-card border-2 border-blue-900 bg-blue-50/10 p-4 rounded">
            <h3 className="text-blue-400 font-bold">{zone.name}</h3>
            <p className="text-xs text-blue-200 mb-2">Regen: +{zone.staminaRegen} Stamina/s</p>
            
            <div className="flex gap-2">
                {Array.from({ length: zone.slots }).map((_, i) => {
                    const ukko = ukkosInZone[i];
                    return (
                        <div key={i} className="w-24 h-32 border border-blue-800 flex flex-col items-center justify-center bg-black/20 relative group">
                            {ukko ? (
                                <div className="text-center">
                                    <span className="text-2xl">🧊</span>
                                    <div className="text-[10px] truncate w-20">
                                      {ukko.name} <span className="text-[9px] text-stone-500">({Math.floor(ukko.ageInTicks / 12)})</span>
                                    </div>
                                    <button 
                                        className="text-[10px] bg-blue-700 px-1 mt-1"
                                        onClick={() => updateUkko(ukko.id, { status: 'idle', locationId: null })}
                                    >
                                        EXIT
                                    </button>
                                </div>
                            ) : (
                                <span className="text-[10px] text-blue-900">EMPTY</span>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}