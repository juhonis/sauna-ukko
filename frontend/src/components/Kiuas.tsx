export function Kiuas({ isReady, cooldownPercent, onClick, autoMode }: any) {
    return (
        <div className="flex flex-col items-center gap-2 select-none">
            <div 
                onClick={onClick}
                className={`relative w-24 h-28 cursor-pointer transition-all duration-300 group
                    ${isReady ? 'hover:scale-105 active:scale-95' : 'opacity-90 cursor-wait'}`}
            >
                {/* The Stove Body (Metal Cylinder/Box) */}
                <div className={`absolute inset-x-2 bottom-0 h-20 bg-stone-800 border-2 border-stone-700 rounded-t-lg shadow-2xl transition-colors
                    ${isReady ? 'border-orange-900 shadow-orange-500/20' : 'border-stone-800'}`}>
                    
                    {/* Metal Straps/Rings (Detail) */}
                    <div className="absolute top-4 inset-x-0 h-[2px] bg-stone-700 opacity-50" />
                    <div className="absolute top-10 inset-x-0 h-[2px] bg-stone-700 opacity-50" />
                    <div className="absolute top-16 inset-x-0 h-[2px] bg-stone-700 opacity-50" />

                    {/* Heat Vent/Glow at the bottom */}
                    <div className={`absolute bottom-2 left-1/2 -translate-x-1/2 w-8 h-1 rounded-full blur-[2px] transition-colors duration-1000
                        ${isReady ? 'bg-orange-600 animate-pulse' : 'bg-stone-900'}`} 
                    />
                </div>

                {/* The Rock Basket (Top Part) */}
                <div className="absolute top-4 inset-x-0 h-12 bg-stone-900 border-2 border-stone-800 rounded-lg flex flex-wrap gap-0.5 p-1.5 overflow-hidden shadow-inner">
                    {/* Rocks */}
                    {Array.from({ length: 12 }).map((_, i) => (
                        <div 
                            key={i} 
                            className={`w-4 h-3 rounded-full transition-all duration-1000
                                ${isReady ? 'bg-stone-700 shadow-[inset_-1px_-1px_2px_rgba(255,100,0,0.2)]' : 'bg-stone-800'}`}
                            style={{ 
                                marginTop: i % 2 === 0 ? '2px' : '0px',
                                backgroundColor: isReady && i % 3 === 0 ? '#444' : undefined,
                                filter: isReady ? 'brightness(1.2)' : 'none'
                            }}
                        />
                    ))}

                    {/* Steam Glow Overlay */}
                    {isReady && (
                        <div className="absolute inset-0 bg-orange-500/10 animate-pulse pointer-events-none" />
                    )}
                </div>

                {/* Water/Steam Indicator (Ladle icon) */}
                <div className={`absolute -top-4 left-1/2 -translate-x-1/2 text-2xl transition-all duration-500
                    ${isReady ? 'opacity-100 translate-y-0 scale-110' : 'opacity-0 translate-y-4 scale-50'}`}>
                    🥄
                </div>

                {/* Cooldown Overlay (Water filling up) */}
                {!isReady && (
                    <div className="absolute inset-x-2 bottom-0 rounded-t-lg bg-blue-500/10 overflow-hidden pointer-events-none" style={{ height: '80px' }}>
                        <div 
                            className="absolute bottom-0 inset-x-0 bg-blue-400/30 transition-all ease-linear"
                            style={{ height: `${100 - cooldownPercent}%` }}
                        />
                    </div>
                )}
            </div>

            {/* Label */}
            <div className="bg-stone-950 px-3 py-1 border border-stone-800 rounded shadow-xl flex flex-col items-center min-w-[80px]">
                {/* Auto Mode Indicator */}
                {autoMode && (
                    <div className="absolute -right-2 -top-2 w-5 h-5 bg-orange-600 rounded-full border-2 border-stone-900 flex items-center justify-center text-[10px] animate-pulse z-30">
                        🤖
                    </div>
                )}
                {/* Change the button text if in auto mode */}
                <div className="text-[10px] font-black uppercase">
                    {autoMode ? 'System Active' : (isReady ? 'Throw Water' : 'Reheating')}
                </div>
                {!isReady && (
                    <div className="w-full h-0.5 bg-stone-900 mt-1 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500 transition-all ease-linear" style={{ width: `${cooldownPercent}%` }} />
                    </div>
                )}
            </div>
        </div>
    );
}
