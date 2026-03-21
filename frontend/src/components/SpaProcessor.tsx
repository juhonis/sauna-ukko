import { useEffect, useState, useRef } from 'react';
import { useGameStore } from '../store/useGameStore';
import { UkkoAvatar } from './UkkoAvatar';

interface SpaUkko {
  id: string;
  slotIndex: number; // 0-3 for hot, 4-7 for cooling
}

interface SpaProcessorProps {
  spaId: string;
  hotSlotCount: number;
  coolingSlotCount: number;
}

export function SpaProcessor({ spaId, hotSlotCount, coolingSlotCount }: SpaProcessorProps) {
  const { 
    ukkos, 
    specialBuildings, 
    updateUkko, 
    addMaine 
  } = useGameStore();
  
  // Track cooling timer (global 5-second timer)
  const [coolingEndTime, setCoolingEndTime] = useState<number | null>(null);
  const coolingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Get The Spa building
  const spa = specialBuildings.find(sb => sb.id === spaId);
  const ukkosInSpa = ukkos.filter(u => u.locationId === spaId);
  
  // Separate hot and cooling Ukkos
  const hotUkkos = ukkosInSpa.filter(u => 
    u.hotSlotIndex !== null && u.status === 'in_sauna'
  );
  const coolingUkkos = ukkosInSpa.filter(u => 
    u.coolSlotIndex !== null && u.status === 'cooling_off'
  );

  // Generate Maine from hot seat Ukkos
  useEffect(() => {
    if (!spa || hotUkkos.length === 0) return;

    const interval = setInterval(() => {
      // Generate Maine: Social / 10 per tick per Ukko
      const totalMaine = hotUkkos.reduce((sum, u) => sum + (u.social / 10), 0);
      if (totalMaine > 0) {
        addMaine(totalMaine);
      }
    }, 1000); // Every second

    return () => clearInterval(interval);
  }, [hotUkkos, spa, addMaine]);

  // Health drain for hot seat Ukkos (2 HP per tick, ignores resistance)
  useEffect(() => {
    if (!spa || hotUkkos.length === 0) return;

    const interval = setInterval(() => {
      hotUkkos.forEach(ukko => {
        const newHealth = Math.max(0, ukko.currentHealth - 2);
        
        // Check if health dropped to 10 or below - auto-eject to cooling
        if (newHealth <= 10 && ukko.currentHealth > 10) {
          // Find available cooling slot
          const occupiedCoolSlots = new Set(coolingUkkos.map(u => u.coolSlotIndex));
          const availableSlot = Array.from({ length: coolingSlotCount })
            .findIndex((_, i) => !occupiedCoolSlots.has(i));
          
          if (availableSlot !== -1) {
            // Move to cooling bench
            updateUkko(ukko.id, {
              currentHealth: 10, // Keep at 10 HP
              hotSlotIndex: null,
              coolSlotIndex: availableSlot,
              status: 'cooling_off'
            });
          } else {
            // No cooling slot available, just reduce health
            updateUkko(ukko.id, { currentHealth: newHealth });
          }
        } else {
          // Normal health reduction
          updateUkko(ukko.id, { currentHealth: newHealth });
        }
      });
    }, 1000); // Every second (1 tick)

    return () => clearInterval(interval);
  }, [hotUkkos, coolingUkkos, coolingSlotCount, spa, updateUkko]);

  // Cooling timer - global 5-second timer
  useEffect(() => {
    if (!spa || coolingUkkos.length === 0) {
      // Clear timer if no cooling Ukkos
      if (coolingIntervalRef.current) {
        clearInterval(coolingIntervalRef.current);
        coolingIntervalRef.current = null;
      }
      setCoolingEndTime(null);
      return;
    }

    // Start cooling timer if not already running
    if (!coolingEndTime) {
      setCoolingEndTime(Date.now() + 5000); // 5 seconds from now
    }

    // Check timer
    coolingIntervalRef.current = setInterval(() => {
      const now = Date.now();
      
      if (coolingEndTime && now >= coolingEndTime) {
        // Cooling complete - restore all cooling Ukkos
        coolingUkkos.forEach(ukko => {
          // Find available hot slot
          const occupiedHotSlots = new Set(hotUkkos.map(u => u.hotSlotIndex));
          const availableSlot = Array.from({ length: hotSlotCount })
            .findIndex((_, i) => !occupiedHotSlots.has(i));
          
          if (availableSlot !== -1) {
            // Move back to hot seat with full health
            updateUkko(ukko.id, {
              currentHealth: ukko.maxHealth,
              hotSlotIndex: availableSlot,
              coolSlotIndex: null,
              status: 'in_sauna'
            });
          }
          // If no hot slot available, stays in cooling
        });
        
        // Reset timer
        setCoolingEndTime(null);
      }
    }, 100); // Check every 100ms

    return () => {
      if (coolingIntervalRef.current) {
        clearInterval(coolingIntervalRef.current);
      }
    };
  }, [coolingUkkos, hotUkkos, hotSlotCount, spa, updateUkko, coolingEndTime]);

  if (!spa) return null;

  // Calculate cooling progress
  let coolingProgress = 0;
  if (coolingEndTime) {
    const elapsed = Date.now() - (coolingEndTime - 5000);
    coolingProgress = Math.min((elapsed / 5000) * 100, 100);
  }

  return (
    <div className="absolute inset-0 pointer-events-none z-30">
      {/* Hot Seat Indicators */}
      {hotUkkos.map((ukko) => {
        const col = ukko.hotSlotIndex! % 2;
        const row = Math.floor(ukko.hotSlotIndex! / 2);
        const left = `${20 + col * 30}%`;
        const top = `${25 + row * 25}%`;
        const healthPercent = (ukko.currentHealth / ukko.maxHealth) * 100;

        return (
          <div
            key={ukko.id}
            className="absolute transform -translate-x-1/2 -translate-y-1/2"
            style={{ left, top }}
          >
            <div className="relative">
              <UkkoAvatar
                appearance={ukko.appearance}
                status={ukko.status}
                size={3}
              />
              {/* Health bar */}
              <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-8 h-1 bg-stone-800 rounded-full overflow-hidden border border-stone-700">
                <div
                  className={`h-full transition-all ${
                    healthPercent <= 20 ? 'bg-red-600' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${healthPercent}%` }}
                />
              </div>
              {/* Maine generation indicator */}
              <div className="absolute -top-5 left-1/2 -translate-x-1/2 whitespace-nowrap">
                <span className="text-[7px] font-black text-cyan-400 uppercase tracking-wider">
                  +{(ukko.social / 10).toFixed(1)} Maine/s
                </span>
              </div>
            </div>
          </div>
        );
      })}

      {/* Cooling Bench Indicators */}
      {coolingUkkos.map((ukko) => {
        const col = ukko.coolSlotIndex! % 2;
        const row = Math.floor(ukko.coolSlotIndex! / 2);
        const left = `${65 + col * 25}%`;
        const top = `${30 + row * 30}%`;

        return (
          <div
            key={ukko.id}
            className="absolute transform -translate-x-1/2 -translate-y-1/2"
            style={{ left, top }}
          >
            <div className="relative">
              <div className="opacity-70">
                <UkkoAvatar
                  appearance={ukko.appearance}
                  status="cooling_off"
                  size={3}
                />
              </div>
              {/* Cooling indicator */}
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-2xl animate-pulse">❄️</span>
              </div>
              {/* Cooling progress */}
              {coolingEndTime && (
                <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-8 h-1 bg-stone-800 rounded-full overflow-hidden border border-stone-700">
                  <div
                    className="h-full bg-cyan-500 transition-all"
                    style={{ width: `${coolingProgress}%` }}
                  />
                </div>
              )}
              {/* HP restore indicator */}
              <div className="absolute -top-5 left-1/2 -translate-x-1/2 whitespace-nowrap">
                <span className="text-[7px] font-black text-cyan-400 uppercase tracking-wider">
                  Recovering...
                </span>
              </div>
            </div>
          </div>
        );
      })}

      {/* Global cooling timer indicator */}
      {coolingUkkos.length > 0 && coolingEndTime && (
        <div className="absolute top-2 right-2 bg-stone-900/90 border border-cyan-700 rounded px-2 py-1">
          <span className="text-[8px] font-black text-cyan-400 uppercase">
            Cooling: {Math.ceil((coolingEndTime - Date.now()) / 1000)}s
          </span>
        </div>
      )}
    </div>
  );
}
