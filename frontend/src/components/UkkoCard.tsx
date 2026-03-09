import { type Ukko } from '../types/game';
import { useGameStore } from '../store/useGameStore';

interface UkkoCardProps {
    ukko: Ukko;
    actions?: React.ReactNode;
}

export function UkkoCard({ ukko, actions }: UkkoCardProps) {
    const isFainted = ukko.status === 'fainted';
    const isDead = ukko.status === 'dead';

    const rarityColors = {
        Common: 'text-stone-400',
        Rare: 'text-blue-400 font-bold',
        Epic: 'text-purple-400 font-bold',
        Legendary: 'text-amber-500 font-black tracking-wider animate-pulse',
    };

    return (
        <div className={`relative group p-4 bg-stone-800 border-2 rounded-lg transition-all
            ${isFainted ? 'border-orange-600 shadow-[0_0_15px_rgba(234,88,12,0.3)]' : 'border-stone-700'}
            ${isDead ? 'opacity-60 grayscale' : 'hover:border-stone-500'}
        `}>
            {/* Header */}
            <div className="flex justify-between items-start mb-3">
                <div>
                    <h4 className="font-bold text-lg leading-tight">{ukko.name}</h4>
                    <p className={`text-[10px] uppercase tracking-tighter ${rarityColors[ukko.rarity]}`}>
                        {ukko.rarity}
                    </p>
                </div>
                <span className="text-2xl">
                    {isDead ? '💀' : isFainted ? '😵' : '🧖'}
                </span>
            </div>

            {/* Stats */}
            {!isDead && (
                <div className="space-y-2 mb-4">
                    {/* HP Bar */}
                    <div className="h-4 bg-stone-950 rounded overflow-hidden relative border border-stone-900">
                        <div 
                            className="h-full bg-red-700 transition-all duration-500"
                            style={{ width: `${Math.max(0, (ukko.currentHealth / ukko.maxHealth) * 100)}%` }}
                        />
                        <span className="absolute inset-0 flex items-center justify-center text-[9px] font-bold text-white uppercase tracking-widest drop-shadow-md">
                            HP: {Math.max(0, Math.floor(ukko.currentHealth))}
                        </span>
                    </div>

                    {/* Stamina Bar */}
                    <div className="h-4 bg-stone-950 rounded overflow-hidden relative border border-stone-900">
                        <div 
                            className="h-full bg-emerald-700 transition-all duration-500"
                            style={{ width: `${(ukko.currentStamina / ukko.maxStamina) * 100}%` }}
                        />
                        <span className="absolute inset-0 flex items-center justify-center text-[9px] font-bold text-white uppercase tracking-widest drop-shadow-md">
                            Stamina: {Math.floor(ukko.currentStamina)}
                        </span>
                    </div>
                </div>
            )}

            {/* Hover Overlay */}
            <div className="absolute inset-0 bg-stone-950/90 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-4 text-center z-10 pointer-events-none">
                <p className="text-xs uppercase text-stone-500 font-bold mb-1">Lifetime stats</p>
                <p className="text-sm font-bold mb-2 text-amber-50">Löyly: {Math.floor(ukko.totalLoylyGenerated)}</p>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[10px] text-stone-300">
                    <p>Age: {ukko.ageInTicks}s</p>
                    <p>Resist: {(ukko.heatResist * 100).toFixed(0)}%</p>
                    <p>Status: <span className="uppercase">{ukko.status}</span></p>
                </div>
            </div>

            {/* Actions */}
            <div className="relative z-20">
                {actions}
            </div>
        </div>
    );
}