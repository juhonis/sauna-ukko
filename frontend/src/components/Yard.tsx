import { useDroppable } from '@dnd-kit/core';
import { useGameStore } from '../store/useGameStore';
import { DraggableUkko } from './DraggableUkko';

const YARD_COLS = 4;
const YARD_ROWS = 6;
const CELL_SIZE = 44;

export function Yard() {
    const { ukkos, selectUkko, selectedUkkoId } = useGameStore();
    const yardUkkos = ukkos.filter(u => u.locationId === null && u.status !== 'dead');

    const { setNodeRef, isOver } = useDroppable({
        id: 'yard',
    });

    // Create 4x6 grid of cells
    const cells = Array.from({ length: YARD_COLS * YARD_ROWS }, (_, i) => i);
    const ukkoIndex = yardUkkos.map(u => u.id);

    return (
        <section 
            ref={setNodeRef}
            className={`flex flex-col h-full transition-colors duration-200 rounded-sm p-2 bg-stone-950/60 border-2 border-stone-700`}
        >
            <h2 className="text-[10px] font-black text-amber-50/50 uppercase tracking-tighter mb-2">The Yard</h2>
            
            <div 
                className="grid gap-3"
                style={{ 
                    gridTemplateColumns: `repeat(${YARD_COLS}, ${CELL_SIZE}px)`,
                    gridTemplateRows: `repeat(${YARD_ROWS}, ${CELL_SIZE}px)`,
                }}
            >
                {cells.map((cellIndex) => {
                    const ukko = yardUkkos[cellIndex];
                    const isSelected = ukko?.id === selectedUkkoId;
                    
                    return (
                        <div 
                            key={cellIndex}
                            className={`
                                w-11 h-11 rounded flex items-center justify-center
                                bg-stone-900/30 border transition-all cursor-pointer
                                ${isOver ? 'border-amber-500/30' : 'border-stone-700/20'}
                                ${ukko ? 'hover:border-amber-400/50' : ''}
                            `}
                        >
                            {ukko && (
                                <div className={`transition-all rounded p-0.5 ${isSelected ? 'border border-amber-500 bg-amber-500/10' : ''}`}>
                                    <DraggableUkko 
                                        ukko={ukko}
                                        size="mini"
                                        onClick={() => selectUkko(isSelected ? null : ukko.id)}
                                    />
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            <div className="mt-2 text-[8px] text-stone-500">
                {yardUkkos.length} / {YARD_COLS * YARD_ROWS} Ukkos
            </div>
        </section>
    );
}
