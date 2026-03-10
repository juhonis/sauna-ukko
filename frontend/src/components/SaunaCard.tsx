import { type Sauna } from '../types/game';
import { useGameStore } from '../store/useGameStore';
import { DraggableUkko } from './DraggableUkko';
import { useDroppable } from '@dnd-kit/core';
import { Kiuas } from './Kiuas';
import { SaunaThermometer } from './SaunaThermometer';
import { SAUNA_XP_THRESHOLDS } from '../types/saunaBlueprints';

export function SaunaCard({ sauna }: { sauna: Sauna }) {
	const { ukkos, updateUkko, throwWater, setSaunaHeat } = useGameStore();
	
	const ukkosInHeat = ukkos.filter(u => u.locationId === sauna.id && (u.status === 'in_sauna' || u.status === 'fainted' || u.status === 'dead'));
	const ukkosCooling = ukkos.filter(u => u.locationId === sauna.id && u.status === 'cooling_off');

	const now = Date.now();
	const timeSinceLast = now - sauna.lastWaterThrownAt;
	const cooldownLeft = Math.max(0, (5000 - timeSinceLast) / 1000);
	const isReady = cooldownLeft === 0;

     // Calculate XP Progress
    // If level is 5 (max), we just use the max threshold to keep the bar full
    const currentLevelIndex = sauna.level - 1;
    const nextThreshold = SAUNA_XP_THRESHOLDS[sauna.level] || SAUNA_XP_THRESHOLDS[currentLevelIndex];
    const prevThreshold = SAUNA_XP_THRESHOLDS[currentLevelIndex] || 0;
    
    // This makes the progress bar represent the progress WITHIN the current level
    const progressInLevel = sauna.lifetimeLoyly - prevThreshold;
    const goalInLevel = nextThreshold - prevThreshold;
    const progressPercent = Math.min(100, (progressInLevel / goalInLevel) * 100);

    const { setNodeRef: setHotRef, isOver: isHotOver } = useDroppable({
        id: `sauna:${sauna.id}:hot`,
    });

    const { setNodeRef: setCoolRef, isOver: isCoolOver } = useDroppable({
        id: `sauna:${sauna.id}:cool`,
    });

    return (
        <div className="relative p-8 bg-stone-900 border-4 border-amber-900/20 rounded-2xl overflow-hidden shadow-2xl">
            {/* Background Wood Pattern */}
            <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'repeating-linear-gradient(45deg, #000, #000 10px, #222 10px, #222 20px)' }} />

            <div className="flex gap-8 items-start relative z-10">
                
                {/* Left Side: The Thermometer */}
                <SaunaThermometer 
                    current={sauna.currentTemp} 
                    target={sauna.targetTemp} 
                    onChange={(e: any) => setSaunaHeat(sauna.id, parseInt(e.target.value))}
                />

                {/* Center: The Isometric Room */}
                <div className="relative w-[400px] h-[300px] perspective-[1000px]">
                    
                    {/* The Floor */}
                    <div className="absolute inset-0 bg-stone-800 border-2 border-stone-700 shadow-inner rounded-lg"
                         style={{ transform: 'rotateX(60deg) rotateZ(-45deg)' }}>
                        
                        {/* Bench 1 (Hot Area) */}
                        <div 
                            ref={setHotRef}
                            className={`absolute top-4 left-4 right-12 h-32 border-4 border-stone-600 bg-stone-700 shadow-[10px_10px_0_rgba(0,0,0,0.3)] flex gap-2 p-2 transition-colors
                            ${isHotOver ? 'border-orange-500 bg-orange-900/40' : ''}`}
                        >
                            {Array.from({ length: sauna.slots }).map((_, i) => {
                                const ukko = ukkosInHeat[i];
                                return (
                                    <div key={i} className="flex-1 border border-stone-800/50 bg-black/20 rounded flex items-center justify-center relative">
                                        {ukko ? (
                                            <div className="scale-75 origin-center" style={{ transform: 'rotateX(-60deg) rotateZ(45deg)' }}>
                                                <DraggableUkko 
                                                    ukko={ukko} 
                                                    actions={
                                                        <button 
                                                            className="w-full mt-2 py-0.5 text-[8px] font-black uppercase bg-blue-700 text-white rounded"
                                                            onClick={() => updateUkko(ukko.id, { status: 'cooling_off' })}
                                                        >
                                                            Cool 🧊
                                                        </button>
                                                    }
                                                />
                                            </div>
                                        ) : (
                                            <span className="text-[8px] text-stone-800 font-black uppercase">Slot</span>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        {/* Bench 2 (Cooling Porch) - Lower down */}
                        {sauna.coolingSlots > 0 && (
                            <div 
                                ref={setCoolRef}
                                className={`absolute bottom-4 left-4 right-20 h-20 border-4 border-cyan-900 bg-stone-800 shadow-[5px_5px_0_rgba(0,0,0,0.3)] flex gap-2 p-2
                                ${isCoolOver ? 'border-cyan-400 bg-cyan-900/20' : ''}`}
                            >
                                {/* Cooling Slots here */}
                            </div>
                        )}

                        {/* The Kiuas (Placed on the floor) */}
                        <div className="absolute right-4 top-4" style={{ transform: 'rotateZ(45deg) rotateX(-20deg)' }}>
                            <Kiuas 
                                isReady={isReady} 
                                cooldownPercent={(timeSinceLast / 5000) * 100} 
                                onClick={() => throwWater(sauna.id)} 
                            />
                        </div>
                    </div>
                </div>

                {/* Right Side: Sauna Info */}
                <div className="flex-1 space-y-4">
                    <div>
                        <h2 className="text-2xl font-black italic text-amber-50 uppercase">{sauna.name}</h2>
                        <div className="text-xs font-bold text-stone-500 uppercase tracking-widest">{sauna.type} Sauna • LVL {sauna.level}</div>
                    </div>
                    
                    <div className="p-4 bg-black/40 rounded border border-stone-800">
                        <div className="text-[10px] text-stone-500 uppercase mb-1">Lifetime Löyly (XP)</div>
                        <div className="text-lg font-mono text-amber-500">{Math.floor(sauna.lifetimeLoyly)}</div>
                        {/* XP Progress Bar */}
                        <div className="h-1 bg-stone-900 rounded-full mt-2 overflow-hidden">
                            <div className="h-full bg-amber-600" style={{ width: `${(sauna.lifetimeLoyly / nextThreshold) * 100}%` }} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}