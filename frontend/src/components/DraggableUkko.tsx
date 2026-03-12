import { useDraggable } from '@dnd-kit/core';
import { type Ukko } from '../types/game';
import { UkkoCard } from './UkkoCard';
import { UkkoAvatar } from './UkkoAvatar';

interface DraggableUkkoProps {
    ukko: Ukko;
    actions?: React.ReactNode;
    size?: 'mini' | 'full';
    onClick?: () => void;
}

export function DraggableUkko({ ukko, actions, size = 'full', onClick }: DraggableUkkoProps) {
    const isDead = ukko.status === 'dead';
    const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
        id: ukko.id,
        disabled: isDead,
    });

    const style = transform ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
        zIndex: 1000,
    } : undefined;

    if (size === 'mini') {
        return (
            <button 
                ref={setNodeRef}
                style={style}
                {...listeners}
                {...attributes}
                onClick={onClick}
                className={`w-8 h-8 rounded flex items-center justify-center text-xl transition-all
                    ${isDragging ? 'opacity-50 cursor-grabbing' : 'bg-stone-900 hover:bg-stone-800 cursor-grab'}
                    ${ukko.status === 'cooling_off' ? 'grayscale' : ''}
                `}
                title={ukko.name}
            >
                <UkkoAvatar appearance={ukko.appearance} status={ukko.status} />
            </button>
        );
    }

    return (
        <div 
            ref={setNodeRef} 
            style={style} 
            {...listeners} 
            {...attributes}
            className={`${isDragging ? 'opacity-50 z-50 pointer-events-none' : 'cursor-grab active:cursor-grabbing'}`}
        >
            <UkkoCard ukko={ukko} actions={actions} />
        </div>
    );
}
