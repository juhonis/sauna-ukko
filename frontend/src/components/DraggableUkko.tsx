import { useDraggable } from '@dnd-kit/core';
import { type Ukko } from '../types/game';
import { UkkoAvatar } from './UkkoAvatar';

interface DraggableUkkoProps {
  ukko: Ukko;
  actions?: React.ReactNode;
  size?: 'mini' | 'full';
  onClick?: () => void;
  isOverlay?: boolean;
  scale?: number;
}

export function DraggableUkko({ ukko, actions, size = 'full', onClick, isOverlay, scale = 1 }: DraggableUkkoProps) {
    const isDead = ukko.status === 'dead';
    const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
        id: ukko.id,
        disabled: false,
    });

    const isSource = isDragging && !isOverlay;

    if (size === 'mini') {
        return (
            <button 
                ref={setNodeRef}
                {...listeners}
                {...attributes}
                onClick={onClick}
                className={`w-10 h-10 rounded flex items-center justify-center transition-all border
                    ${isSource ? 'opacity-20 cursor-grabbing border-amber-500/50' : 'bg-stone-900 hover:bg-stone-800 cursor-grab border-stone-800'}
                    ${ukko.status === 'cooling_off' ? 'bg-cyan-950/20' : ''}
                    ${isOverlay ? 'shadow-2xl scale-110 z-[1000] !cursor-grabbing' : ''}
                `}
                title={`${ukko.name} (Age: ${Math.floor(ukko.ageInTicks / 12)})`}
            >
                <UkkoAvatar appearance={ukko.appearance} status={ukko.status} size={3} />
            </button>
        );
    }

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      onClick={onClick}
      className={`relative p-2 rounded-lg border transition-all flex flex-col items-center gap-1 min-w-[64px] origin-bottom
      ${isSource ? 'opacity-0' : 'cursor-grab active:cursor-grabbing hover:border-amber-500/50 hover:bg-white/5'}
      ${isDead ? 'opacity-40 grayscale border-stone-800' : 'bg-stone-900/40 border-stone-800/50 shadow-lg'}
      ${isOverlay ? 'shadow-2xl scale-110 z-[1000] !cursor-grabbing rotate-3' : ''}
      `}
      style={{ transform: isOverlay ? undefined : `scale(${scale})` }}
    >
            {/* Health & Stamina Stacked (Thin) */}
            <div className="w-full flex flex-col gap-0.5 px-0.5">
                {/* HP Bar */}
                <div className="h-2 bg-black/40 rounded-sm overflow-hidden relative">
                    <div 
                        className="h-full bg-red-600 transition-all duration-500"
                        style={{ width: `${(ukko.currentHealth / ukko.maxHealth) * 100}%` }}
                    />
                    <span className="absolute inset-0 flex items-center justify-center text-[6px] font-black text-white uppercase tracking-tighter leading-none">
                        {Math.floor(ukko.currentHealth)}/{ukko.maxHealth}
                    </span>
                </div>
                {/* Stamina Bar */}
                <div className="h-2 bg-black/40 rounded-sm overflow-hidden relative">
                    <div 
                        className="h-full bg-amber-400 transition-all duration-500"
                        style={{ width: `${(ukko.currentStamina / ukko.maxStamina) * 100}%` }}
                    />
                    <span className="absolute inset-0 flex items-center justify-center text-[6px] font-black text-amber-950 uppercase tracking-tighter leading-none">
                        {Math.floor(ukko.currentStamina)}/{ukko.maxStamina}
                    </span>
                </div>
            </div>

            {/* The Avatar */}
            <div className="bg-transparent">
                <UkkoAvatar 
                    appearance={ukko.appearance} 
                    status={ukko.status} 
                    size={3.5} 
                />
            </div>

            {/* Name (Tiny) */}
            <span className="text-[9px] font-black uppercase text-stone-400 tracking-tighter truncate max-w-[60px]">
              {ukko.name} <span className="text-[8px] text-stone-600">({Math.floor(ukko.ageInTicks / 12)})</span>
            </span>

            {/* Actions (Floating bottom) */}
            {actions && (
                <div className="w-full mt-1">
                    {actions}
                </div>
            )}
        </div>
    );
}
