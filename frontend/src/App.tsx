import { useState, useEffect } from 'react';
import { 
    DndContext, 
    type DragEndEvent, 
    type DragStartEvent,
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
import { UkkoRoster } from './components/UkkoRoster';
import { Sidebar } from './components/Sidebar';
import { DraggableUkko } from './components/DraggableUkko';
import { YARD_CONFIG, VILLAGE_MAP_CONFIG } from './constants/game';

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
    // Hook to check if the storage has finished loading
    const hasHydrated = useGameStore(state => state.hasHydrated);
	const { tick, isPaused, setPaused, saunas, selectedSaunaId, ukkos, updateUkko } = useGameStore();
    const [activeId, setActiveId] = useState<string | null>(null);

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8,
            },
        })
    );

	useEffect(() => {
        if (isPaused) return;
		const interval = setInterval(() => {
            tick();
        }, 1000);

		return () => clearInterval(interval);
	}, [tick, isPaused]);

    // Pause with 'space'
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.code === 'Space') {
                // Prevent scrolling when pressing space
                e.preventDefault();
                setPaused(!isPaused);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isPaused, setPaused]);

    const handleDragStart = (event: DragStartEvent) => {
        setActiveId(event.active.id as string);
    };

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        setActiveId(null);
        
        if (!over) return;

        const ukkoId = active.id as string;
        const ukko = ukkos.find(u => u.id === ukkoId);
        if (!ukko || ukko.status === 'dead') return;

        const destination = over.id as string;

        // Destination format: "yard" OR "yard-cell:{index}" OR "sauna:{id}:hot" OR "sauna:{id}:cool"
        if (destination.startsWith('yard-cell:')) {
            const cellIndex = parseInt(destination.split(':')[1], 10);
            const isValidCell = cellIndex >= 0 && cellIndex < 20;
            
            if (!isValidCell) return;
            
            const isOccupied = ukkos.some(u => u.yardPosition === cellIndex && u.id !== ukkoId);
            if (isOccupied) {
                console.log(`[DND] Prevented drop: Yard cell ${cellIndex} is occupied.`);
                return;
            }
            const newStatus = ukko.currentStamina <= 0 ? 'fainted' : 'idle';
            console.log(`Ukko status updated ${newStatus}`)
            updateUkko(ukkoId, { status: newStatus, locationId: null, yardPosition: cellIndex, hotSlotIndex: null, coolSlotIndex: null });
        } else if (destination === 'yard') {
            // Stubborn trait: cannot be moved from hot seat unless fainted
            const isCurrentlyInHotSeat = ukko.hotSlotIndex !== null && ukko.status === 'in_sauna';
            if (ukko.traits.includes('Stubborn') && isCurrentlyInHotSeat) {
                console.log(`[DND] Prevented drop: ${ukko.name} is Stubborn in hot seat.`);
                return;
            }
            
            const totalCells = YARD_CONFIG.COLS * YARD_CONFIG.ROWS;
            
            const occupiedPositions = new Set(
                ukkos.filter(u => u.yardPosition !== null).map(u => u.yardPosition!)
            );
            
            let yardPosition: number | null = null;
            for (let i = 0; i < totalCells; i++) {
                if (!occupiedPositions.has(i)) {
                    yardPosition = i;
                    break;
                }
            }
            
            if (yardPosition === null) {
                console.log(`[DND] Prevented drop: Yard is full.`);
                return;
            }
            
            const newStatus = ukko.currentStamina <= 0 ? 'fainted' : 'idle';
            console.log(`Ukko status updated ${newStatus}`)
            updateUkko(ukkoId, { status: newStatus, locationId: null, yardPosition, hotSlotIndex: null, coolSlotIndex: null });
        } else if (destination.startsWith('sauna:')) {
            const parts = destination.split(':');
            const saunaId = parts[1];
            const type = parts[2];
            const slotIndex = parts[3] ? parseInt(parts[3], 10) : null;
            
            const targetSauna = saunas.find(s => s.id === saunaId);
            if (!targetSauna || slotIndex === null) return;

            const isHot = type === 'hot';
            const maxSlots = isHot ? targetSauna.slots : targetSauna.coolingSlots;

            // Validate slot index is within bounds
            if (slotIndex < 0 || slotIndex >= maxSlots) {
                console.log(`[DND] Prevented drop: Invalid slot index ${slotIndex}.`);
                return;
            }

            // Check if the specific slot is occupied
            const isSlotOccupied = ukkos.some(u => 
                u.locationId === saunaId && 
                (isHot ? u.hotSlotIndex === slotIndex : u.coolSlotIndex === slotIndex)
            );

            // Prevent drop if slot is occupied (and ukko isn't already in this specific slot)
            const isAlreadyInSlot = ukko.locationId === saunaId && 
                (isHot ? ukko.hotSlotIndex === slotIndex : ukko.coolSlotIndex === slotIndex);
            
            if (isSlotOccupied && !isAlreadyInSlot) {
                console.log(`[DND] Prevented drop: Slot ${slotIndex} in ${targetSauna.name} is occupied.`);
                return;
            }

            // Stubborn trait: cannot be moved from hot seat unless fainted
            const isCurrentlyInHotSeat = ukko.hotSlotIndex !== null && ukko.status === 'in_sauna';
            if (ukko.traits.includes('Stubborn') && isCurrentlyInHotSeat && !isAlreadyInSlot) {
                console.log(`[DND] Prevented drop: ${ukko.name} is Stubborn and in hot seat.`);
                return;
            }

            const status = isHot ? 'in_sauna' : 'cooling_off';
            const slotUpdate = isHot 
                ? { hotSlotIndex: slotIndex, coolSlotIndex: null }
                : { coolSlotIndex: slotIndex, hotSlotIndex: null };
            updateUkko(ukkoId, { status, locationId: saunaId, yardPosition: null, ...slotUpdate });
        }
    };

    const handleDragCancel = () => setActiveId(null);

    const selectedSauna = saunas.find(s => s.id === selectedSaunaId);
    const activeUkko = activeId ? ukkos.find(u => u.id === activeId) : null;

    if (!hasHydrated) {
        return <div className="h-screen bg-stone-950 flex items-center justify-center text-amber-500">LOADING VILLAGE...</div>;
    }

	return (
		<div className="flex h-screen bg-stone-950 text-stone-100 font-mono overflow-hidden">
			{/* Sidebar: The Construction Zone */}
            <Sidebar />

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                <HUD />
                
                <DndContext 
                    sensors={sensors} 
                    onDragStart={handleDragStart}
                    onDragEnd={handleDragEnd}
                    onDragCancel={handleDragCancel}
                >
                    <main className="flex-1 grid grid-cols-2 gap-2 p-2 min-h-0" style={{ gridTemplateRows: '55% auto' }}>
                        {/* (Q1) SELECTED SAUNA */}
                        <section className="bg-stone-900/10 border border-stone-800/50 rounded-lg p-2 overflow-y-auto min-h-0 relative">
                            {selectedSauna ? (
                                <div className="origin-top">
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
                        <section className="bg-stone-900/10 border border-stone-800/50 rounded-lg p-2 overflow-hidden min-h-0 flex flex-col">
                            <div className="flex justify-between items-center mb-2 px-2 py-0.5 bg-stone-950/90 backdrop-blur rounded border border-stone-800 flex-shrink-0">
                                <h2 className="text-[10px] font-black text-amber-50 uppercase tracking-tighter">Ukko Roster</h2>
                            </div>
                            <div className="flex-1 min-h-0">
                                <UkkoRoster />
                            </div>
                        </section>

                        {/* (Q2) THE VILLAGE MAP */}
                        <section className="bg-stone-900/10 border border-stone-800/50 rounded-lg p-2 overflow-hidden flex flex-col min-h-0">
                            <div className="flex justify-between items-center mb-2 px-2 py-0.5 bg-stone-950/90 backdrop-blur rounded border border-stone-800 flex-shrink-0">
                                <h2 className="text-[10px] font-black text-amber-50 uppercase tracking-tighter">Village Map</h2>
                                <span className="text-[9px] text-stone-500 uppercase font-bold">{VILLAGE_MAP_CONFIG.COLS}x{VILLAGE_MAP_CONFIG.ROWS} GRID</span>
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
                        {activeUkko ? (
                            <DraggableUkko ukko={activeUkko} isOverlay />
                        ) : null}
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
