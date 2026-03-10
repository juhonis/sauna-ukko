import { useEffect } from 'react';
import { useGameStore } from './store/useGameStore';
import { HUD } from './components/HUD';
import { SaunaCard } from './components/SaunaCard';
import { PublicSauna } from './components/PublicSauna';
import { Yard } from './components/Yard';
import { UkkoCard } from './components/UkkoCard';

function App() {
	const { tick, saunas, selectedSaunaId, selectSauna, ukkos } = useGameStore();

	useEffect(() => {
		const interval = setInterval(() => tick(), 1000);
		return () => clearInterval(interval);
	}, [tick]);

    const selectedSauna = saunas.find(s => s.id === selectedSaunaId);

	return (
		<div className="flex h-screen bg-stone-950 text-stone-100 font-mono overflow-hidden">
			{/* Sidebar: The Construction Zone */}
            <aside className="w-16 border-r-2 border-stone-800 flex flex-col items-center py-6 space-y-8 bg-stone-900/50">
                <div className="text-2xl grayscale opacity-50 hover:grayscale-0 hover:opacity-100 cursor-pointer transition-all" title="Basic Electric">⚡</div>
                <div className="text-2xl grayscale opacity-50 hover:grayscale-0 hover:opacity-100 cursor-pointer transition-all" title="Wood Burning">🔥</div>
                <div className="text-2xl grayscale opacity-50 hover:grayscale-0 hover:opacity-100 cursor-pointer transition-all" title="Smoke Sauna">💨</div>
                <div className="mt-auto text-xl opacity-20">v0.2</div>
            </aside>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                <HUD />
                
                <main className="flex-1 grid grid-cols-2 grid-rows-2 gap-4 p-4 min-h-0 overflow-auto">
                    {/* (Q1) SELECTED SAUNA */}
                    <section className="bg-stone-900/30 border-2 border-stone-800 rounded-xl p-4 overflow-y-auto min-h-0">
                        <div className="flex justify-between items-center mb-4 sticky top-0 bg-stone-950/80 backdrop-blur p-2 z-10 rounded-lg">
                            <h2 className="text-xl font-black text-amber-50 uppercase tracking-tighter">Selected Sauna</h2>
                            {selectedSauna && <span className="text-xs text-stone-500 uppercase font-bold tracking-widest">{selectedSauna.type}</span>}
                        </div>
                        {selectedSauna ? (
                            <SaunaCard sauna={selectedSauna} />
                        ) : (
                            <div className="h-full flex items-center justify-center text-stone-700 uppercase font-black tracking-widest text-sm">
                                Select a sauna to view details
                            </div>
                        )}
                    </section>

                    {/* (Q3) UKKO ROSTER */}
                    <section className="bg-stone-900/30 border-2 border-stone-800 rounded-xl p-4 overflow-y-auto min-h-0">
                        <div className="flex justify-between items-center mb-4 sticky top-0 bg-stone-950/80 backdrop-blur p-2 z-10 rounded-lg">
                            <h2 className="text-xl font-black text-amber-50 uppercase tracking-tighter">Ukko Roster</h2>
                            <span className="text-xs text-stone-500 uppercase font-bold tracking-widest">{ukkos.length} Total</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                            {ukkos.map(ukko => (
                                <div key={ukko.id} className="scale-90 origin-top-left">
                                    <UkkoCard ukko={ukko} />
                                </div>
                            ))}
                            {ukkos.length === 0 && (
                                <p className="col-span-2 text-center text-stone-700 py-8 uppercase font-bold text-xs">No Ukkos in village</p>
                            )}
                        </div>
                    </section>

                    {/* (Q2) THE VILLAGE MAP */}
                    <section className="bg-stone-900/30 border-2 border-stone-800 rounded-xl p-4 overflow-y-auto min-h-0">
                        <div className="flex justify-between items-center mb-4 sticky top-0 bg-stone-950/80 backdrop-blur p-2 z-10 rounded-lg">
                            <h2 className="text-xl font-black text-amber-50 uppercase tracking-tighter">Village Map</h2>
                        </div>
                        <div className="space-y-6">
                            <div className="grid grid-cols-4 gap-2">
                                {saunas.map(s => (
                                    <button 
                                        key={s.id}
                                        onClick={() => selectSauna(s.id)}
                                        className={`aspect-square rounded-lg border-2 flex flex-col items-center justify-center transition-all
                                            ${selectedSaunaId === s.id ? 'border-amber-500 bg-amber-500/10 shadow-[0_0_15px_rgba(245,158,11,0.2)]' : 'border-stone-800 bg-stone-900 hover:border-stone-600'}
                                        `}
                                    >
                                        <span className="text-2xl">🧖</span>
                                        <span className="text-[8px] font-black uppercase mt-1 truncate w-full px-1">{s.name}</span>
                                        <div className="w-12 h-1 bg-stone-950 rounded-full mt-1 overflow-hidden">
                                            <div className="h-full bg-orange-500" style={{ width: `${(s.currentHeat / 200) * 100}%` }} />
                                        </div>
                                    </button>
                                ))}
                            </div>
                            <Yard />
                        </div>
                    </section>

                    {/* (Q4) COMMERCE HUB */}
                    <section className="bg-stone-900/30 border-2 border-stone-800 rounded-xl p-4 overflow-y-auto min-h-0">
                        <div className="flex justify-between items-center mb-4 sticky top-0 bg-stone-950/80 backdrop-blur p-2 z-10 rounded-lg">
                            <h2 className="text-xl font-black text-amber-50 uppercase tracking-tighter">Commerce Hub</h2>
                        </div>
                        <div className="space-y-4">
                            <div className="flex border-b border-stone-800 gap-4 mb-4">
                                <button className="pb-2 border-b-2 border-amber-500 text-xs font-black uppercase tracking-widest">Draft</button>
                                <button className="pb-2 text-stone-600 text-xs font-black uppercase tracking-widest hover:text-stone-400">Items</button>
                                <button className="pb-2 text-stone-600 text-xs font-black uppercase tracking-widest hover:text-stone-400">Sisu</button>
                            </div>
                            <PublicSauna />
                        </div>
                    </section>
                </main>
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
