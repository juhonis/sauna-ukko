import { type Sauna } from '../types/game';
import { useGameStore } from '../store/useGameStore';
import { UkkoCard } from './UkkoCard';

export function SaunaCard({ sauna }: { sauna: Sauna }) {
	const { ukkos, updateUkko, throwWater, setSaunaHeat } = useGameStore();
	const ukkosInSauna = ukkos.filter(u => u.locationId === sauna.id);

	const now = Date.now();
	const timeSinceLast = now - sauna.lastWaterThrownAt;
	const cooldownLeft = Math.max(0, (5000 - timeSinceLast) / 1000);
	const isReady = cooldownLeft === 0;

	return (
		<div className="p-6 bg-stone-900 border-2 border-stone-700 rounded-xl shadow-2xl space-y-6">
			<div className="flex justify-between items-center border-b border-stone-800 pb-4">
				<div>
					<h3 className="text-xl font-black text-amber-50 uppercase tracking-tighter">{sauna.name}</h3>
					<p className="text-[10px] text-stone-500 font-bold uppercase tracking-[0.2em]">{sauna.type} TYPE • LVL {sauna.level}</p>
				</div>
				<div className="text-right">
					<p className="text-sm font-black text-orange-500">{Math.floor(sauna.currentHeat)}°C</p>
					<p className="text-[10px] text-stone-600 font-bold uppercase">Sauna Heat</p>
				</div>
			</div>

			{/* Temp Slider */}
			<div className="space-y-2">
				<div className="flex justify-between text-[10px] uppercase font-bold text-stone-500">
					<span>Mild (30°C)</span>
					<span>Searing (200°C)</span>
				</div>
				<input 
					type="range" 
					min="30" 
					max="200" 
					value={sauna.currentHeat} 
					onChange={(e) => setSaunaHeat(sauna.id, parseInt(e.target.value))}
					className="w-full h-2 bg-stone-950 rounded-lg appearance-none cursor-pointer accent-orange-600 border border-stone-800"
				/>
			</div>

			{/* Slots */}
			<div className="grid grid-cols-3 gap-3">
				{Array.from({ length: sauna.slots }).map((_, i) => {
					const ukko = ukkosInSauna[i];
					return (
						<div key={i} className="min-h-[140px] flex">
							{ukko ? (
								<div className="w-full flex">
									<UkkoCard 
										ukko={ukko} 
										actions={
											<button 
												className="w-full mt-2 py-1 text-[10px] font-black uppercase bg-stone-700 hover:bg-stone-600 text-white rounded transition-colors"
												onClick={() => updateUkko(ukko.id, { status: 'idle', locationId: null })}
											>
												Leave
											</button>
										}
									/>
								</div>
							) : (
								<div className="flex-1 border-2 border-dashed border-stone-800 rounded-lg flex flex-col items-center justify-center text-stone-700 p-2">
									<span className="text-2xl mb-1 opacity-20">🧖</span>
									<span className="text-[8px] font-black uppercase tracking-widest opacity-40">Empty Slot</span>
								</div>
							)}
						</div>
					);
				})}
			</div>

			{/* Water Controls */}
			<div className="pt-2">
				<button 
					className={`w-full py-4 rounded-lg font-black uppercase tracking-widest text-lg transition-all duration-300 transform active:scale-95
						${isReady 
							? 'bg-blue-600 hover:bg-blue-500 text-white shadow-[0_4px_0_rgb(29,78,216)] border-b-0 mb-1' 
							: 'bg-stone-800 text-stone-600 cursor-not-allowed border border-stone-700 opacity-50'
						}`}
					disabled={!isReady}
					onClick={() => throwWater(sauna.id)}
				>
				{isReady ? 'Throw Water 💧' : `Reheating Rocks... (${cooldownLeft.toFixed(1)}s)`}
				</button>
				
				{sauna.loylyTicksLeft > 0 && (
					<div className="mt-4 p-3 bg-cyan-950/30 border border-cyan-900 rounded-lg flex items-center justify-center gap-3 animate-pulse">
						<span className="text-xl">💨</span>
						<span className="text-xs font-black text-cyan-400 uppercase tracking-[0.2em]">Steam Active! ({sauna.loylyTicksLeft})</span>
					</div>
				)}
			</div>
		</div>
	);
}