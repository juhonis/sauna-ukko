import { useDroppable } from '@dnd-kit/core';
import { useGameStore } from '../store/useGameStore';
import { UkkoCard } from './UkkoCard';
import { DraggableUkko } from './DraggableUkko';

export function Yard() {
    const { ukkos, selectUkko, selectedUkkoId } = useGameStore();
    const yardUkkos = ukkos.filter(u => u.status === 'idle' || u.status === 'cooling_off');
    const selectedUkko = ukkos.find(u => u.id === selectedUkkoId);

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
            
            <div className="flex-1 flex flex-col gap-1 overflow-y-auto min-h-0 custom-scrollbar">
                {yardUkkos.map(ukko => (
                    <DraggableUkko 
                        key={ukko.id}
                        ukko={ukko}
                        size="mini"
                        onClick={() => selectUkko(ukko.id === selectedUkkoId ? null : ukko.id)}
                    />
                ))}
            </div>

            {/* Floating Profile (if selected) */}
            {selectedUkko && (
                <div className="fixed left-20 bottom-20 z-50 w-64 shadow-2xl animate-in slide-in-from-left-4 duration-200">
                    <div className="relative">
                        <button 
                            onClick={() => selectUkko(null)}
                            className="absolute -top-2 -right-2 w-6 h-6 bg-stone-900 border border-stone-700 rounded-full flex items-center justify-center text-[10px] hover:bg-red-900 z-10"
                        >
                            ✕
                        </button>
                        <UkkoCard ukko={selectedUkko} />
                    </div>
                </div>
            )}
        </section>
    );
}
