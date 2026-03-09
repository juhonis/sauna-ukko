import { useEffect } from 'react';
import { useGameStore } from './store/useGameStore';
import { HUD } from './components/HUD';
import { SaunaCard } from './components/SaunaCard';
import { PublicSauna } from './components/PublicSauna';
import { Yard } from './components/Yard';
import { Graveyard } from './components/Graveyard';

function App() {
	const { tick, saunas } = useGameStore();

	useEffect(() => {
		const interval = setInterval(() => tick(), 1000);
		return () => clearInterval(interval);
	}, [tick]);

	return (
		<div className="min-h-screen bg-stone-950 text-stone-100 font-mono selection:bg-amber-500/30">
			<div className="max-w-7xl mx-auto p-4 md:p-8 space-y-12">
				<HUD />
				
				<div className="grid grid-cols-1 xl:grid-cols-2 gap-12 items-start">
					{/* Left Side: Management */}
					<div className="space-y-12">
						<section>
							<div className="flex justify-between items-end mb-4 px-2">
								<h2 className="text-3xl font-black text-amber-50 uppercase tracking-tighter">Active Saunas</h2>
								<p className="text-xs text-stone-500 font-bold uppercase tracking-widest">{saunas.length} Built</p>
							</div>
							<div className="space-y-6">
								{saunas.map(s => <SaunaCard key={s.id} sauna={s} />)}
							</div>
						</section>
						
						<PublicSauna />
					</div>

					{/* Right Side: The Village */}
					<div className="space-y-12">
						<Yard />
						<Graveyard />
					</div>
				</div>
			</div>

			{/* Background Decor */}
			<div className="fixed inset-0 pointer-events-none opacity-5 overflow-hidden z-[-1]">
				<div className="absolute top-1/4 -left-20 text-[20rem] rotate-12">🧖</div>
				<div className="absolute bottom-1/4 -right-20 text-[20rem] -rotate-12">🔥</div>
			</div>
		</div>
	);
}

export default App;