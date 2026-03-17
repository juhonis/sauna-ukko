import { useGameStore } from '../store/useGameStore';

export function Graveyard() {
    const { ukkos, removeUkko } = useGameStore();
    const deadUkkos = ukkos.filter(u => u.status === 'dead');

    if (deadUkkos.length === 0) return null;

    return (
        <section className="mt-12 border-t-2 border-stone-800 pt-8">
            <h2 className="text-xl font-black text-stone-600 uppercase tracking-[0.2em] mb-4">The Honorable Graveyard</h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 opacity-80">
                {deadUkkos.map(ukko => (
                    <div key={ukko.id} className="p-4 bg-stone-900/40 border-2 border-stone-800 rounded-lg flex items-center justify-between gap-4 grayscale">
                        <div className="flex flex-col">
                            <h4 className="font-bold text-stone-400 text-sm leading-tight uppercase tracking-tighter">{ukko.name} (RIP, Age: {Math.floor(ukko.ageInTicks / 12)})</h4>
                            <p className="text-[10px] text-stone-600 font-bold uppercase tracking-widest mt-1">
                                {Math.floor(ukko.totalLoylyGenerated)} Löyly Generated
                            </p>
                        </div>
                        <button 
                            className="px-4 py-2 bg-stone-800 hover:bg-red-900 text-stone-500 hover:text-white text-[10px] font-black uppercase rounded transition-all border border-stone-700 hover:border-red-700"
                            onClick={() => removeUkko(ukko.id)}
                        >
                            Bury
                        </button>
                    </div>
                ))}
            </div>
        </section>
    );
}