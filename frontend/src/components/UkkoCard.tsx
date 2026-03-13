import { type Ukko } from '../types/game';
import { useGameStore } from '../store/useGameStore';
import { calculateSisuReward } from '../engine/calculations';
import { UkkoAvatar } from './UkkoAvatar';

interface UkkoCardProps {
    ukko: Ukko;
    actions?: React.ReactNode;
    hideClaim?: boolean;
    isBuried?: boolean;
}

export function UkkoCard({ ukko, actions, hideClaim = false, isBuried = false }: UkkoCardProps) {
    const { removeUkko } = useGameStore();
    const isFainted = ukko.status === 'fainted';
    const isDead = ukko.status === 'dead' || isBuried;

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
            ${isBuried ? 'border-stone-900 bg-stone-950/50' : ''}
        `}>
            {/* Header */}
            <div className="flex justify-between items-start mb-3">
                <div>
                    <h4 className="font-bold text-lg leading-tight">{ukko.name}</h4>
                    <p className={`text-[10px] uppercase tracking-tighter ${rarityColors[ukko.rarity]}`}>
                        {ukko.rarity}
                    </p>
                </div>
                <div className="bg-transparent">
                    <UkkoAvatar
                        appearance={ukko.appearance}
                        status={ukko.status}
                        size={5}
                    />
                </div>
            </div>

            {/* Stats */}
            {!isDead && (
                <div className="space-y-1.5 mb-4">
                    {/* HP Bar */}
                    <div className="h-3 bg-stone-950/40 rounded-sm overflow-hidden relative border border-stone-900/50">
                        <div 
                            className="h-full bg-red-600 transition-all duration-500"
                            style={{ width: `${Math.max(0, (ukko.currentHealth / ukko.maxHealth) * 100)}%` }}
                        />
                        <span className="absolute inset-0 flex items-center justify-center text-[8px] font-black text-white uppercase tracking-tighter drop-shadow-sm">
                            {Math.max(0, Math.floor(ukko.currentHealth))} / {ukko.maxHealth} HP
                        </span>
                    </div>

                    {/* Stamina Bar */}
                    <div className="h-3 bg-stone-950/40 rounded-sm overflow-hidden relative border border-stone-900/50">
                        <div 
                            className="h-full bg-amber-400 transition-all duration-500"
                            style={{ width: `${(ukko.currentStamina / ukko.maxStamina) * 100}%` }}
                        />
                        <span className="absolute inset-0 flex items-center justify-center text-[8px] font-black text-amber-950 uppercase tracking-tighter drop-shadow-sm">
                            {Math.floor(ukko.currentStamina)} / {ukko.maxStamina} STA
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
                    <p>Status: <span className="uppercase">{isBuried ? 'buried' : ukko.status}</span></p>
                </div>
            </div>

            {/* Actions */}
            <div className="relative z-20">
                {isDead && !isBuried && !hideClaim ? (
                    <button 
                        onClick={(e) => {
                            e.stopPropagation();
                            removeUkko(ukko.id);
                        }}
                        className="w-full mt-2 py-2 bg-red-900 hover:bg-red-700 text-white text-[10px] font-black uppercase rounded transition-all border border-red-800 shadow-[0_2px_0_rgb(127,29,29)] active:translate-y-[2px] active:shadow-none pointer-events-auto flex flex-col items-center gap-1"
                    >
                        <span>Claim & Bury ⚰️</span>
                        {ukko.causeOfDeath && (
                            <span className="text-amber-400 text-[8px] animate-pulse">
                                +{calculateSisuReward(ukko, ukko.causeOfDeath)} Sisu Gained
                            </span>
                        )}
                    </button>
                ) : (
                    !isDead && actions
                )}
                {isBuried && (
                    <div className="mt-2 text-[10px] font-black uppercase text-stone-600 text-center border border-stone-800 rounded p-1">
                        Resting in Peace
                    </div>
                )}
            </div>
        </div>
    );
}
