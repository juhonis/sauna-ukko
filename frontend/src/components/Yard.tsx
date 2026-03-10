import { useGameStore } from '../store/useGameStore';
import { UkkoCard } from './UkkoCard';

export function Yard() {
    const { ukkos, saunas, updateUkko, selectedSaunaId } = useGameStore();
    const yardUkkos = ukkos.filter(u => u.status === 'idle' || u.status === 'cooling_off');

    const selectedSauna = saunas.find(s => s.id === selectedSaunaId) || saunas[0];
    const isSaunaFull = selectedSauna ? ukkos.filter(u => u.locationId === selectedSauna.id).length >= selectedSauna.slots : true;

    return (
        <section>
            <div className="flex justify-between items-end mb-4">
                <h2 className="text-xl font-black text-amber-50 uppercase tracking-tighter">The Village Yard</h2>
                <p className="text-[10px] text-stone-500 font-bold uppercase tracking-widest">{yardUkkos.length} Resting</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {yardUkkos.map(ukko => (
                    <UkkoCard 
                        key={ukko.id} 
                        ukko={ukko} 
                        actions={
                            <button 
                                className={`w-full mt-3 py-2 font-black uppercase text-[10px] rounded transition-all
                                    ${isSaunaFull 
                                        ? 'bg-stone-900 text-stone-700 cursor-not-allowed border border-stone-800' 
                                        : 'bg-amber-700 hover:bg-amber-600 text-white shadow-[0_3px_0_rgb(120,63,4)] active:translate-y-1 active:shadow-none'
                                    }`}
                                disabled={isSaunaFull}
                                onClick={() => updateUkko(ukko.id, { 
                                    status: 'in_sauna',
                                    locationId: selectedSauna?.id
                                })}
                            >
                                {isSaunaFull ? 'Sauna Full' : `Move to ${selectedSauna?.name || 'Sauna'}`}
                            </button>
                        }
                    />
                ))}
                
                {yardUkkos.length === 0 && (
                    <div className="col-span-full py-12 text-center border-2 border-dashed border-stone-800 rounded-xl bg-stone-900/50">
                        <p className="text-stone-600 font-black uppercase tracking-widest text-sm">No one is in the yard...</p>
                        <p className="text-stone-700 text-[10px] uppercase font-bold mt-1">Everyone is either sweating or dead.</p>
                    </div>
                )}
            </div>
        </section>
    );
}