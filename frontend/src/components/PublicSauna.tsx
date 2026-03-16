import { useGameStore } from '../store/useGameStore';

export function PublicSauna() {
  const { draftBoard, refreshDraft, claimDraftUkko, sisu, freeVolunteerRolls } = useGameStore();

    const rarityColors = {
        Common: 'text-stone-400',
        Rare: 'text-blue-400',
        Epic: 'text-purple-400',
        Legendary: 'text-amber-500 font-black tracking-widest animate-pulse',
    };

    return (
        <section className="bg-stone-900/50 p-6 rounded-xl border-2 border-stone-800 shadow-inner">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 pb-4 border-b border-stone-800">
                <div>
                    <h2 className="text-2xl font-black text-amber-50 uppercase tracking-tighter">Public Sauna Board</h2>
                    <p className="text-[10px] text-stone-500 font-bold uppercase tracking-[0.2em] mt-1">Hire new village workers</p>
                </div>
                
      <div className="flex gap-2">
        <button
          onClick={() => refreshDraft('Volunteer')}
          disabled={freeVolunteerRolls === 0 && sisu < 1}
          className={`px-3 py-1 text-[10px] font-black uppercase rounded transition-all shadow-[0_2px_0_rgb(41,37,36)] active:translate-y-[2px] active:shadow-none ${
            freeVolunteerRolls > 0 || sisu >= 1
              ? 'bg-stone-800 hover:bg-stone-700 text-stone-300 border border-stone-700'
              : 'bg-stone-800 text-stone-600 border-stone-900 opacity-50 cursor-not-allowed'
          }`}
        >
          Volunteer {freeVolunteerRolls > 0 ? `(${freeVolunteerRolls} Free)` : '(1 Sisu)'}
        </button>
                    <button 
                        onClick={() => refreshDraft('Hero')} 
                        disabled={sisu < 5}
                        className={`px-3 py-1 text-[10px] font-black uppercase rounded transition-all border shadow-[0_2px_0_rgba(0,0,0,0.3)] active:translate-y-[2px] active:shadow-none
                            ${sisu >= 5 
                                ? 'bg-amber-800 hover:bg-amber-700 text-amber-100 border-amber-900' 
                                : 'bg-stone-800 text-stone-600 border-stone-900 opacity-50 cursor-not-allowed'
                            }`}
                    >
                        Village Hero (5 Sisu)
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {draftBoard.length > 0 ? (
                    draftBoard.map((ukko, i) => (
                        <div key={ukko.id} className="group relative p-4 bg-stone-950/80 border-2 border-stone-800 rounded-lg overflow-hidden transition-all hover:border-stone-600 hover:bg-stone-900">
                            <div className="relative z-10 flex flex-col h-full">
                                <div className="mb-3">
                                    <h4 className="font-black text-lg text-amber-50 leading-tight uppercase tracking-tighter truncate">{ukko.name}</h4>
                                    <p className={`text-[9px] uppercase font-bold tracking-widest ${rarityColors[ukko.rarity]}`}>
                                        {ukko.rarity}
                                    </p>
                                </div>
                                
                                <div className="space-y-1 mb-4 text-[10px] font-bold text-stone-500 uppercase tracking-tight">
                                    <div className="flex justify-between">
                                        <span>Heat Res</span>
                                        <span className="text-stone-300">{(ukko.heatResist * 100).toFixed(0)}%</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Capacity</span>
                                        <span className="text-stone-300">{Math.floor(ukko.maxStamina)}</span>
                                    </div>
                                </div>

                                <button 
                                    onClick={() => claimDraftUkko(i)}
                                    className="mt-auto w-full py-2 bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-black uppercase rounded transition-all shadow-[0_3px_0_rgb(6,78,59)] active:translate-y-[2px] active:shadow-none"
                                >
                                    RECRUIT
                                </button>
                            </div>

                            {/* Decorative Icon */}
                            <span className="absolute -bottom-2 -right-2 text-4xl opacity-5 transform rotate-12 group-hover:rotate-0 transition-transform duration-500">
                                🧖
                            </span>
                        </div>
                    ))
                ) : (
                <div className="col-span-3 py-12 text-center border-2 border-dashed border-stone-800 rounded-xl bg-stone-950/30">
                    <p className="text-stone-600 font-black uppercase tracking-widest text-sm mb-1">Board is empty</p>
                    <p className="text-stone-700 text-[10px] uppercase font-bold">Refresh to see visiting Ukkos.</p>
                </div>
                )}
            </div>
        </section>
    );
}