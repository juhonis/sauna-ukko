import { useState, useMemo } from 'react';
import { type Sauna, type Ukko } from '../types/game';
import { useGameStore } from '../store/useGameStore';
import { DraggableUkko } from './DraggableUkko';
import { useDroppable } from '@dnd-kit/core';
import { Kiuas } from './Kiuas';
import { SaunaThermometer } from './SaunaInterior/SaunaThermometer';
import { SaunaThermometer2 } from './SaunaInterior/SaunaThermometer2';
import { SAUNA_XP_THRESHOLDS } from '../types/saunaBlueprints';
import { SaunaUpgradePanel } from './SaunaUpgradePanel';
import { SaunaStatsPanel } from './SaunaStatsPanel';
import {
  ROOM_W,
  ROOM_H,
  Ceiling,
  BackWall,
  Floor,
  BenchPlatform,
  HeatShimmer,
  SteamWisp
} from './SaunaInterior';

// ─── MAIN SAUNA CARD ─────────────────────────────────────────────────────────
export function SaunaCard({ sauna }: { sauna: Sauna }) {
  const [isIsometric, setIsIsometric] = useState(false);
  const [showUpgrades, setShowUpgrades] = useState(false);
  const [isRoundThermometer, setIsRoundThermometer] = useState(false);
    const { ukkos, selectUkko, throwWater, setSaunaHeat } = useGameStore();

    const ukkosInHeat   = ukkos.filter(u => u.locationId === sauna.id && (u.status === 'in_sauna' || u.status === 'fainted' || u.status === 'dead'));
    const ukkosCooling  = ukkos.filter(u => u.locationId === sauna.id && u.status === 'cooling_off');

    const now            = Date.now();
    const timeSinceLast  = now - sauna.lastWaterThrownAt;
    const cooldownLeft   = Math.max(0, (5000 - timeSinceLast) / 1000);
    const isReady        = cooldownLeft === 0;

    const currentLevelIndex = sauna.level - 1;
    const nextThreshold  = SAUNA_XP_THRESHOLDS[sauna.level] || SAUNA_XP_THRESHOLDS[currentLevelIndex];
    const prevThreshold  = SAUNA_XP_THRESHOLDS[currentLevelIndex] || 0;
    const progressInLevel = sauna.lifetimeLoyly - prevThreshold;
    const goalInLevel    = nextThreshold - prevThreshold;
    const progressPercent = Math.min(100, (progressInLevel / goalInLevel) * 100);

    const { setNodeRef: setHotRef,  isOver: isHotOver  } = useDroppable({ id: `sauna:${sauna.id}:hot`  });
    const { setNodeRef: setCoolRef, isOver: isCoolOver } = useDroppable({ id: `sauna:${sauna.id}:cool` });

    const floorTransform  = isIsometric ? 'rotateX(60deg) rotateZ(-45deg)' : 'none';
    const ukkoTransform   = isIsometric ? 'rotateX(-60deg) rotateZ(45deg)' : 'none';
    const kiuasTransform  = isIsometric ? 'rotateZ(45deg) rotateX(-20deg)' : 'none';

    const heat = sauna.currentTemp > 50;

    return (
        <div className="relative p-6 pl-12 bg-stone-950 border-1 border-amber-900/40 rounded-2xl overflow-hidden shadow-2xl transition-all duration-500">

            {/* Upgrade sidebar trigger */}
            <button
                onClick={() => setShowUpgrades(true)}
                className="absolute left-0 top-0 bottom-0 w-10 bg-amber-900/10 hover:bg-amber-700/20 border-r border-amber-900/20 flex items-center justify-center transition-all group z-20"
                title="Open Upgrades"
            >
                <div className="flex flex-col items-center gap-4">
                    <span className="text-lg group-hover:scale-110 transition-transform">🛠️</span>
                    <span className="[writing-mode:vertical-lr] rotate-180 text-[9px] font-black uppercase tracking-[0.3em] text-amber-900/60 group-hover:text-amber-600 transition-colors">
                        Upgrades
                    </span>
                </div>
            </button>

  {showUpgrades && (
    <SaunaUpgradePanel sauna={sauna} onClose={() => setShowUpgrades(false)} />
  )}

  {/* Stats Panel - positioned on left, above upgrade panel */}
  <div className="absolute left-12 top-6 z-30">
    <SaunaStatsPanel sauna={sauna} ukkos={ukkos} />
  </div>

            {/* Card background — dark wood grain */}
            <div className="absolute inset-0 opacity-25 pointer-events-none"
                style={{
                    backgroundImage: 'repeating-linear-gradient(0deg, #2d1b0e, #2d1b0e 30px, #3d2b1e 30px, #3d2b1e 60px)',
                    backgroundSize: '100% 60px',
                }}
            />

  <div className="relative z-10">
      <div className="flex items-start gap-3">
        {/* Spacer for stats panel */}
        <div className="w-40 flex-shrink-0" />

        {/* ── PIXEL INTERIOR ── */}
                    <div className="flex-1 flex justify-center">
                        <div className={`relative transition-all duration-700 ease-in-out ${isIsometric ? 'perspective-[1200px]' : ''}`}
                            style={{ width: ROOM_W, height: ROOM_H }}>

                            {/* Room shell */}
                            <div
                                className="absolute inset-0 rounded-lg overflow-hidden shadow-2xl transition-all duration-700"
                                style={{ transform: floorTransform }}
                            >
                                {/* ── LAYERS (back to front) ── */}

                                {/* 1. Back wall with planks + window */}
                                <BackWall heat={heat} />

                                {/* 2. Ceiling */}
                                <Ceiling heat={heat} />

                                {/* 3. Floor */}
                                <Floor />

                                {/* 4. Left side wall shadow */}
                                <div className="absolute top-0 bottom-0 left-0 w-6 pointer-events-none" style={{
                                    background: 'linear-gradient(90deg, rgba(0,0,0,0.55) 0%, transparent 100%)',
                                }} />
                                {/* Right side wall shadow */}
                                <div className="absolute top-0 bottom-0 right-0 w-10 pointer-events-none" style={{
                                    background: 'linear-gradient(270deg, rgba(0,0,0,0.7) 0%, transparent 100%)',
                                }} />

                                {/* 5. Upper bench platform */}
                                <BenchPlatform
                                    top={44} left={16} right={110}
                                    height={130} depth={10}
                                    color1="#3d1e06" color2="#2e1504"
                                    isUpper
                                />

                                {/* 6. Lower bench platform */}
                                {sauna.coolingSlots > 0 && (
                                    <BenchPlatform
                                        bottom={60} left={32} right={130}
                                        height={80} depth={8}
                                        color1="#2a1204" color2="#200e03"
                                    />
                                )}

                                {/* ── HOT BENCH DROP ZONE ── */}
                                <div
                                    ref={setHotRef}
                                    className={`absolute flex gap-1.5 p-2 transition-all duration-300 z-10
                                        ${isHotOver ? 'bg-orange-500/15' : ''}`}
                                    style={{
                                        top: 50, left: 20, right: 114,
                                        height: 120,
                                        outline: isHotOver ? '2px solid rgba(249,115,22,0.7)' : '1px solid rgba(139,69,19,0.3)',
                                        outlineOffset: -1,
                                    }}
                                >
                                    {Array.from({ length: sauna.slots }).map((_, i) => {
                                        const ukko = ukkosInHeat[i];
                                        return (
                                            <div key={i}
                                                className="flex-1 flex items-end justify-center pb-1 relative"
                                                style={{ borderRight: i < sauna.slots - 1 ? '1px solid rgba(100,40,10,0.25)' : 'none' }}
                                            >
                                                {ukko ? (
                                                    <div className="transition-all duration-700" style={{ transform: ukkoTransform }}>
                                                        <DraggableUkko ukko={ukko}
                                                            onClick={() => selectUkko(ukko.id)}
                                                        />
                                                    </div>
                                                ) : (
                                                    <span className="text-[7px] text-amber-900/30 font-black uppercase mb-2">
                                                        {i + 1}
                                                    </span>
                                                )}
                                            </div>
                                        );
                                    })}

                                    {/* Bench label */}
                                    <div className="absolute -top-4 left-1 text-[7px] font-black uppercase tracking-widest"
                                        style={{ color: 'rgba(180,80,20,0.5)' }}>
                                        Upper Bench
                                    </div>
                                </div>

                                {/* ── COOL BENCH DROP ZONE ── */}
                                {sauna.coolingSlots > 0 && (
                                    <div
                                        ref={setCoolRef}
                                        className={`absolute flex gap-1.5 p-2 transition-all duration-300 z-10
                                            ${isCoolOver ? 'bg-cyan-500/10' : ''}`}
                                        style={{
                                            bottom: 64, left: 36, right: 134,
                                            height: 70,
                                            outline: isCoolOver ? '2px solid rgba(34,211,238,0.6)' : '1px solid rgba(30,80,100,0.25)',
                                            outlineOffset: -1,
                                        }}
                                    >
                                        {Array.from({ length: sauna.coolingSlots }).map((_, i) => {
                                            const ukko = ukkosCooling[i];
                                            return (
                                                <div key={i}
                                                    className="flex-1 flex items-end justify-center pb-1 relative"
                                                    style={{ borderRight: i < sauna.coolingSlots - 1 ? '1px solid rgba(20,60,80,0.25)' : 'none' }}
                                                >
                                                    {ukko ? (
                                                        <div className="transition-all duration-700" style={{ transform: ukkoTransform }}>
                                                            <DraggableUkko ukko={ukko} 
                                                                onClick={() => selectUkko(ukko.id)}
                                                            />
                                                        </div>
                                                    ) : (
                                                        <span className="text-[7px] text-cyan-900/30 font-black uppercase mb-1">
                                                            {i + 1}
                                                        </span>
                                                    )}
                                                </div>
                                            );
                                        })}
                                        <div className="absolute -top-4 left-1 text-[7px] font-black uppercase tracking-widest"
                                            style={{ color: 'rgba(40,120,140,0.5)' }}>
                                            Lower Bench
                                        </div>
                                    </div>
                                )}

                                {/* 7. Heat shimmer overlay */}
                                <HeatShimmer temp={sauna.currentTemp} />

                                {/* 8. Steam wisps when hot */}
                                {heat && (
                                    <>
                                        <SteamWisp x="72%" delay={0}   />
                                        <SteamWisp x="75%" delay={0.7} />
                                        <SteamWisp x="69%" delay={1.4} />
                                    </>
                                )}

                                {/* 9. The Kiuas — bottom-right corner on wooden platform */}
                                <div className="absolute z-20" style={{
                                    bottom: 56, right: 12,
                                    transform: kiuasTransform,
                                    transition: 'transform 0.7s',
                                }}>
                                    {/* Small platform under the kiuas */}
                                    <div style={{
                                        width: 96 + 8, height: 8,
                                        background: 'linear-gradient(180deg, #3d1e06, #1a0c04)',
                                        borderTop: '1px solid #5a2808',
                                        position: 'absolute',
                                        bottom: -8, left: -4,
                                    }} />
                                    <Kiuas
                                        isReady={isReady}
                                        cooldownPercent={(timeSinceLast / 5000) * 100}
                                        onClick={() => throwWater(sauna.id)}
                                        hasActiveUkkos={ukkosInHeat.length > 0}
                                    />
                                </div>

                                {/* Auto bucket toggle */}
                                {sauna.upgrades?.hasAutoBucket && (
                                    <div className="absolute bottom-4 left-4 flex items-center gap-2 z-20"
                                        style={{
                                            background: 'rgba(10,6,2,0.7)',
                                            border: '1px solid rgba(100,50,10,0.4)',
                                            borderRadius: 4, padding: '3px 8px',
                                        }}
                                    >
                                        <span className="text-[8px] font-black uppercase tracking-widest"
                                            style={{ color: 'rgba(160,80,20,0.7)' }}>Auto</span>
                                        <button
                                            onClick={() => useGameStore.getState().toggleAutoBucket(sauna.id)}
                                            className={`w-8 h-4 rounded-full relative transition-colors ${sauna.upgrades.autoBucketOn ? 'bg-orange-600' : 'bg-stone-800'}`}
                                        >
                                            <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${sauna.upgrades.autoBucketOn ? 'left-4' : 'left-0.5'}`} />
                                        </button>
                                    </div>
                                )}

                                {/* Room inner vignette */}
                                <div className="absolute inset-0 pointer-events-none rounded-lg" style={{
                                    boxShadow: 'inset 0 0 60px rgba(0,0,0,0.5)',
                                }} />
                            </div>
                        </div>
                    </div>

  {/* Thermometer */}
      <div className="flex-shrink-0 pr-2 relative">
        <button
          onClick={() => setIsRoundThermometer(!isRoundThermometer)}
          className="absolute -top-3 -right-1 z-10 w-6 h-6 bg-stone-800 border border-stone-600 rounded-full flex items-center justify-center text-[10px] hover:bg-stone-700 hover:border-amber-500 transition-all"
          title={isRoundThermometer ? 'Switch to vertical' : 'Switch to round'}
        >
          {isRoundThermometer ? '📏' : '⭕'}
        </button>
        {isRoundThermometer ? (
          <SaunaThermometer2
            current={sauna.currentTemp}
            target={sauna.targetTemp}
            minTemp={sauna.minTemp}
            maxTemp={sauna.maxTemp}
            onChange={(e: any) => setSaunaHeat(sauna.id, parseInt(e.target.value))}
          />
        ) : (
          <SaunaThermometer
            current={sauna.currentTemp}
            target={sauna.targetTemp}
            minTemp={sauna.minTemp}
            maxTemp={sauna.maxTemp}
            onChange={(e: any) => setSaunaHeat(sauna.id, parseInt(e.target.value))}
          />
        )}
      </div>
    </div>

                {/* Footer */}
                <div className="mt-6 pt-3 border-t border-stone-800/50 flex items-center justify-between text-[10px] uppercase font-black tracking-widest">
<div className="flex gap-4 items-center">
          <button
            onClick={() => setIsIsometric(!isIsometric)}
            className="p-1 bg-stone-900 border border-stone-700 rounded hover:border-amber-500 transition-colors text-stone-500 hover:text-amber-500"
            title="Toggle Perspective"
          >
            {isIsometric ? '⬛' : '⬜'}
          </button>
          <button
            onClick={() => setIsRoundThermometer(!isRoundThermometer)}
            className="p-1 bg-stone-900 border border-stone-700 rounded hover:border-amber-500 transition-colors text-stone-500 hover:text-amber-500"
            title={isRoundThermometer ? 'Vertical Thermometer' : 'Round Thermometer'}
          >
            {isRoundThermometer ? '🌡️' : '⭕'}
          </button>
          <span className="text-amber-50 text-xs italic">{sauna.name}</span>
          <span className="text-stone-500">{sauna.type} • LVL {sauna.level}</span>
        </div>

                    <div className="flex gap-4 items-center flex-1 max-w-[250px] ml-8">
                        <span className="text-stone-500 whitespace-nowrap">XP: {Math.floor(sauna.lifetimeLoyly)}</span>
                        <div className="h-1.5 bg-stone-950 rounded-full flex-1 overflow-hidden border border-stone-800">
                            <div
                                className="h-full bg-amber-600 transition-all duration-500"
                                style={{
                                    width: `${progressPercent}%`,
                                    boxShadow: '0 0 8px rgba(217,119,6,0.5)',
                                }}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* ── ANIMATIONS ── */}
            <style>{`
                @keyframes ceilHaze {
                    0%   { opacity: 0.6; }
                    100% { opacity: 1;   }
                }
                @keyframes heatPulse {
                    0%   { opacity: 0.7; transform: scale(1);    }
                    100% { opacity: 1;   transform: scale(1.02); }
                }
                @keyframes steamRise {
                    0%   { transform: translateY(0)      scaleX(1);   opacity: 0.35; }
                    50%  { transform: translateY(-30px)   scaleX(1.5); opacity: 0.2;  }
                    100% { transform: translateY(-70px)   scaleX(2.5); opacity: 0;    }
                }
            `}</style>
        </div>
    );
}