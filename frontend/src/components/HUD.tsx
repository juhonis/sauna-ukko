import { useGameStore } from '../store/useGameStore';

export function HUD() {
	const { loyly, sisu } = useGameStore();

	return (
		<header className="flex justify-between items-center bg-stone-900 p-6 rounded-lg border-b-4 border-stone-700 shadow-xl mx-4 mt-4">
			<div className="flex items-center gap-4">
				<span className="text-3xl">💨</span>
				<div>
					<p className="text-xs uppercase tracking-widest text-stone-500 font-bold">Löyly</p>
					<p className="text-2xl font-black text-amber-50">{Math.floor(loyly)}</p>
				</div>
			</div>
			
			<div className="text-center">
				<h1 className="text-4xl font-black tracking-tighter text-amber-500 drop-shadow-md">SAUNA-UKKO</h1>
				<p className="text-[10px] tracking-[0.3em] uppercase text-stone-500 font-bold">Steam Management Simulator</p>
			</div>

			<div className="flex items-center gap-4">
				<div className="text-right">
					<p className="text-xs uppercase tracking-widest text-stone-500 font-bold">Sisu</p>
					<p className="text-2xl font-black text-amber-500">{sisu}</p>
				</div>
				<span className="text-3xl">💎</span>
			</div>
		</header>
	);
}