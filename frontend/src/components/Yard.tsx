import { useDroppable } from '@dnd-kit/core';
import { useGameStore } from '../store/useGameStore';
import { DraggableUkko } from './DraggableUkko';
import { YARD_CONFIG } from '../constants/game';

const { COLS: YARD_COLS, ROWS: YARD_ROWS } = YARD_CONFIG;
const CELL_SIZE = 44;

interface YardCellProps {
    cellIndex: number;
    ukkoId: string | null;
    isSelected: boolean;
    onSelect: () => void;
}

function YardCell({ cellIndex, ukkoId, isSelected, onSelect }: YardCellProps) {
    const { setNodeRef, isOver } = useDroppable({
        id: `yard-cell:${cellIndex}`,
    });

    const ukko = ukkoId ? useGameStore.getState().ukkos.find(u => u.id === ukkoId) : null;

    return (
        <div 
            ref={setNodeRef}
            className={`
                w-11 h-11 rounded flex items-center justify-center
                bg-stone-900/30 border transition-all cursor-pointer
                ${isOver ? 'border-amber-500/50 bg-amber-500/10' : 'border-stone-700/20'}
                ${ukkoId ? 'hover:border-amber-400/50' : ''}
            `}
        >
            {ukko && (
                <div className={`transition-all rounded p-0.5 ${isSelected ? 'border border-amber-500 bg-amber-500/10' : ''}`}>
                    <DraggableUkko 
                        ukko={ukko}
                        size="mini"
                        onClick={onSelect}
                    />
                </div>
            )}
        </div>
    );
}

export function Yard() {
    const { ukkos, selectUkko, selectedUkkoId } = useGameStore();
    const yardUkkos = ukkos.filter(u => u.locationId === null && u.status !== 'dead');

    const { setNodeRef, isOver } = useDroppable({
        id: 'yard',
    });

    // Create 4x5 grid of cells
    const cells = Array.from({ length: YARD_COLS * YARD_ROWS }, (_, i) => i);

    // Build a map of cell index to ukko id based on yardPosition
    const cellToUkkoMap = new Map<number, string>();
    yardUkkos.forEach(u => {
        if (u.yardPosition !== null && u.yardPosition >= 0 && u.yardPosition < YARD_COLS * YARD_ROWS) {
            cellToUkkoMap.set(u.yardPosition, u.id);
        }
    });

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
                    const ukkoId = cellToUkkoMap.get(cellIndex) || null;
                    const isSelected = ukkoId === selectedUkkoId;
                    
                    return (
                        <YardCell
                            key={cellIndex}
                            cellIndex={cellIndex}
                            ukkoId={ukkoId}
                            isSelected={isSelected}
                            onSelect={() => selectUkko(isSelected ? null : ukkoId)}
                        />
                    );
                })}
            </div>

            <div className="mt-2 text-[8px] text-stone-500">
                {yardUkkos.length} / {YARD_COLS * YARD_ROWS} Ukkos
            </div>
        </section>
    );
}
