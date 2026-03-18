import { useGameStore } from '../store/useGameStore';
import { UkkoAvatar } from './UkkoAvatar';
import { DRAFT_COSTS } from '../constants/game';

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
          disabled={freeVolunteerRolls === 0 && sisu < DRAFT_COSTS.Volunteer}
          className={`px-3 py-1 text-[10px] font-black uppercase rounded transition-all shadow-[0_2px_0_rgb(41,37,36)] active:translate-y-[2px] active:shadow-none ${
            freeVolunteerRolls > 0 || sisu >= DRAFT_COSTS.Volunteer
              ? 'bg-stone-800 hover:bg-stone-700 text-stone-300 border border-stone-700'
              : 'bg-stone-800 text-stone-600 border-stone-900 opacity-50 cursor-not-allowed'
          }`}
        >
          Volunteer {freeVolunteerRolls > 0 ? `(${freeVolunteerRolls} Free)` : `(${DRAFT_COSTS.Volunteer} Sisu)`}
        </button>
        <button 
            onClick={() => refreshDraft('Hero')} 
            disabled={sisu < DRAFT_COSTS.Hero}
            className={`px-3 py-1 text-[10px] font-black uppercase rounded transition-all border shadow-[0_2px_0_rgba(0,0,0,0.3)] active:translate-y-[2px] active:shadow-none
                ${sisu >= DRAFT_COSTS.Hero 
                    ? 'bg-amber-800 hover:bg-amber-700 text-amber-100 border-amber-900' 
                    : 'bg-stone-800 text-stone-600 border-stone-900 opacity-50 cursor-not-allowed'
                }`}
        >
            Hero ({DRAFT_COSTS.Hero})
        </button>
        <button 
            onClick={() => refreshDraft('Legend')} 
            disabled={sisu < DRAFT_COSTS.Legend}
            className={`px-3 py-1 text-[10px] font-black uppercase rounded transition-all border shadow-[0_2px_0_rgba(0,0,0,0.3)] active:translate-y-[2px] active:shadow-none
                ${sisu >= DRAFT_COSTS.Legend 
                    ? 'bg-purple-900 hover:bg-purple-800 text-purple-100 border-purple-700' 
                    : 'bg-stone-800 text-stone-600 border-stone-900 opacity-50 cursor-not-allowed'
                }`}
        >
            Legend ({DRAFT_COSTS.Legend})
        </button>
        <button 
            onClick={() => refreshDraft('Grandmaster')} 
            disabled={sisu < DRAFT_COSTS.Grandmaster}
            className={`px-3 py-1 text-[10px] font-black uppercase rounded transition-all border shadow-[0_2px_0_rgba(0,0,0,0.3)] active:translate-y-[2px] active:shadow-none
                ${sisu >= DRAFT_COSTS.Grandmaster 
                    ? 'bg-amber-700 hover:bg-amber-600 text-amber-100 border-amber-500' 
                    : 'bg-stone-800 text-stone-600 border-stone-900 opacity-50 cursor-not-allowed'
                }`}
        >
            Grandmaster ({DRAFT_COSTS.Grandmaster})
        </button>
                </div>
            </div>

    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {draftBoard.length > 0 ? (
        draftBoard.map((ukko, i) => (
          <div key={ukko.id} className="group relative p-4 bg-stone-950/80 border-2 border-stone-800 rounded-lg overflow-hidden transition-all hover:border-stone-600 hover:bg-stone-900">
            <div className="relative z-10 flex flex-col h-full">
              {/* Header: Name, Rarity, Archetype */}
              <div className="mb-3 border-b border-stone-800 pb-2">
                <h4 className="font-black text-lg text-amber-50 leading-tight uppercase tracking-tighter truncate">
                  {ukko.name} <span className="text-stone-500 text-sm">(Age: {Math.floor(ukko.ageInTicks / 12)})</span>
                </h4>
                <div className="flex justify-between items-center mt-1">
                  <p className={`text-[9px] uppercase font-bold tracking-widest ${rarityColors[ukko.rarity]}`}>
                    {ukko.rarity}
                  </p>
                  <p className="text-[9px] uppercase font-bold text-stone-500 tracking-widest">
                    {ukko.archetype}
                  </p>
                </div>
              </div>

              {/* Main Content: Avatar + Stats */}
              <div className="flex gap-3 mb-4 flex-1 min-h-0">
                {/* Left: Avatar */}
                <div className="flex-shrink-0">
                  <UkkoAvatar
                    appearance={ukko.appearance}
                    status="idle"
                    size={4}
                    className="pointer-events-auto"
                  />
                </div>

                {/* Right: Traits + Stats */}
                <div className="flex-1 min-w-0 space-y-2">
                  {/* Traits */}
                  {ukko.traits.length > 0 && (
                    <div className="space-y-0.5">
                      <p className="text-[8px] uppercase font-bold text-stone-600 tracking-widest">Traits</p>
                      <div className="flex flex-wrap gap-1">
                        {ukko.traits.map((trait) => (
                          <span
                            key={trait}
                            className="px-1.5 py-0.5 bg-stone-800 text-stone-400 text-[8px] font-bold uppercase rounded"
                          >
                            {trait}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Stats Grid */}
                  <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[10px] font-bold text-stone-500 uppercase tracking-tight">
                    <div className="flex justify-between">
                      <span>Heat Res</span>
                      <span className="text-stone-300">{(ukko.heatResist * 100).toFixed(0)}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Social</span>
                      <span className="text-stone-300">{ukko.social}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Alcohol</span>
                      <span className="text-stone-300">{ukko.alcoholTolerance}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Wisdom</span>
                      <span className="text-stone-300">{ukko.wisdom}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Health</span>
                      <span className="text-stone-300">{Math.floor(ukko.maxHealth)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Stamina</span>
                      <span className="text-stone-300">{Math.floor(ukko.maxStamina)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recruit Button */}
              <button
                onClick={() => claimDraftUkko(i)}
                className="w-full py-2 bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-black uppercase rounded transition-all shadow-[0_3px_0_rgb(6,78,59)] active:translate-y-[2px] active:shadow-none"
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