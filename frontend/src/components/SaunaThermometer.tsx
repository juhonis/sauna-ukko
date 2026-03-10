export function SaunaThermometer({ current, target, onChange, sauna }: any) {
    // Determine the "Safe Range" (e.g., 30 to 70 is green, 71+ is red/warning)
    const percentage = ((current - 30) / (200 - 30)) * 100;
    
    return (
        <div className="relative w-12 h-64 bg-stone-950 border-4 border-stone-800 rounded-lg p-1">
            {/* The Safe/Danger zones background */}
            <div className="absolute inset-x-2 bottom-0 top-0 bg-stone-900 rounded">
                <div className="absolute bottom-0 w-full bg-green-500/20" style={{ height: '23%' }} /> {/* 30-70 range */}
                <div className="absolute top-0 w-full bg-red-500/20" style={{ height: '77%' }} /> {/* 70-200 range */}
            </div>

            {/* The Actual Mercury */}
            <div 
                className="absolute bottom-0 inset-x-3 bg-gradient-to-t from-red-600 to-orange-400 rounded-t shadow-[0_0_15px_rgba(239,68,68,0.5)] transition-all duration-1000"
                style={{ height: `${percentage}%` }}
            />
            
            {/* Invisible Input for control */}
            <input 
                type="range" min="30" max="200" value={target} onChange={onChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-30 [appearance:slider-vertical]"
            />
        </div>
    );
}