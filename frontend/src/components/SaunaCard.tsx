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
    const currentLevelIndex = sauna.level - 1;
    const nextThreshold = SAUNA_XP_THRESHOLDS[sauna.level] || SAUNA_XP_THRESHOLDS[currentLevelIndex];
    const prevThreshold = SAUNA_XP_THRESHOLDS[currentLevelIndex] || 0;
    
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
        <div className="relative p-6 bg-stone-900 border-2 border-amber-900/30 rounded-2xl overflow-hidden shadow-2xl">
            {/* Background Wood Pattern */}
            <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'repeating-linear-gradient(45deg, #000, #000 10px, #222 10px, #222 20px)' }} />

            <div className="relative z-10">
                {/* Main Visual Area */}
                <div className="flex items-center">
                    
                    {/* Center: The Isometric Room (Flex-1 to take space and center its content) */}
                    <div className="flex-1 flex justify-center pl-12">
                        <div className="relative w-[400px] h-[280px] perspective-[1000px]">
                            {/* The Floor Group */}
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

                                {/* Bench 2 (Cooling Porch) */}
                                {sauna.coolingSlots > 0 && (
                                    <div 
                                        ref={setCoolRef}
                                        className={`absolute bottom-4 left-4 right-20 h-20 border-4 border-cyan-900 bg-stone-800 shadow-[5px_5px_0_rgba(0,0,0,0.3)] flex gap-2 p-2 transition-colors
                                        ${isCoolOver ? 'border-cyan-400 bg-cyan-900/20' : ''}`}
                                    >
                                        {/* Cooling slots logic here */}
                                    </div>
                                )}

                                {/* The Kiuas */}
                                <div className="absolute right-4 top-4" style={{ transform: 'rotateZ(45deg) rotateX(-20deg)' }}>
                                    <Kiuas 
                                        isReady={isReady} 
                                        cooldownPercent={(timeSinceLast / 5000) * 100} 
                                        onClick={() => throwWater(sauna.id)} 
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right: The Thermometer */}
                    <div className="flex-shrink-0 pr-4">
                        <SaunaThermometer 
                            current={sauna.currentTemp} 
                            target={sauna.targetTemp} 
                            maxTemp={sauna.maxTemp}
                            onChange={(e: any) => setSaunaHeat(sauna.id, parseInt(e.target.value))}
                        />
                    </div>
                </div>

                {/* Bottom Side: Sauna Info (Compact Footer) */}
                <div className="mt-6 pt-3 border-t border-stone-800/50 flex items-center justify-between text-[10px] uppercase font-black tracking-widest">
                    <div className="flex gap-4 items-center">
                        <span className="text-amber-50 text-xs italic">{sauna.name}</span>
                        <span className="text-stone-500">{sauna.type} • LVL {sauna.level}</span>
                    </div>
                    
                    <div className="flex gap-4 items-center flex-1 max-w-[250px] ml-8">
                        <span className="text-stone-500 whitespace-nowrap">XP: {Math.floor(sauna.lifetimeLoyly)}</span>
                        <div className="h-1.5 bg-stone-950 rounded-full flex-1 overflow-hidden border border-stone-800">
                            <div 
                                className="h-full bg-amber-600 shadow-[0_0_8px_rgba(217,119,6,0.5)] transition-all duration-500" 
                                style={{ width: `${progressPercent}%` }} 
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
