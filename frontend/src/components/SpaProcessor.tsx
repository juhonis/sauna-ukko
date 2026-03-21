import { useGameStore } from '../store/useGameStore';

interface SpaProcessorProps {
  spaId: string;
  hotSlotCount: number;
  coolingSlotCount: number;
}

export function SpaProcessor({ spaId, coolingSlotCount }: SpaProcessorProps) {
  const { 
    ukkos, 
    specialBuildings
  } = useGameStore();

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

  if (!spa) return null;

  // Calculate cooling progress from spa state
  const coolingEndTime = spa.spaState?.coolingEndTime;
  let coolingProgress = 0;
  let coolingTimeLeft = 0;
  
  if (coolingEndTime) {
    const now = Date.now();
    const totalTime = 5000; // 5 seconds
    const elapsed = now - (coolingEndTime - totalTime);
    coolingProgress = Math.min((elapsed / totalTime) * 100, 100);
    coolingTimeLeft = Math.max(0, Math.ceil((coolingEndTime - now) / 1000));
  }

  // Calculate Maine generation rate
  const maineRate = hotUkkos.reduce((sum, u) => sum + (u.social / 10), 0);

  return (
    <div className="absolute inset-0 pointer-events-none z-30">
      {/* Maine generation rate indicator - floating above hot seats */}
      {hotUkkos.length > 0 && (
        <div className="absolute top-2 left-1/2 -translate-x-1/2 bg-stone-900/90 border border-cyan-700 rounded px-2 py-1">
          <span className="text-[8px] font-black text-cyan-400 uppercase">
            +{maineRate.toFixed(1)} Maine/s
          </span>
        </div>
      )}

      {/* Cooling timer indicator */}
      {coolingUkkos.length > 0 && coolingEndTime && (
        <div className="absolute bottom-2 right-2 bg-stone-900/90 border border-cyan-700 rounded px-2 py-1">
          <div className="flex items-center gap-1">
            <span className="text-[8px] font-black text-cyan-400 uppercase">
              Cooling: {coolingTimeLeft}s
            </span>
            <div className="w-8 h-1 bg-stone-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-cyan-500 transition-all"
                style={{ width: `${coolingProgress}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Cooling slot indicators (visual only - positions based on cooling slot count) */}
      {coolingUkkos.map((ukko) => {
        const slotIndex = ukko.coolSlotIndex ?? 0;
        // Position in a 2x2 grid for cooling slots
        const col = slotIndex % 2;
        const row = Math.floor(slotIndex / 2);
        const left = `${70 + col * 20}%`;
        const top = `${20 + row * 25}%`;

        return (
          <div
            key={ukko.id}
            className="absolute transform -translate-x-1/2 -translate-y-1/2"
            style={{ left, top }}
          >
            {/* ❄️ indicator */}
            <div className="flex flex-col items-center">
              <span className="text-2xl animate-pulse">❄️</span>
              {coolingEndTime && (
                <div className="w-6 h-1 bg-stone-800 rounded-full overflow-hidden mt-1">
                  <div 
                    className="h-full bg-cyan-500 transition-all"
                    style={{ width: `${coolingProgress}%` }}
                  />
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
