import { useState } from "react";
import { type Sauna } from "../types/game";
import { useGameStore } from "../store/useGameStore";
import { UkkoAvatar } from "./UkkoAvatar";

interface HeritageHutPanelProps {
  sauna: Sauna;
}

export function HeritageHutPanel({ sauna }: HeritageHutPanelProps) {
  const { ukkos, breedHeritageHutParents } = useGameStore();
  const [showTooltip, setShowTooltip] = useState<string | null>(null);

  const hutState = sauna.heritageHutState || {
    parentMaleId: null,
    parentFemaleId: null,
    heirCreated: false,
  };

  const parentMale = ukkos.find((u) => u.id === hutState.parentMaleId);
  const parentFemale = ukkos.find((u) => u.id === hutState.parentFemaleId);
  const heir = ukkos.find(
    (u) => u.locationId === sauna.id && u.coolSlotIndex === 0,
  );

  const hasBothParents = parentMale && parentFemale;
  const canBreed = hasBothParents && !hutState.heirCreated;

  const getBreedButtonTooltip = () => {
    if (!parentMale && !parentFemale) {
      return "Place Male Ukko and Female Akka in slots to breed";
    }
    if (!parentMale) {
      return "Place Male Ukko in slot 0";
    }
    if (!parentFemale) {
      return "Place Female Akka in slot 1";
    }
    if (hutState.heirCreated) {
      return "Heir already created. Wait for parents to die naturally before breeding again.";
    }
    return "Create a powerful Heir with inherited traits from both parents";
  };

  return (
    <div className="absolute left-12 top-6 z-30 w-56">
      <div className="bg-stone-900/95 border border-amber-800/50 rounded-lg p-3 shadow-xl">
        {/* Header */}
        <div className="flex items-center gap-2 mb-3 border-b border-stone-800 pb-2">
          <span className="text-lg">🏠</span>
          <h3 className="text-[11px] font-black text-amber-200 uppercase tracking-wider">
            Heritage Hut
          </h3>
        </div>

        {/* Parents Section */}
        <div className="space-y-2 mb-3">
          {/* Male Parent */}
          <div
            className={`p-2 rounded border ${
              parentMale
                ? "bg-stone-800 border-amber-700/50"
                : "bg-stone-950/50 border-stone-800 border-dashed"
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="text-sm">♂️</span>
              {parentMale ? (
                <div className="flex items-center gap-2 flex-1">
                  <UkkoAvatar
                    appearance={parentMale.appearance}
                    status={parentMale.status}
                    size={2}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] font-bold text-stone-300 truncate">
                      {parentMale.name}
                    </p>
                    <p className="text-[8px] text-stone-500">
                      Age: {Math.floor(parentMale.ageInTicks / 12)}y
                    </p>
                  </div>
                  {parentMale.status === "dead" && (
                    <span className="text-[8px] text-red-500 font-black">DEAD</span>
                  )}
                </div>
              ) : (
                <span className="text-[10px] text-stone-600 italic">
                  Empty Slot
                </span>
              )}
            </div>
          </div>

          {/* Female Parent */}
          <div
            className={`p-2 rounded border ${
              parentFemale
                ? "bg-stone-800 border-amber-700/50"
                : "bg-stone-950/50 border-stone-800 border-dashed"
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="text-sm">♀️</span>
              {parentFemale ? (
                <div className="flex items-center gap-2 flex-1">
                  <UkkoAvatar
                    appearance={parentFemale.appearance}
                    status={parentFemale.status}
                    size={2}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] font-bold text-stone-300 truncate">
                      {parentFemale.name}
                    </p>
                    <p className="text-[8px] text-stone-500">
                      Age: {Math.floor(parentFemale.ageInTicks / 12)}y
                    </p>
                  </div>
                  {parentFemale.status === "dead" && (
                    <span className="text-[8px] text-red-500 font-black">DEAD</span>
                  )}
                </div>
              ) : (
                <span className="text-[10px] text-stone-600 italic">
                  Empty Slot
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Warning Text */}
        {(parentMale || parentFemale) && (
          <div className="mb-3 p-2 bg-amber-900/20 border border-amber-800/30 rounded">
            <p className="text-[8px] text-amber-400/80 text-center">
              ⚠️ Parents cannot leave until death
            </p>
          </div>
        )}

        {/* Breed Button */}
        <div className="relative">
          <button
            onClick={() => canBreed && breedHeritageHutParents(sauna.id)}
            disabled={!canBreed}
            onMouseEnter={() => setShowTooltip(getBreedButtonTooltip())}
            onMouseLeave={() => setShowTooltip(null)}
            className={`w-full py-2 px-3 rounded text-[10px] font-black uppercase tracking-wider transition-all ${
              canBreed
                ? "bg-amber-600 hover:bg-amber-500 text-white border border-amber-400 shadow-lg"
                : "bg-stone-800 text-stone-600 border border-stone-700 cursor-not-allowed"
            }`}
          >
            {hutState.heirCreated ? "HEIR CREATED" : "BREED HEIR"}
          </button>

          {/* Tooltip */}
          {showTooltip && (
            <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 px-2 py-1 bg-stone-900 border border-amber-700 rounded text-[8px] text-amber-200 whitespace-nowrap z-50 shadow-xl">
              {showTooltip}
              <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-stone-900 border-t border-l border-amber-700 rotate-45" />
            </div>
          )}
        </div>

        {/* Heir Status */}
        {hutState.heirCreated && heir && (
          <div className="mt-3 p-2 bg-cyan-900/20 border border-cyan-800/30 rounded">
            <p className="text-[8px] text-cyan-400 uppercase font-black mb-1 text-center">
              Newborn Heir
            </p>
            <div className="flex items-center gap-2">
              <UkkoAvatar
                appearance={heir.appearance}
                status={heir.status}
                size={2}
              />
              <div className="flex-1 min-w-0">
                <p className="text-[10px] font-bold text-stone-300 truncate">
                  {heir.name}
                </p>
                <p className="text-[8px] text-cyan-400">
                  {heir.rarity} • {heir.gender === "male" ? "Ukko" : "Akka"}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Locked Status */}
        {(parentMale || parentFemale) && (
          <div className="mt-3 text-center">
            <span className="inline-flex items-center gap-1 px-2 py-1 bg-stone-800 rounded text-[8px] font-black text-amber-500 uppercase">
              🔒 LOCKED
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
