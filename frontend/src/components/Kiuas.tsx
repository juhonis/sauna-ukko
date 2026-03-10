export function Kiuas({ isReady, cooldownPercent, onClick }: any) {
    return (
        <div 
            onClick={onClick}
            className={`relative w-16 h-16 cursor-pointer transition-all duration-500 group
                ${isReady ? 'hover:scale-110' : 'opacity-80'}`}
        >
            {/* The Stove Body (CSS Cube) */}
            <div className={`absolute inset-0 bg-stone-800 border-2 border-stone-700 rounded-sm shadow-xl 
                ${isReady ? 'shadow-orange-500/50' : ''}`}>
                
                {/* Glowing Rocks */}
                <div className={`absolute top-1 left-1 right-1 h-4 rounded-full transition-colors duration-1000
                    ${isReady ? 'bg-orange-600 animate-pulse' : 'bg-stone-900'}`} />
                
                {/* Cooldown filling from bottom to top */}
                {!isReady && (
                    <div 
                        className="absolute bottom-0 left-0 right-0 bg-blue-500/20 transition-all"
                        style={{ height: `${cooldownPercent}%` }}
                    />
                )}
            </div>
            
            {/* Steam label */}
            {isReady && <span className="absolute -top-8 left-1/2 -translate-x-1/2 text-xl animate-bounce">💧</span>}
        </div>
    );
}