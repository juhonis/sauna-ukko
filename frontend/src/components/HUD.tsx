import { useGameStore } from '../store/useGameStore';

export function HUD() {
	const { loyly, sisu , isPaused, setPaused, totalTicks} = useGameStore();

	// Calculate Year and Month
    const years = Math.floor(totalTicks / 12);
    const months = (totalTicks % 12) + 1; // +1 so it shows Month 1-12 instead of 0-11

  return (
    <header className="relative flex justify-between items-center bg-stone-900 p-2 px-6 rounded-lg border-b-2 border-stone-700 shadow-xl mx-2 mt-2">
      {/* Left: Löyly + Sisu + Calendar + Pause */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3">
          <span className="text-xl">💨</span>
          <div>
            <p className="text-[10px] uppercase tracking-widest text-stone-500 font-bold leading-tight">Löyly</p>
            <p className="text-lg font-black text-amber-50 leading-tight">{Math.floor(loyly)}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xl">💎</span>
          <div>
            <p className="text-[10px] uppercase tracking-widest text-stone-500 font-bold leading-tight">Sisu</p>
            <p className="text-lg font-black text-amber-500 leading-tight">{sisu}</p>
          </div>
        </div>

        {/* CALENDAR */}
        <div className="flex items-center gap-3 bg-black/30 px-3 py-1 rounded border border-stone-800">
          <div className="flex flex-col items-center">
            <span className="text-[7px] font-black text-stone-600 uppercase">Year</span>
            <span className="text-xs font-black text-stone-300 font-mono leading-none">{years}</span>
          </div>
          <div className="w-[1px] h-4 bg-stone-800" />
          <div className="flex flex-col items-center">
            <span className="text-[7px] font-black text-stone-600 uppercase">Month</span>
            <span className="text-xs font-black text-stone-300 font-mono leading-none">{months}</span>
          </div>
        </div>

        {/* PAUSE CONTROL */}
        <button
          onClick={() => setPaused(!isPaused)}
          className={`flex items-center gap-2 px-3 py-1 rounded border-2 transition-all active:scale-95
            ${isPaused 
              ? 'bg-amber-600 border-amber-400 text-white animate-pulse' 
              : 'bg-stone-800 border-stone-700 text-stone-400 hover:border-stone-500'
            }`}
        >
          <span className="text-xs font-black uppercase tracking-tighter">
            {isPaused ? '▶ RESUME' : '⏸ PAUSE'}
          </span>
          <span className="text-[9px] opacity-50 font-bold border border-current px-1 rounded">SPACE</span>
        </button>
      </div>

      {/* Center: Title */}
      <div className="absolute left-1/2 transform -translate-x-1/2 text-center">
        <h1 className="text-xl font-black tracking-tighter text-amber-500 drop-shadow-md leading-tight">SAUNA-UKKO</h1>
        <p className="text-[8px] tracking-[0.3em] uppercase text-stone-500 font-bold leading-tight">Steam Management Simulator (version: alpha.beta.sigma.0000000000001)</p>
      </div>

      {/* Right: Empty spacer for balance */}
      <div className="w-32" />
    </header>
  );
}