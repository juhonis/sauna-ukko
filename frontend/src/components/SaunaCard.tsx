import { useState } from 'react';
import { type Sauna } from '../types/game';
import { useGameStore } from '../store/useGameStore';
import { DraggableUkko } from './DraggableUkko';
import { useDroppable } from '@dnd-kit/core';
import { Kiuas } from './Kiuas';
import { SaunaThermometer } from './SaunaThermometer';
import { SAUNA_XP_THRESHOLDS } from '../types/saunaBlueprints';
import { SaunaUpgradePanel } from './SaunaUpgradePanel';

export function SaunaCard({ sauna }: { sauna: Sauna }) {
    const [isIsometric, setIsIsometric] = useState(true);
    const [showUpgrades, setShowUpgrades] = useState(false);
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

    // Perspective Variables
    const floorTransform = isIsometric ? 'rotateX(60deg) rotateZ(-45deg)' : 'none';
    const ukkoTransform = isIsometric ? 'rotateX(-60deg) rotateZ(45deg)' : 'none';
    const kiuasTransform = isIsometric ? 'rotateZ(45deg) rotateX(-20deg)' : 'none';

    return (
        <div className="relative p-6 pl-14 bg-stone-950 border-2 border-amber-900/40 rounded-2xl overflow-hidden shadow-2xl transition-all duration-500">
            {/* Upgrade Sidebar Trigger */}
            <button 
                onClick={() => setShowUpgrades(true)}
                className="absolute left-0 top-0 bottom-0 w-10 bg-amber-900/10 hover:bg-amber-700/20 border-r border-amber-900/20 flex items-center justify-center transition-all group z-20"
                title="Open Upgrades"
            >
                <div className="flex flex-col items-center gap-4">
                    <span className="text-lg group-hover:scale-110 transition-transform">🛠️</span>
                    <span className="[writing-mode:vertical-lr] rotate-180 text-[9px] font-black uppercase tracking-[0.3em] text-amber-900/60 group-hover:text-amber-600 transition-colors">
                        Upgrades
                    </span>
                </div>
            </button>

            {showUpgrades && (
                <SaunaUpgradePanel 
                    sauna={sauna} 
                    onClose={() => setShowUpgrades(false)} 
                />
            )}

            {/* Background Wood Pattern */}
            <div className="absolute inset-0 opacity-20 pointer-events-none" 
                 style={{ 
                    backgroundImage: 'repeating-linear-gradient(0deg, #2d1b0e, #2d1b0e 30px, #3d2b1e 30px, #3d2b1e 60px)',
                    backgroundSize: '100% 60px'
                 }} 
            />

            <div className="relative z-10">
                {/* Main Visual Area */}
                <div className="flex items-center gap-2">
                    
                    {/* Center: The Isometric Room */}
                    <div className="flex-1 flex justify-center">
                        <div className={`relative transition-all duration-700 ease-in-out ${isIsometric ? 'w-[480px] h-[340px] perspective-[1200px]' : 'w-[480px] h-[340px]'}`}>
                            
                            {/* The Floor Group */}
                            <div className="absolute inset-0 bg-stone-800/90 border-2 border-stone-700 shadow-inner rounded-lg overflow-hidden transition-all duration-700 ease-in-out"
                                style={{ transform: floorTransform }}>
                                
                                {/* Floor Pattern */}
                                <div className="absolute inset-0 opacity-10 pointer-events-none" 
                                     style={{ backgroundImage: 'linear-gradient(90deg, transparent 95%, #000 95%)', backgroundSize: '30px 100%' }} 
                                />

                                {/* Upper Bench (Hot Area) */}
                                <div 
                                    ref={setHotRef}
                                    className={`absolute border-4 border-amber-900/60 bg-orange-950/30 flex gap-2 p-2 transition-all duration-700
                                    ${isIsometric ? 'top-4 left-4 right-20 h-44 shadow-[20px_20px_0_rgba(0,0,0,0.5)]' : 'top-8 left-8 right-8 h-32 shadow-lg'}
                                    ${isHotOver ? 'border-orange-500 bg-orange-900/40' : ''}`}
                                >
                                    <div className="absolute inset-0 opacity-30 pointer-events-none" 
                                         style={{ backgroundImage: 'linear-gradient(0deg, transparent 90%, #000 90%)', backgroundSize: '100% 14px' }} 
                                    />

                                    {Array.from({ length: sauna.slots }).map((_, i) => {
                                        const ukko = ukkosInHeat[i];
                                        return (
                                            <div key={i} className="flex-1 border border-stone-800/50 bg-black/40 rounded flex items-center justify-center relative z-10 overflow-visible">
                                                {ukko ? (
                                                    <div className="transition-all duration-700" style={{ transform: ukkoTransform }}>
                                                        <DraggableUkko 
                                                            ukko={ukko} 
                                                            actions={
                                                                <button 
                                                                    className="w-full py-0.5 text-[7px] font-black uppercase bg-blue-700/80 hover:bg-blue-600 text-white rounded transition-colors"
                                                                    onClick={() => updateUkko(ukko.id, { status: 'cooling_off' })}
                                                                >
                                                                    Cool 🧊
                                                                </button>
                                                            }
                                                        />
                                                    </div>
                                                ) : (
                                                    <span className="text-[8px] text-stone-800 font-black uppercase">Upper</span>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* Lower Bench (Cooling Area) */}
                                {sauna.coolingSlots > 0 && (
                                    <div 
                                        ref={setCoolRef}
                                        className={`absolute border-4 border-cyan-900/60 bg-stone-800/80 flex gap-2 p-2 transition-all duration-700
                                        ${isIsometric ? 'bottom-20 left-4 right-32 h-24 shadow-[10px_10px_0_rgba(0,0,0,0.5)]' : 'bottom-24 left-12 right-12 h-24 shadow-md'}
                                        ${isCoolOver ? 'border-cyan-400 bg-cyan-900/30' : ''}`}
                                    >
                                        <div className="absolute inset-0 opacity-20 pointer-events-none" 
                                             style={{ backgroundImage: 'linear-gradient(0deg, transparent 90%, #000 90%)', backgroundSize: '100% 12px' }} 
                                        />

                                        {Array.from({ length: sauna.coolingSlots }).map((_, i) => {
                                            const ukko = ukkosCooling[i];
                                            return (
                                                <div key={i} className="flex-1 border border-cyan-950/30 bg-black/20 rounded flex items-center justify-center relative z-10 overflow-visible">
                                                    {ukko ? (
                                                        <div className="transition-all duration-700" style={{ transform: ukkoTransform }}>
                                                            <DraggableUkko 
                                                                ukko={ukko} 
                                                                actions={
                                                                    <div className="flex gap-1">
                                                                        <button 
                                                                            className="flex-1 py-0.5 text-[7px] font-black uppercase bg-orange-700/80 hover:bg-orange-600 text-white rounded transition-colors"
                                                                            onClick={() => updateUkko(ukko.id, { status: 'in_sauna' })}
                                                                        >
                                                                            Heat
                                                                        </button>
                                                                        <button 
                                                                            className="px-1 py-0.5 text-[7px] font-black uppercase bg-stone-700 hover:bg-stone-500 text-white rounded transition-colors"
                                                                            onClick={() => updateUkko(ukko.id, { status: 'idle', locationId: null })}
                                                                        >
                                                                            X
                                                                        </button>
                                                                    </div>
                                                                }
                                                            />
                                                        </div>
                                                    ) : (
                                                        <span className="text-[8px] text-cyan-950 font-black uppercase">Lower</span>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}

                                {/* The Kiuas */}
                                <div className={`absolute z-20 transition-all duration-700 ${isIsometric ? 'bottom-4 right-4' : 'bottom-4 right-8'}`} 
                                     style={{ transform: kiuasTransform }}>
                                    <Kiuas 
                                        isReady={isReady} 
                                        cooldownPercent={(timeSinceLast / 5000) * 100} 
                                        onClick={() => throwWater(sauna.id)} 
                                    />
                                </div>
                                {sauna.upgrades.hasAutoBucket && (
                                    <div className="absolute bottom-4 left-4 flex items-center gap-2 bg-black/40 px-2 py-1 rounded border border-stone-800">
                                        <span className="text-[8px] font-black text-stone-500 uppercase">Auto</span>
                                        <button 
                                            onClick={() => useGameStore.getState().toggleAutoBucket(sauna.id)}
                                            className={`w-8 h-4 rounded-full relative transition-colors ${sauna.upgrades.autoBucketOn ? 'bg-orange-600' : 'bg-stone-800'}`}
                                        >
                                            <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${sauna.upgrades.autoBucketOn ? 'left-4.5' : 'left-0.5'}`} />
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    

                    {/* Right Side Control: Thermometer */}
                    <div className="flex-shrink-0 pr-2">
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
                        <button 
                            onClick={() => setIsIsometric(!isIsometric)}
                            className="p-1 bg-stone-900 border border-stone-700 rounded hover:border-amber-500 transition-colors"
                            title="Toggle Perspective"
                        >
                            {isIsometric ? '🧊' : '⬜'}
                        </button>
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
