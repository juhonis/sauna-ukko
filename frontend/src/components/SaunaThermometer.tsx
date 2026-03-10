export function SaunaThermometer({ current, target, onChange, maxTemp }: any) {
    const min = 30;
    const max = 200;
    const range = max - min;
    const percentage = ((current - min) / range) * 100;
    
    // Create markers for every 20 degrees from 40 to 200
    const markers = [];
    for (let i = 200; i >= 40; i -= 20) {
        markers.push(i);
    }

    // Calculate height of the "Safe/Available Heat Zone" (Green Bar)
    const limitPercentage = ((maxTemp - min) / range) * 100;

    return (
        <div className="relative w-28 h-80 flex items-center group select-none">
            {/* The Main Thermometer Body */}
            <div className="relative w-14 h-64 bg-stone-900 border-2 border-stone-800 shadow-[2px_2px_0_rgba(0,0,0,0.5)] flex flex-col items-center pt-4 pb-8">
                
                {/* Green "Safe" Bar - Shows the capability of the sauna */}
                <div 
                    className="absolute bottom-8 left-1 w-1.5 bg-emerald-500/40 shadow-[0_0_8px_rgba(16,185,129,0.3)] transition-all duration-500 rounded-full"
                    style={{ height: `calc(${limitPercentage}% - 4px)` }}
                />

                {/* The Glass Tube */}
                <div className="relative w-5 h-full bg-stone-950 border border-stone-800 overflow-hidden shadow-inner">
                    {/* The Mercury */}
                    <div 
                        className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-red-600 via-orange-500 to-orange-400 transition-all duration-1000 ease-out"
                        style={{ height: `${percentage}%` }}
                    >
                        {/* Mercury Glint */}
                        <div className="absolute top-0 left-0.5 w-1 h-full bg-white/20" />
                    </div>
                    
                    {/* Glass Highlight */}
                    <div className="absolute inset-y-0 right-0.5 w-1 bg-white/5 pointer-events-none" />
                </div>

                {/* The Bulb */}
                <div className="absolute bottom-3 w-10 h-10 rounded-full bg-red-700 border-2 border-stone-800 shadow-[2px_2px_0_rgba(0,0,0,0.5)] flex items-center justify-center">
                    <div className="w-6 h-6 rounded-full bg-red-600 shadow-inner overflow-hidden relative">
                        <div className="absolute top-1 left-2 w-3 h-3 rounded-full bg-white/20" />
                    </div>
                </div>

                {/* Target Indicator Arrow (Left Side) */}
                <div 
                    className="absolute left-0 w-4 h-4 bg-amber-500 transition-all duration-300 z-20"
                    style={{ 
                        bottom: `calc(${((target - min) / range) * 100}% + 20px)`,
                        clipPath: 'polygon(0 0, 100% 50%, 0 100%)',
                        transform: 'translateX(-100%)'
                    }}
                >
                     <div className="absolute top-1/2 left-full -translate-y-1/2 w-16 text-[9px] font-black text-amber-500 px-1 uppercase whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                        Set: {target}°C
                    </div>
                </div>
            </div>

            {/* Degree Numbers and Ticks (Right Side) */}
            <div className="absolute left-16 inset-y-0 flex flex-col justify-between py-10 pointer-events-none w-12">
                {markers.map(m => (
                    <div key={m} className="flex items-center gap-2 h-0">
                        <div className="w-3 h-[2px] bg-stone-700" />
                        <span className="text-[10px] font-black leading-none text-stone-400">
                            {m}
                        </span>
                    </div>
                ))}
            </div>

            {/* Current Temp Badge (Bottom) */}
            <div className="absolute -bottom-12 left-1/2 -translate-x-1/2 bg-stone-950 px-4 py-1.5 border border-stone-800 rounded shadow-xl flex flex-col items-center min-w-[60px]">
                <span className="text-xs font-black font-mono text-orange-500 leading-none">{Math.floor(current)}°C</span>
                <span className="text-[7px] text-stone-600 font-bold uppercase tracking-widest mt-1">Current</span>
            </div>

            {/* Fixed Range Input - Now fills the whole component area for better hit detection */}
            <input 
                type="range" 
                min={min} 
                max={maxTemp} 
                value={target} 
                onChange={onChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-30 [appearance:slider-vertical]"
                style={{ direction: 'rtl' }}
            />
        </div>
    );
}
