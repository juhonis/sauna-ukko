import { useGameStore } from '../store/useGameStore';

export function HUD() {
	const { loyly, sisu } = useGameStore();

	return (
		<header className="flex justify-between items-center bg-stone-900 p-2 px-6 rounded-lg border-b-2 border-stone-700 shadow-xl mx-2 mt-2">
			<div className="flex items-center gap-3">
				<span className="text-xl">💨</span>
				<div>
					<p className="text-[10px] uppercase tracking-widest text-stone-500 font-bold leading-tight">Löyly</p>
					<p className="text-lg font-black text-amber-50 leading-tight">{Math.floor(loyly)}</p>
				</div>
			</div>
			
			<div className="text-center">
				<h1 className="text-xl font-black tracking-tighter text-amber-500 drop-shadow-md leading-tight">SAUNA-UKKO</h1>
				<p className="text-[8px] tracking-[0.3em] uppercase text-stone-500 font-bold leading-tight">Steam Management Simulator</p>
			</div>

			<div className="flex items-center gap-3">
				<div className="text-right">
					<p className="text-[10px] uppercase tracking-widest text-stone-500 font-bold leading-tight">Sisu</p>
					<p className="text-lg font-black text-amber-500 leading-tight">{sisu}</p>
				</div>
				<span className="text-xl">💎</span>
			</div>
		</header>
	);
}