import { useState } from 'react';
import { useGameStore } from '../store/useGameStore';
import { calculateSisuReward } from '../engine/calculations';
import { UkkoAvatar } from './UkkoAvatar';
import { TRAIT_DESCRIPTIONS } from '../types/game';

export function UkkoRoster() {
	const { ukkos, buriedUkkos, selectedUkkoId, selectUkko, removeUkko, selectSauna } = useGameStore();
	const [activeTab, setActiveTab] = useState<'living' | 'dead' | 'buried'>('living');
	const [sortBy, setSortBy] = useState<'age' | 'heatResist'>('age');

	const livingUkkos = ukkos.filter(u => u.status !== 'dead');
    const unclaimedDeadUkkos = ukkos.filter(u => u.status === 'dead');

    const selectedUkko = [...ukkos, ...buriedUkkos].find(u => u.id === selectedUkkoId) || null;

    const tabs = [
        { id: 'living', label: 'Living', count: livingUkkos.length, color: 'text-emerald-500' },
        { id: 'dead', label: 'Graveyard', count: unclaimedDeadUkkos.length, color: 'text-red-500' },
        { id: 'buried', label: 'History', count: buriedUkkos.length, color: 'text-stone-500' },
	] as const;

	const currentList = (() => {
		const list = activeTab === 'living' ? livingUkkos : activeTab === 'dead' ? unclaimedDeadUkkos : buriedUkkos;
		
		if (sortBy === 'age') {
			// Sort by age (oldest first)
			return [...list].sort((a, b) => b.ageInTicks - a.ageInTicks);
		} else {
			// Sort by heat resistance threshold (highest first)
			const getThreshold = (u: typeof list[0]) => 
				70 + (u.heatResist * 100) + (u.traits.includes('HeatLover') ? 20 : 0);
			return [...list].sort((a, b) => getThreshold(b) - getThreshold(a));
		}
	})();

    return (
        <div className="flex h-full gap-2 overflow-hidden">
            {/* Left Panel: Selected Ukko Details */}
            <div className="flex-1 bg-stone-950/40 rounded border border-stone-800/50 flex flex-col min-w-0 overflow-y-auto custom-scrollbar p-3">
                {selectedUkko ? (
                    <div className="space-y-4">
                        {/* Avatar & Side Attributes Layout */}
                        <div className="flex items-center gap-3 p-3 bg-stone-900/30 rounded-lg border border-stone-800">
                            {/* Left Side: Attributes 1 & 2 */}
                            <div className="flex-1 space-y-2">
                                <div className="flex flex-col">
                                    <span className="text-[10px] font-black text-stone-600 uppercase leading-tight">Heat Res</span>
                                    <span className="text-[10px] font-bold text-amber-200">
                                        {(selectedUkko.heatResist * 100).toFixed(0)}% 
                                        ({selectedUkko.traits.includes('HeatLover') && '+20%'})
                                    </span>
                        <span className="text-[10px] font-bold text-amber-200">
                            ~{70 + (selectedUkko.heatResist * 100) + (selectedUkko.traits.includes('HeatLover') ? 20 : 0)}°C
                        </span>
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-[10px] font-black text-stone-600 uppercase leading-tight">Alcohol</span>
                                    <span className="text-[10px] font-bold text-blue-200">{selectedUkko.alcoholTolerance}</span>
                                </div>
                            </div>

                            {/* Center: Avatar */}
                            <div className="flex flex-col items-center">
                                <div className="w-16 h-16 bg-stone-800 rounded-full flex items-center justify-center text-3xl border-2 border-stone-700 shadow-inner mb-1">
                                    <UkkoAvatar 
                                        appearance={selectedUkko.appearance} 
                                        status={selectedUkko.status} 
                                        size={4} 
                                    />
                                </div>
                            </div>

                            {/* Right Side: Attributes 3 & 4 */}
                            <div className="flex-1 space-y-2 text-right">
                                <div className="flex flex-col">
                                    <span className="text-[10px] font-black text-stone-600 uppercase leading-tight">Social</span>
                                    <span className="text-[10px] font-bold text-purple-200">{selectedUkko.social}/10</span>
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-[10px] font-black text-stone-600 uppercase leading-tight">Wisdom</span>
                                    <span className="text-[10px] font-bold text-indigo-200">{selectedUkko.wisdom}</span>
                                </div>
                            </div>
                        </div>

                        {/* Name & Archetype (Centered) */}
                        <div className="text-center -mt-2">
                            <h3 className="text-lg font-black text-amber-50 uppercase tracking-tighter leading-none">
                                {selectedUkko.name}
                                <span className="text-stone-500 text-sm">(Age: {Math.floor(selectedUkko.ageInTicks / 12)})</span>
                            </h3>
                            <p className="text-[10px] text-stone-500 font-bold uppercase tracking-widest mt-1">{selectedUkko.rarity} {selectedUkko.archetype}</p>
                        </div>

                        {/* Status Bar */}
                        <div className="flex justify-between items-center px-2 py-1 bg-stone-900 rounded border border-stone-800">
                            <span className="text-[10px] font-black uppercase text-stone-500">Status</span>
                            <span className={`text-[10px] font-black uppercase ${selectedUkko.status === 'dead' ? 'text-red-500' : 'text-emerald-500'}`}>
                                {selectedUkko.status.replace('_', ' ')}
                            </span>
                        </div>

                        {/* Vitals Section */}
                        <div className="grid grid-cols-2 gap-3 px-1">
                            {/* HP */}
                            <div className="space-y-1">
                                <div className="flex justify-between text-[8px] font-black uppercase text-red-500/70">
                                    <span>Health</span>
                                    <span>{Math.floor(selectedUkko.currentHealth)}</span>
                                </div>
                                <div className="h-1.5 bg-stone-950 rounded-full overflow-hidden border border-stone-800/50">
                                    <div 
                                        className="h-full bg-gradient-to-r from-red-900 to-red-600 transition-all duration-500"
                                        style={{ width: `${(selectedUkko.currentHealth / selectedUkko.maxHealth) * 100}%` }}
                                    />
                                </div>
                            </div>
                            {/* Stamina */}
                            <div className="space-y-1">
                                <div className="flex justify-between text-[8px] font-black uppercase text-emerald-500/70">
                                    <span>Stamina</span>
                                    <span>{Math.floor(selectedUkko.currentStamina)}</span>
                                </div>
                                <div className="h-1.5 bg-stone-950 rounded-full overflow-hidden border border-stone-800/50">
                                    <div 
                                        className="h-full bg-gradient-to-r from-yellow-900 to-yellow-600 transition-all duration-500"
                                        style={{ width: `${(selectedUkko.currentStamina / selectedUkko.maxStamina) * 100}%` }}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Traits */}
                        <div className="space-y-2">
                            <h4 className="text-[10px] font-black text-stone-500 uppercase tracking-[0.2em] mb-1 px-1 border-l-2 border-stone-700">Traits</h4>
                            <div className="flex flex-col gap-1">
                                {selectedUkko.traits.length > 0 ? selectedUkko.traits.map(trait => (
                                    <div key={trait} className="flex flex-col">
                                        <span className="px-1.5 py-0.5 bg-amber-900/20 border border-amber-900/50 rounded text-[10px] font-bold text-amber-500 uppercase">
                                            {trait}
                                        </span>
                                        <span className="text-[10px] text-stone-400 pl-1.5 mt-0.5">
                                            {TRAIT_DESCRIPTIONS[trait]}
                                        </span>
                                    </div>
                                )) : (
                                    <span className="text-[10px] text-stone-600 italic">No special traits</span>
                                )}
                            </div>
                        </div>

                        {/* Life Info */}
                        <div className="p-2 bg-stone-950 rounded border border-stone-800/50 space-y-1">
                            <div className="flex justify-between text-[10px] font-bold uppercase text-stone-500">
                                <span>Lifetime Löyly</span>
                                <span className="text-amber-500">{Math.floor(selectedUkko.totalLoylyGenerated)}</span>
                            </div>
                            <div className="flex justify-between text-[10px] font-bold uppercase text-stone-500">
                                <span>Age</span>
                                <span>{Math.floor(selectedUkko.ageInTicks / 12)}y {selectedUkko.ageInTicks % 12}m</span>
                            </div>
                            <div className="flex justify-between text-[10px] font-bold uppercase text-stone-500">
                                <span>Expectancy</span>
                                <span>~{selectedUkko.lifeExpectancy}y</span>
                            </div>
                        </div>

                        {/* Action for Dead Ukko */}
                        {selectedUkko.status === 'dead' && activeTab === 'dead' && (
                             <button 
                                onClick={(e) => {
                                    e.stopPropagation();
                                    removeUkko(selectedUkko.id);
                                    selectUkko(null);
                                }}
                                className="w-full py-2 bg-red-900 hover:bg-red-700 text-white text-[10px] font-black uppercase rounded transition-all border border-red-800 flex flex-col items-center gap-1"
                            >
                                <span>Claim & Bury ⚰️</span>
                                {selectedUkko.causeOfDeath && (
                                    <span className="text-amber-400 text-[8px]">
                                        +{calculateSisuReward(selectedUkko, selectedUkko.causeOfDeath)} Sisu
                                    </span>
                                )}
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-stone-800 text-center p-4">
                        <span className="text-4xl mb-2 opacity-20">👤</span>
                        <h3 className="font-black uppercase text-[10px] mb-1">No Ukko Selected</h3>
                        <p className="text-[8px] uppercase font-bold opacity-50">Select an Ukko from the roster to see their details.</p>
                    </div>
                )}
            </div>

            {/* Right Panel: List & Tabs */}
            <div className="flex-1 flex flex-col min-w-0 bg-stone-900/30 rounded border border-stone-800/50">
                {/* Tabs */}
                <div className="grid grid-cols-3 border-b border-stone-800">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex flex-col items-center py-2 transition-all border-b-2 
                                ${activeTab === tab.id 
                                    ? 'bg-stone-800 border-amber-500' 
                                    : 'hover:bg-stone-800/50 border-transparent'
                                }
                            `}
                        >
                            <span className={`text-[10px] font-black uppercase ${activeTab === tab.id ? tab.color : 'text-stone-600'}`}>
                                {tab.label}
                            </span>
                            <span className="text-[8px] font-bold text-stone-500">{tab.count}</span>
                        </button>
                    ))}
                </div>

                {/* Sort Controls */}
                <div className="flex border-b border-stone-800 bg-stone-950/30">
                    <button
                    onClick={() => setSortBy('age')}
                    className={`flex-1 py-1.5 text-[9px] font-black uppercase transition-all
                        ${sortBy === 'age' 
                        ? 'bg-stone-800 text-amber-500' 
                        : 'text-stone-600 hover:text-stone-400 hover:bg-stone-900'
                        }
                    `}
                    >
                    Sort: Age
                    </button>
                    <button
                    onClick={() => setSortBy('heatResist')}
                    className={`flex-1 py-1.5 text-[9px] font-black uppercase transition-all
                        ${sortBy === 'heatResist' 
                        ? 'bg-stone-800 text-amber-500' 
                        : 'text-stone-600 hover:text-stone-400 hover:bg-stone-900'
                        }
                    `}
                    >
                    Sort: Heat Resist
                    </button>
                </div>

                {/* List */}
                <div className="flex-1 overflow-y-auto custom-scrollbar p-1 space-y-1">
                    {currentList.map(ukko => (
                        <div 
                            key={ukko.id}
                            onClick={() => {
                                selectUkko(ukko.id);
                                if (ukko.locationId) {
                                    selectSauna(ukko.locationId);
                                }
                            }}
                            className={`p-2 rounded border cursor-pointer transition-all flex items-center gap-2 group
                                ${selectedUkkoId === ukko.id 
                                    ? 'bg-amber-500/10 border-amber-500/50' 
                                    : 'bg-stone-900 border-stone-800 hover:border-stone-600'
                                }
                            `}
                        >
                            <span className="text-lg flex-shrink-0">
                                <UkkoAvatar 
                                    appearance={ukko.appearance}
                                    status={ukko.status}
                                    size={2}
                                />
                            </span>
                            <div className="min-w-0 flex-1">
                                <h5 className={`text-[10px] font-bold truncate leading-tight ${selectedUkkoId === ukko.id ? 'text-amber-200' : 'text-stone-300'}`}>
                                    {ukko.name} 
                                    <span className="text-[10px] text-stone-500 font-normal">
                                        ({Math.floor(ukko.ageInTicks / 12)})
                                    </span>
                                    <div className="flex justify-start gap-1">
                                        <span className="text-[10px] text-stone-500 font-normal">
                                            Max temperature before dmg:
                                        </span>
                                        <span className="text-[10px] text-amber-500 font-normal">
                                             ~{70 + (ukko.heatResist * 100) + (ukko.traits.includes('HeatLover') ? 20 : 0)}°C 
                                        </span>
                                    </div>
                                </h5>
                                {/* HP Bar - Red */}
                                <div className="flex justify-between items-center gap-1">
                                    <div className="h-1 flex-1 bg-stone-950 rounded-full overflow-hidden">
                                        <div 
                                            className="h-full transition-all bg-red-600"
                                            style={{ width: `${(ukko.currentHealth / ukko.maxHealth) * 100}%` }}
                                        />
                                    </div>
                                    <span className="text-[10px] font-bold text-red-500 uppercase">{Math.floor(ukko.currentHealth)}</span>
                                </div>
                                {/* Stamina Bar - Yellow */}
                                <div className="flex justify-between items-center gap-1 mt-0.5">
                                    <div className="h-1 flex-1 bg-stone-950 rounded-full overflow-hidden">
                                        <div 
                                            className="h-full transition-all bg-yellow-500"
                                            style={{ width: `${(ukko.currentStamina / ukko.maxStamina) * 100}%` }}
                                        />
                                    </div>
                                    <span className="text-[10px] font-bold text-yellow-500 uppercase">{Math.floor(ukko.currentStamina)}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                    {currentList.length === 0 && (
                        <div className="py-8 text-center text-stone-700">
                            <p className="text-[10px] font-black uppercase tracking-widest opacity-30">Empty</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
