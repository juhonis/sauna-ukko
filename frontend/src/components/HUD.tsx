import { useState } from 'react';
import { useGameStore } from '../store/useGameStore';

export function HUD() {
  const { loyly, sisu, henki, maine, specialBuildings, isPaused, setPaused, totalTicks, hardReset, loylyPerSecond, maineMultiplierAverage } = useGameStore();
	const [showSettings, setShowSettings] = useState(false);

	// Calculate Year and Month
	const years = Math.floor(totalTicks / 12);
	const months = (totalTicks % 12) + 1; // +1 so it shows Month 1-12 instead of 0-11

	return (
		<header className="relative flex justify-between items-center bg-stone-900 p-2 px-6 rounded-lg border-b-2 border-stone-700 shadow-xl mx-2 mt-2">
			{/* Left: Löyly + Sisu + Henki + Calendar + Pause */}
			<div className="flex items-center gap-4">
				<div className="flex items-center gap-3">
					<span className="text-xl">💨</span>
					<div>
          <p className="text-[10px] uppercase tracking-widest text-stone-500 font-bold leading-tight">Löyly</p>
          <div className="flex items-baseline gap-2">
            <p className="text-lg font-black text-amber-50 leading-tight">{Math.floor(loyly)}</p>
            <p className="text-xs font-bold text-stone-500 leading-tight">+{loylyPerSecond}/s</p>
            {/* Maine multiplier - show if any Maine exists */}
            {maine > 0 && (
              <div 
                className="group relative"
                title={`${maine} Maine providing +${(maine * 0.1).toFixed(1)}% bonus`}
              >
                <span className="text-[10px] font-black text-cyan-400">
                  +{((maineMultiplierAverage - 1) * 100).toFixed(1)}%
                </span>
                {/* Tooltip */}
                <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 px-2 py-1 bg-stone-900 border border-cyan-700 rounded text-[9px] font-black text-cyan-400 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                  {maine} Maine = +{(maine * 0.1).toFixed(1)}% Löyly
                </div>
              </div>
            )}
          </div>
					</div>
				</div>
				<div className="flex items-center gap-3">
					<span className="text-xl">💎</span>
					<div>
						<p className="text-[10px] uppercase tracking-widest text-stone-500 font-bold leading-tight">Sisu</p>
						<p className="text-lg font-black text-amber-500 leading-tight">{sisu}</p>
					</div>
				</div>
  {/* Henki - only show if Spirit Forge is built */}
      {specialBuildings.length > 0 && (
        <div className="flex items-center gap-3">
          <span className="text-xl">🔥</span>
          <div>
            <p className="text-[10px] uppercase tracking-widest text-stone-500 font-bold leading-tight">Henki</p>
            <p className="text-lg font-black text-purple-400 leading-tight">{Math.floor(henki)}</p>
          </div>
        </div>
      )}

      {/* Maine - only show if The Spa is built */}
      {specialBuildings.some(sb => sb.blueprintKey === 'THE_SPA') && (
        <div className="flex items-center gap-3">
          <span className="text-xl">🌟</span>
          <div>
            <p className="text-[10px] uppercase tracking-widest text-stone-500 font-bold leading-tight">Maine</p>
            <p className="text-lg font-black text-cyan-400 leading-tight">{Math.floor(maine)}</p>
          </div>
        </div>
      )}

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
        <p className="text-[8px] tracking-[0.3em] uppercase text-stone-500 font-bold leading-tight">Steam Management Simulator</p>
      </div>

      {/* Right: Settings */}
      <div className="relative">
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="text-xl p-2 bg-stone-800 border border-stone-700 rounded hover:bg-stone-700 hover:border-stone-500 transition-all"
          title="Settings"
        >
          ⚙️
        </button>

        {/* Settings Dropdown */}
        {showSettings && (
          <div className="absolute right-0 top-full mt-2 w-48 bg-stone-900 border-2 border-amber-700/50 rounded-lg shadow-xl z-50">
            <button
              onClick={() => {
                console.log('Hard Reset button clicked in HUD');
                if (window.confirm('Are you sure? This will delete your village forever!')) {
                  console.log('Hard Reset confirmed in HUD, calling hardReset()');
                  hardReset();
                } else {
                  console.log('Hard Reset cancelled in HUD');
                }
                setShowSettings(false);
              }}
              className="w-full px-4 py-3 text-left text-xs font-black text-red-400 uppercase hover:bg-red-900/30 transition-colors border-b border-stone-800"
            >
              Hard Reset
            </button>
          </div>
        )}
      </div>
    </header>
  );
}