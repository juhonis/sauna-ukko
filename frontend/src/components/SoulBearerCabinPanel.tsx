import { useState } from "react";
import { type Sauna } from "../types/game";
import { useGameStore } from "../store/useGameStore";
import { UkkoAvatar } from "./UkkoAvatar";

interface SoulBearerCabinPanelProps {
  sauna: Sauna;
}

export function SoulBearerCabinPanel({ sauna }: SoulBearerCabinPanelProps) {
  const { ukkos } = useGameStore();
  const [showTooltip, setShowTooltip] = useState<string | null>(null);

  const cabinState = sauna.soulBearerCabinState || {
    bearerId: null,
    lastProcessTime: null,
    processedCount: 0,
  };

  const bearer = ukkos.find((u) => u.id === cabinState.bearerId);
  const isBearerAlive = bearer && bearer.status !== "dead";

  // Calculate time since last process
  const now = Date.now();
  const timeSinceLastProcess = cabinState.lastProcessTime
    ? now - cabinState.lastProcessTime
    : null;
  const cooldownMs = 5000;
  const cooldownProgress = timeSinceLastProcess
    ? Math.min(100, (timeSinceLastProcess / cooldownMs) * 100)
    : 100;
  const isReady = !timeSinceLastProcess || timeSinceLastProcess >= cooldownMs;

  // Calculate wisdom bonus
  const wisdomBonus = isBearerAlive
    ? Math.floor(5 * (1 + bearer.wisdom * 0.1))
    : 0;

  return (
    <div className="absolute left-12 top-6 z-30 w-56">
      <div className="bg-stone-900/95 border border-amber-800/50 rounded-lg p-3 shadow-xl">
        {/* Header */}
        <div className="flex items-center gap-2 mb-3 border-b border-stone-800 pb-2">
          <span className="text-lg">🕯️</span>
          <h3 className="text-[11px] font-black text-amber-200 uppercase tracking-wider">
            Soul-Bearer's Cabin
          </h3>
        </div>

        {/* Bearer Section */}
        <div className="space-y-2 mb-3">
          <div
            className={`p-2 rounded border ${
              isBearerAlive
                ? "bg-stone-800 border-amber-700/50"
                : "bg-stone-950/50 border-stone-800 border-dashed"
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="text-sm">👤</span>
              {isBearerAlive ? (
                <div className="flex items-center gap-2 flex-1">
                  <UkkoAvatar
                    appearance={bearer.appearance}
                    status={bearer.status}
                    size={2}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] font-bold text-stone-300 truncate">
                      {bearer.name}
                    </p>
                    <p className="text-[8px] text-amber-400">
                      Wisdom: {Math.floor(bearer.wisdom)}
                    </p>
                  </div>
                </div>
              ) : (
                <span className="text-[10px] text-stone-600 italic">
                  {bearer ? "Bearer has passed..." : "Empty Seat"}
                </span>
              )}
            </div>
          </div>
        </div>

  {/* Stats Section */}
      {isBearerAlive && (
        <div className="mb-3 p-2 bg-stone-950/50 border border-stone-800 rounded space-y-1">
          {/* Transported Count */}
          <div className="flex justify-between text-[9px]">
            <span className="text-stone-500">Souls Transported:</span>
            <span className="text-stone-300 font-bold">
              {cabinState.processedCount}
            </span>
          </div>
          {/* Wisdom Bonus */}
          <div className="flex justify-between text-[9px]">
            <span className="text-stone-500">Transport Bonus:</span>
            <span className="text-amber-400 font-bold">+{wisdomBonus} Sisu</span>
          </div>
        </div>
      )}

      {/* Cooldown Timer */}
      {isBearerAlive && (
        <div className="mb-3">
          <div className="flex justify-between text-[8px] text-stone-500 mb-1">
            <span>Next Transport:</span>
            <span className={isReady ? "text-emerald-400" : "text-amber-400"}>
              {isReady ? "READY" : `${Math.ceil((cooldownMs - (timeSinceLastProcess || 0)) / 1000)}s`}
            </span>
          </div>
          <div className="h-1.5 bg-stone-950 rounded-full overflow-hidden border border-stone-800">
            <div
              className={`h-full transition-all duration-300 ${
                isReady ? "bg-emerald-500" : "bg-amber-600"
              }`}
              style={{ width: `${cooldownProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* Description */}
      <div className="text-[10px] text-stone-400 leading-relaxed p-2 bg-stone-950/50 rounded border border-stone-800/50">
        <p>
          The Soul-Bearer automatically transports dead Ukkos to the Spirit Uuni
          every 5 seconds, granting immediate Sisu bonus. Spirit Uuni processes
          the bodies separately.
        </p>
      </div>

        {/* Tooltip */}
        {showTooltip && (
          <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 px-2 py-1 bg-stone-900 border border-amber-700 rounded text-[8px] text-amber-200 whitespace-nowrap z-50 shadow-xl">
            {showTooltip}
          </div>
        )}
      </div>
    </div>
  );
}
