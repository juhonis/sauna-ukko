import { useGameStore } from "../store/useGameStore";
import { UkkoAvatar } from "./UkkoAvatar";

interface HeritageHutProcessorProps {
  hutId: string;
}

export function HeritageHutProcessor({ hutId }: HeritageHutProcessorProps) {
  const { ukkos, specialBuildings, breedHeritageHutParents } = useGameStore();

  const hut = specialBuildings.find(
    (sb) => sb.id === hutId && sb.blueprintKey === "THE_HERITAGE_HUT",
  );

  if (!hut || !hut.heritageHutState) return null;

  const { parentMaleId, parentFemaleId, heirCreated } = hut.heritageHutState;

  const parentMale = ukkos.find((u) => u.id === parentMaleId);
  const parentFemale = ukkos.find((u) => u.id === parentFemaleId);
  const heir = ukkos.find(
    (u) => u.locationId === hutId && u.coolSlotIndex === 0,
  );

  const canBreed = parentMale && parentFemale && !heirCreated;
  const hasParents = parentMale || parentFemale;

  return (
    <div className="absolute inset-0 pointer-events-auto z-30">
      {/* Parent Slots */}
      <div
        className="absolute flex gap-2"
        style={{ top: "20%", left: "10%", right: "10%" }}
      >
        {/* Male Parent Slot */}
        <div
          className={`flex-1 flex flex-col items-center p-2 rounded border ${
            parentMale
              ? "bg-stone-900/80 border-amber-700"
              : "bg-stone-950/50 border-stone-800 border-dashed"
          }`}
        >
          <span className="text-[8px] font-black text-stone-500 uppercase mb-1">
            Male
          </span>
          {parentMale ? (
            <div className="flex flex-col items-center">
              <UkkoAvatar
                appearance={parentMale.appearance}
                status={parentMale.status}
                size={2.5}
              />
              <span className="text-[9px] text-stone-300 mt-1 truncate max-w-[60px]">
                {parentMale.name}
              </span>
              {parentMale.status === "dead" && (
                <span className="text-[8px] text-red-500">DEAD</span>
              )}
            </div>
          ) : (
            <div className="w-10 h-10 flex items-center justify-center text-stone-700">
              <span className="text-xl">♂️</span>
            </div>
          )}
        </div>

        {/* Female Parent Slot */}
        <div
          className={`flex-1 flex flex-col items-center p-2 rounded border ${
            parentFemale
              ? "bg-stone-900/80 border-amber-700"
              : "bg-stone-950/50 border-stone-800 border-dashed"
          }`}
        >
          <span className="text-[8px] font-black text-stone-500 uppercase mb-1">
            Female
          </span>
          {parentFemale ? (
            <div className="flex flex-col items-center">
              <UkkoAvatar
                appearance={parentFemale.appearance}
                status={parentFemale.status}
                size={2.5}
              />
              <span className="text-[9px] text-stone-300 mt-1 truncate max-w-[60px]">
                {parentFemale.name}
              </span>
              {parentFemale.status === "dead" && (
                <span className="text-[8px] text-red-500">DEAD</span>
              )}
            </div>
          ) : (
            <div className="w-10 h-10 flex items-center justify-center text-stone-700">
              <span className="text-xl">♀️</span>
            </div>
          )}
        </div>
      </div>

      {/* Breed Button */}
      {canBreed && (
        <div className="absolute" style={{ top: "55%", left: "50%", transform: "translateX(-50%)" }}>
          <button
            onClick={() => breedHeritageHutParents(hutId)}
            className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white text-[10px] font-black uppercase rounded border border-amber-400 shadow-lg transition-all"
          >
            Breed Heir
          </button>
        </div>
      )}

      {/* Heir Slot (Cooling Slot) */}
      {heirCreated && (
        <div
          className="absolute flex flex-col items-center p-2 bg-stone-900/80 border border-cyan-700 rounded"
          style={{ bottom: "15%", left: "50%", transform: "translateX(-50%)" }}
        >
          <span className="text-[8px] font-black text-cyan-400 uppercase mb-1">
            Newborn Heir
          </span>
          {heir ? (
            <div className="flex flex-col items-center">
              <UkkoAvatar
                appearance={heir.appearance}
                status={heir.status}
                size={2.5}
              />
              <span className="text-[9px] text-stone-300 mt-1 truncate max-w-[60px]">
                {heir.name}
              </span>
            </div>
          ) : (
            <span className="text-[8px] text-stone-500">Drag out to recruit</span>
          )}
        </div>
      )}

      {/* Locked Status Indicator */}
      {hasParents && (
        <div className="absolute top-2 right-2">
          <span className="text-[8px] font-black text-amber-500 uppercase bg-stone-900/80 px-2 py-1 rounded">
            LOCKED
          </span>
        </div>
      )}
    </div>
  );
}
