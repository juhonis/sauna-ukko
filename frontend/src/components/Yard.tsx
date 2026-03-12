import { useDroppable } from '@dnd-kit/core';
import { useGameStore } from '../store/useGameStore';
import { DraggableUkko } from './DraggableUkko';

export function Yard() {
    const { ukkos, selectUkko, selectedUkkoId } = useGameStore();
    const yardUkkos = ukkos.filter(u => u.status === 'idle' || u.status === 'cooling_off');

    const { setNodeRef, isOver } = useDroppable({
        id: 'yard',
    });

    return (
        <section 
            ref={setNodeRef}
            className={`flex flex-col h-full transition-colors duration-200 rounded-sm
                ${isOver ? 'bg-amber-500/10' : ''}
            `}
        >
            <h2 className="text-[10px] font-black text-amber-50/50 uppercase tracking-tighter mb-2 vertical-text">The Yard</h2>
            
            <div className="flex-1 grid grid-cols-4 gap-1 auto-rows-min overflow-y-auto min-h-0 custom-scrollbar p-1">
                {yardUkkos.map(ukko => {
                    const isSelected = ukko.id === selectedUkkoId;
                    return (
                        <div key={ukko.id} className={`transition-all rounded p-0.5 border ${isSelected ? 'border-amber-500 bg-amber-500/10 shadow-[0_0_8px_rgba(245,158,11,0.2)]' : 'border-transparent'}`}>
                            <DraggableUkko 
                                ukko={ukko}
                                size="mini"
                                onClick={() => selectUkko(isSelected ? null : ukko.id)}
                            />
                        </div>
                    );
                })}
            </div>
        </section>
    );
}
