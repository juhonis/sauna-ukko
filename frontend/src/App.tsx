import { useEffect } from 'react';
import { 
    DndContext, 
    type DragEndEvent, 
    useSensor, 
    useSensors, 
    PointerSensor, 
    DragOverlay,
    defaultDropAnimationSideEffects,
    type DropAnimation
} from '@dnd-kit/core';
import { useGameStore } from './store/useGameStore';
import { HUD } from './components/HUD';
import { SaunaCard } from './components/SaunaCard';
import { PublicSauna } from './components/PublicSauna';
import { VillageMap } from './components/VillageMap';
import { UkkoCard } from './components/UkkoCard';

const dropAnimation: DropAnimation = {
    sideEffects: defaultDropAnimationSideEffects({
        styles: {
            active: {
                opacity: '0.5',
            },
        },
    }),
};

function App() {
	const { tick, saunas, selectedSaunaId, ukkos, updateUkko, buriedUkkos, buildingBlueprint, setBuildingBlueprint } = useGameStore();

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8,
            },
        })
    );

	useEffect(() => {
		const interval = setInterval(() => tick(), 1000);
		return () => clearInterval(interval);
	}, [tick]);

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        
        if (!over) return;

        const ukkoId = active.id as string;
        const ukko = ukkos.find(u => u.id === ukkoId);
        if (!ukko || ukko.status === 'dead') return;

        const destination = over.id as string;

        // Destination format: "yard" OR "sauna:{id}:hot" OR "sauna:{id}:cool"
        if (destination === 'yard') {
            updateUkko(ukkoId, { status: 'idle', locationId: null });
        } else if (destination.startsWith('sauna:')) {
            const [, saunaId, type] = destination.split(':');
            const targetSauna = saunas.find(s => s.id === saunaId);
            if (!targetSauna) return;

            const isHot = type === 'hot';
            const currentOccupants = ukkos.filter(u => 
                u.locationId === saunaId && 
                (isHot 
                    ? (u.status === 'in_sauna' || u.status === 'fainted' || u.status === 'dead') 
                    : u.status === 'cooling_off')
            );

            const maxSlots = isHot ? targetSauna.slots : targetSauna.coolingSlots;

            // Prevent drop if slot is full (and ukko isn't already in this specific zone)
            const isAlreadyInZone = ukko.locationId === saunaId && (isHot ? (ukko.status === 'in_sauna' || ukko.status === 'fainted' || ukko.status === 'dead') : ukko.status === 'cooling_off');
            
            if (currentOccupants.length >= maxSlots && !isAlreadyInZone) {
                console.log(`[DND] Prevented drop: ${isHot ? 'Hot' : 'Cool'} area in ${targetSauna.name} is full.`);
                return;
            }

            const status = isHot ? 'in_sauna' : 'cooling_off';
            updateUkko(ukkoId, { status, locationId: saunaId });
        }
    };

    const selectedSauna = saunas.find(s => s.id === selectedSaunaId);
    const livingUkkos = ukkos.filter(u => u.status !== 'dead');
    const unclaimedDeadUkkos = ukkos.filter(u => u.status === 'dead');

	return (
		<div className="flex h-screen bg-stone-950 text-stone-100 font-mono overflow-hidden">
			{/* Sidebar: The Construction Zone */}
            <aside className="w-12 border-r border-stone-800 flex flex-col items-center py-4 space-y-6 bg-stone-900/30">
                <button 
                    onClick={() => setBuildingBlueprint(buildingBlueprint === 'STARTER_ELECTRIC' ? null : 'STARTER_ELECTRIC')}
                    className={`text-xl transition-all ${buildingBlueprint === 'STARTER_ELECTRIC' ? 'grayscale-0 opacity-100 scale-110 drop-shadow-[0_0_8px_rgba(245,158,11,0.5)]' : 'grayscale opacity-30 hover:opacity-100'}`} 
                    title="Old Rusty Electric (Starter)"
                >⚡</button>
                <button 
                    onClick={() => setBuildingBlueprint(buildingBlueprint === 'WOOD_BURNING' ? null : 'WOOD_BURNING')}
                    className={`text-xl transition-all ${buildingBlueprint === 'WOOD_BURNING' ? 'grayscale-0 opacity-100 scale-110 drop-shadow-[0_0_8px_rgba(239,68,68,0.5)]' : 'grayscale opacity-30 hover:opacity-100'}`} 
                    title="Classic Wood-Fired"
                >🔥</button>
                <button 
                    onClick={() => setBuildingBlueprint(buildingBlueprint === 'SMOKE_SAUNA' ? null : 'SMOKE_SAUNA')}
                    className={`text-xl transition-all ${buildingBlueprint === 'SMOKE_SAUNA' ? 'grayscale-0 opacity-100 scale-110 drop-shadow-[0_0_8px_rgba(168,162,158,0.5)]' : 'grayscale opacity-30 hover:opacity-100'}`} 
                    title="Traditional Savu Smoke"
                >💨</button>
                <div className="mt-auto text-[10px] opacity-20">v0.2</div>
            </aside>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                <HUD />
                
                <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
                    <main className="flex-1 grid grid-cols-2 grid-rows-2 gap-2 p-2 min-h-0">
                        {/* (Q1) SELECTED SAUNA */}
                        <section className="bg-stone-900/10 border border-stone-800/50 rounded-lg p-2 overflow-y-auto min-h-0 relative">
                            <div className="flex justify-between items-center mb-2 sticky top-0 bg-stone-950/90 backdrop-blur px-2 py-0.5 z-10 rounded border border-stone-800">
                                <h2 className="text-[10px] font-black text-amber-50 uppercase tracking-tighter">Focus View</h2>
                                {selectedSauna && <span className="text-[9px] text-stone-500 uppercase font-bold tracking-widest">{selectedSauna.type} • LVL {selectedSauna.level}</span>}
                            </div>
                            {selectedSauna ? (
                                <div className="scale-90 origin-top">
                                    <SaunaCard sauna={selectedSauna} />
                                </div>
                            ) : (
                                <div className="h-full flex flex-col items-center justify-center text-stone-700 text-center p-8">
                                    <span className="text-4xl mb-4 opacity-20">🧖‍♂️</span>
                                    <h3 className="font-black uppercase text-xs mb-1">No Sauna Selected</h3>
                                    <p className="text-[10px] uppercase font-bold opacity-50 max-w-[200px]">Select a sauna from the Village Map to manage its heat and Ukkos.</p>
                                </div>
                            )}
                        </section>

                        {/* (Q3) UKKO ROSTER */}
                        <section className="bg-stone-900/10 border border-stone-800/50 rounded-lg p-2 overflow-y-auto min-h-0 custom-scrollbar">
                            <div className="flex justify-between items-center mb-2 sticky top-0 bg-stone-950/90 backdrop-blur px-2 py-0.5 z-10 rounded border border-stone-800">
                                <h2 className="text-[10px] font-black text-amber-50 uppercase tracking-tighter">Ukko Roster</h2>
                                <span className="text-[9px] text-stone-500 uppercase font-bold tracking-widest">{livingUkkos.length} Living</span>
                            </div>
                            
                            <div className="space-y-4">
                                {/* Living Ukkos */}
                                <div className="grid grid-cols-2 gap-1 pr-1">
                                    {livingUkkos.map(ukko => (
                                        <div key={ukko.id} className="scale-75 origin-top-left -mb-16 -mr-8">
                                            <UkkoCard ukko={ukko} hideClaim={true} />
                                        </div>
                                    ))}
                                </div>

                                {/* Graveyard (Unclaimed) */}
                                {unclaimedDeadUkkos.length > 0 && (
                                    <div className="mt-8">
                                        <h3 className="text-[10px] font-black text-red-500/50 uppercase tracking-[0.2em] mb-2 px-2 border-l-2 border-red-900/50">Unclaimed Dead</h3>
                                        <div className="grid grid-cols-2 gap-1 pr-1">
                                            {unclaimedDeadUkkos.map(ukko => (
                                                <div key={ukko.id} className="scale-75 origin-top-left -mb-16 -mr-8 opacity-80">
                                                    <UkkoCard ukko={ukko} hideClaim={true} />
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Buried (History) */}
                                {buriedUkkos.length > 0 && (
                                    <div className="mt-8">
                                        <h3 className="text-[10px] font-black text-stone-500 uppercase tracking-[0.2em] mb-2 px-2 border-l-2 border-stone-800">Honored Dead (Bury)</h3>
                                        <div className="grid grid-cols-2 gap-1 pr-1">
                                            {buriedUkkos.map(ukko => (
                                                <div key={ukko.id} className="scale-75 origin-top-left -mb-16 -mr-8 grayscale opacity-50">
                                                    <UkkoCard ukko={ukko} isBuried={true} />
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </section>

                        {/* (Q2) THE VILLAGE MAP */}
                        <section className="bg-stone-900/10 border border-stone-800/50 rounded-lg p-2 overflow-hidden flex flex-col min-h-0">
                            <div className="flex justify-between items-center mb-2 px-2 py-0.5 bg-stone-950/90 backdrop-blur rounded border border-stone-800 flex-shrink-0">
                                <h2 className="text-[10px] font-black text-amber-50 uppercase tracking-tighter">Village Map</h2>
                                <span className="text-[9px] text-stone-500 uppercase font-bold">15x15 GRID</span>
                            </div>
                            <div className="flex-1 min-h-0">
                                <VillageMap />
                            </div>
                        </section>

                        {/* (Q4) COMMERCE HUB */}
                        <section className="bg-stone-900/10 border border-stone-800/50 rounded-lg p-2 overflow-y-auto min-h-0">
                            <div className="flex justify-between items-center mb-2 sticky top-0 bg-stone-950/90 backdrop-blur px-2 py-0.5 z-10 rounded border border-stone-800">
                                <h2 className="text-[10px] font-black text-amber-50 uppercase tracking-tighter">Commerce Hub</h2>
                            </div>
                            <div className="space-y-2">
                                <div className="flex border-b border-stone-800 gap-3 mb-2 px-1">
                                    <button className="pb-1 border-b-2 border-amber-500 text-[9px] font-black uppercase tracking-widest">Draft Board</button>
                                    <button className="pb-1 text-stone-600 text-[9px] font-black uppercase tracking-widest hover:text-stone-400">Item Shop</button>
                                    <button className="pb-1 text-stone-600 text-[9px] font-black uppercase tracking-widest hover:text-stone-400">Sisu Tree</button>
                                </div>
                                <div className="scale-90 origin-top">
                                    <PublicSauna />
                                </div>
                            </div>
                        </section>
                    </main>
                    <DragOverlay dropAnimation={dropAnimation}>
                        {/* We'll handle the overlay later if needed, for now just a placeholder */}
                    </DragOverlay>
                </DndContext>
            </div>

			{/* Background Decor */}
			<div className="fixed inset-0 pointer-events-none opacity-[0.02] overflow-hidden z-[-1]">
				<div className="absolute top-1/4 -left-20 text-[20rem] rotate-12 text-stone-100">🧖</div>
				<div className="absolute bottom-1/4 -right-20 text-[20rem] -rotate-12 text-stone-100">🔥</div>
			</div>
		</div>
	);
}

export default App;
