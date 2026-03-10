import { type Sauna } from '../types/game';
import { useGameStore } from '../store/useGameStore';
import { DraggableUkko } from './DraggableUkko';
import { useDroppable } from '@dnd-kit/core';

export function SaunaCard({ sauna }: { sauna: Sauna }) {
	const { ukkos, updateUkko, throwWater, setSaunaHeat } = useGameStore();
	
	const ukkosInHeat = ukkos.filter(u => u.locationId === sauna.id && (u.status === 'in_sauna' || u.status === 'fainted' || u.status === 'dead'));
	const ukkosCooling = ukkos.filter(u => u.locationId === sauna.id && u.status === 'cooling_off');

	const now = Date.now();
	const timeSinceLast = now - sauna.lastWaterThrownAt;
	const cooldownLeft = Math.max(0, (5000 - timeSinceLast) / 1000);
	const isReady = cooldownLeft === 0;

    const { setNodeRef: setHotRef, isOver: isHotOver } = useDroppable({
        id: `sauna:${sauna.id}:hot`,
    });

    const { setNodeRef: setCoolRef, isOver: isCoolOver } = useDroppable({
        id: `sauna:${sauna.id}:cool`,
    });

	return (
		<div className="p-4 bg-stone-900 border-2 border-stone-700 rounded-xl shadow-2xl space-y-4">
			<div className="flex justify-between items-center border-b border-stone-800 pb-2">
				<div>
					<h3 className="text-sm font-black text-amber-50 uppercase tracking-tighter">{sauna.name}</h3>
					<p className="text-[8px] text-stone-500 font-bold uppercase tracking-[0.2em]">{sauna.type} TYPE • LVL {sauna.level}</p>
				</div>
				<div className="text-right">
					<p className="text-xs font-black text-orange-500">{Math.floor(sauna.currentTemp)}°C</p>
					<p className="text-[8px] text-stone-600 font-bold uppercase">Heat</p>
				</div>
			</div>

			{/* Temp Slider */}
			<div className="space-y-1">
				<div className="flex justify-between text-[8px] uppercase font-bold text-stone-500">
					<span>30°C</span>
					<span>200°C</span>
				</div>
				<input 
					type="range" 
					min="30" 
					max="200" 
					value={sauna.targetTemp} 
					onChange={(e) => setSaunaHeat(sauna.id, parseInt(e.target.value))}
					className="w-full h-1 bg-stone-950 rounded-lg appearance-none cursor-pointer accent-orange-600 border border-stone-800"
				/>
			</div>

			{/* HOT SLOTS (SWEAT AREA) */}
			<div className="space-y-1">
                <h4 className="text-[8px] font-black text-orange-500 uppercase tracking-widest">
					Hot Sweat Area
				</h4>
				<div 
                    ref={setHotRef}
                    className={`grid grid-cols-3 gap-2 p-2 rounded-lg border-2 border-dashed transition-colors duration-200
                        ${isHotOver ? 'border-orange-500 bg-orange-500/10' : 'border-stone-800 bg-stone-950/30'}
                    `}
                >
					{Array.from({ length: sauna.slots }).map((_, i) => {
                        const ukko = ukkosInHeat[i];
                        return (
                            <div key={i} className="min-h-[100px] flex">
                                {ukko ? (
                                    <DraggableUkko 
                                        ukko={ukko} 
                                        actions={
                                            <button 
                                                className="w-full mt-2 py-0.5 text-[8px] font-black uppercase bg-blue-700 hover:bg-blue-600 text-white rounded"
                                                onClick={() => updateUkko(ukko.id, { status: 'cooling_off' })}
                                            >
                                                Cool 🧊
                                            </button>
                                        }
                                    />
                                ) : (
                                    <div className="flex-1 border border-dashed border-stone-800/50 rounded flex items-center justify-center text-stone-800">
                                        <span className="text-[7px] font-black uppercase">Empty</span>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

			{/* COOLING SLOTS (PORCH/BENCH) */}
            {sauna.coolingSlots > 0 && (
                <div className="space-y-1 pt-2 border-t border-stone-800">
                    <div className="flex justify-between items-center">
                        <h4 className="text-[8px] font-black text-cyan-500 uppercase tracking-widest">Cooling Bench</h4>
                        <span className="text-[7px] text-cyan-900 font-bold uppercase">Stamina +{sauna.staminaRegen}/s</span>
                    </div>
                    <div 
                        ref={setCoolRef}
                        className={`grid grid-cols-3 gap-2 p-2 rounded-lg border-2 border-dashed transition-colors duration-200
                            ${isCoolOver ? 'border-cyan-500 bg-cyan-500/10' : 'border-stone-800 bg-stone-950/30'}
                        `}
                    >
                        {Array.from({ length: sauna.coolingSlots }).map((_, i) => {
                            const ukko = ukkosCooling[i];
                            return (
                                <div key={i} className="min-h-[100px] flex">
                                    {ukko ? (
                                        <DraggableUkko 
                                            ukko={ukko} 
                                            actions={
                                                <div className="flex gap-1 mt-2">
                                                    <button 
                                                        className="flex-1 py-0.5 text-[8px] font-black uppercase bg-orange-700 hover:bg-orange-600 text-white rounded"
                                                        onClick={() => updateUkko(ukko.id, { status: 'in_sauna' })}
                                                    >
                                                        Heat
                                                    </button>
                                                    <button 
                                                        className="flex-1 py-0.5 text-[8px] font-black uppercase bg-stone-700 text-white rounded"
                                                        onClick={() => updateUkko(ukko.id, { status: 'idle', locationId: null })}
                                                    >
                                                        X
                                                    </button>
                                                </div>
                                            }
                                        />
                                    ) : (
                                        <div className="flex-1 border border-dashed border-cyan-950/30 rounded flex items-center justify-center text-cyan-950">
                                            <span className="text-[7px] font-black uppercase">Chill</span>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

			{/* Water Controls */}
			<div className="pt-2">
				<button 
					className={`w-full py-2 rounded-lg font-black uppercase tracking-widest text-sm transition-all duration-300 transform active:scale-95
						${isReady 
							? 'bg-blue-600 hover:bg-blue-500 text-white shadow-[0_2px_0_rgb(29,78,216)] border-b-0 mb-0.5' 
							: 'bg-stone-800 text-stone-600 cursor-not-allowed border border-stone-700 opacity-50'
						}`}
					disabled={!isReady}
					onClick={() => throwWater(sauna.id)}
				>
				{isReady ? 'Throw Water 💧' : `Reheating... (${cooldownLeft.toFixed(1)}s)`}
				</button>
				
				{sauna.loylyTicksLeft > 0 && (
					<div className="mt-2 p-1 bg-cyan-950/30 border border-cyan-900 rounded flex items-center justify-center gap-2 animate-pulse">
						<span className="text-sm">💨</span>
						<span className="text-[8px] font-black text-cyan-400 uppercase tracking-[0.2em]">Steam Active! ({sauna.loylyTicksLeft})</span>
					</div>
				)}
			</div>
		</div>
	);
}
