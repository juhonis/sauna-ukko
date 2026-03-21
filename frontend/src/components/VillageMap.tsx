import { useState, useRef, useCallback, useEffect } from 'react';
import { useGameStore } from '../store/useGameStore';
import { Yard } from './Yard';
import { SAUNA_BLUEPRINTS, SPECIAL_BUILDING_BLUEPRINTS } from '../types/saunaBlueprints';
import { SaunaBuilding } from './SaunaBulding/SaunaBuilding';
import { VILLAGE_MAP_CONFIG } from '../constants/game';
import { SpiritForgeProcessor } from './SpiritForgeProcessor';
import { SpaProcessor } from './SpaProcessor';

interface VillageMapProps {
	isDragging?: boolean;
}

const HOVER_DELAY_MS = 300; // 300ms delay before auto-selecting

export function VillageMap({ isDragging = false }: VillageMapProps) {
    console.log(`[VillageMap] Render: isDragging prop=${isDragging}`);
    const {
        saunas,
        specialBuildings,
        ukkos,
        selectedSaunaId,
        selectSauna,
        buildingBlueprint,
        purchaseSauna,
        purchaseSpecialBuilding
    } = useGameStore();

    // Track where the mouse is
    const [hoverPos, setHoverPos] = useState<{ x: number, y: number } | null>(null);

    // Ref for hover timeout (used by both saunas and special buildings)
    const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    // Refs for tracking mouse position during drag
    const containerRef = useRef<HTMLDivElement>(null);
    const currentHoveredBuildingId = useRef<string | null>(null);

    // Track building positions for hit detection during drag
    const buildingPositionsRef = useRef<Map<string, { left: number; top: number; width: number; height: number }>>(new Map());

    // Register building position for hit detection
    const registerBuildingPosition = useCallback((id: string, rect: { left: number; top: number; width: number; height: number }) => {
        buildingPositionsRef.current.set(id, rect);
    }, []);

    const unregisterBuildingPosition = useCallback((id: string) => {
        buildingPositionsRef.current.delete(id);
    }, []);

    // Check which building is under cursor during drag
    const checkHoveredBuilding = useCallback((clientX: number, clientY: number) => {
        if (!containerRef.current) return null;
        
        const containerRect = containerRef.current.getBoundingClientRect();
        const relativeX = clientX - containerRect.left;
        const relativeY = clientY - containerRect.top;
        
        for (const [id, rect] of buildingPositionsRef.current) {
            if (
                relativeX >= rect.left &&
                relativeX <= rect.left + rect.width &&
                relativeY >= rect.top &&
                relativeY <= rect.top + rect.height
            ) {
                return id;
            }
        }
        return null;
    }, []);

    // Handle pointer move during drag
    const handlePointerMove = useCallback((e: PointerEvent) => {
        if (!isDragging) return;
        
        const hoveredId = checkHoveredBuilding(e.clientX, e.clientY);
        const previousId = currentHoveredBuildingId.current;
        
        if (hoveredId !== previousId) {
            // Clear timeout for previous building
            if (hoverTimeoutRef.current) {
                clearTimeout(hoverTimeoutRef.current);
                hoverTimeoutRef.current = null;
            }
            
            // If hovering over a new building and it's not selected
            if (hoveredId) {
                const isSelected = selectedSaunaId === hoveredId;
                console.log(`[VillageMap] Drag hover: building=${hoveredId}, isSelected=${isSelected}`);
                
                if (!isSelected) {
                    console.log(`[VillageMap] Setting timeout to select ${hoveredId} in ${HOVER_DELAY_MS}ms`);
                    hoverTimeoutRef.current = setTimeout(() => {
                        console.log(`[VillageMap] Selecting sauna ${hoveredId}`);
                        selectSauna(hoveredId);
                    }, HOVER_DELAY_MS);
                }
            }
        
        currentHoveredBuildingId.current = hoveredId;
        }
    }, [isDragging, selectedSaunaId, selectSauna, checkHoveredBuilding]);

    // Track pointer move during drag
    useEffect(() => {
        if (isDragging) {
            console.log('[VillageMap] Adding pointermove listener');
            document.addEventListener('pointermove', handlePointerMove);
            return () => {
                console.log('[VillageMap] Removing pointermove listener');
                document.removeEventListener('pointermove', handlePointerMove);
                if (hoverTimeoutRef.current) {
                    clearTimeout(hoverTimeoutRef.current);
                    hoverTimeoutRef.current = null;
                }
                currentHoveredBuildingId.current = null;
            };
        }
    }, [isDragging, handlePointerMove]);

    const gridHeight = VILLAGE_MAP_CONFIG.ROWS;
    const gridWidth = VILLAGE_MAP_CONFIG.COLS;
    const cellSize = 36; // w-12 (48px)
    const gap = 18;      // This matches gap-0.5 (2px)

    // --- HOVER HANDLERS ---
    const handleBuildingMouseEnter = useCallback((buildingId: string, isSelected: boolean) => {
        console.log(`[VillageMap] MouseEnter: building=${buildingId}, isDragging=${isDragging}, isSelected=${isSelected}`);
        if (isDragging && !isSelected) {
            // Clear any existing timeout
            if (hoverTimeoutRef.current) {
                clearTimeout(hoverTimeoutRef.current);
            }
            // Set new timeout
            console.log(`[VillageMap] Setting timeout to select ${buildingId} in ${HOVER_DELAY_MS}ms`);
            hoverTimeoutRef.current = setTimeout(() => {
                console.log(`[VillageMap] Selecting sauna ${buildingId}`);
                selectSauna(buildingId);
            }, HOVER_DELAY_MS);
        } else {
            console.log(`[VillageMap] Not setting timeout - isDragging=${isDragging}, isSelected=${isSelected}`);
        }
    }, [isDragging, selectSauna]);

    const handleBuildingMouseLeave = useCallback(() => {
        console.log(`[VillageMap] MouseLeave: clearing timeout`);
        if (hoverTimeoutRef.current) {
            clearTimeout(hoverTimeoutRef.current);
            hoverTimeoutRef.current = null;
        }
    }, []);

    // --- GHOST VALIDATION LOGIC ---
    const getGhostStatus = () => {
        if (!buildingBlueprint || !hoverPos) return { isValid: false, bp: null };
        
        const bp = (SAUNA_BLUEPRINTS[buildingBlueprint] || SPECIAL_BUILDING_BLUEPRINTS[buildingBlueprint]) as any;
        if (!bp) return { isValid: false, bp: null };

        const { x, y } = hoverPos;

        // 1. Check Bounds
        if (x + bp.visual.width > gridWidth || y + bp.visual.height > gridHeight) {
            return { isValid: false, bp };
        }

        // 2. Check Collisions with existing saunas and special buildings
        const isBlocked = [...saunas, ...specialBuildings].some(s => {
            return (
                x < s.gridX + s.visual.width &&
                x + bp.visual.width > s.gridX &&
                y < s.gridY + s.visual.height &&
                y + bp.visual.height > s.gridY
            );
        });

        // 3. Special Building uniqueness check
        if (SPECIAL_BUILDING_BLUEPRINTS[buildingBlueprint]) {
            const alreadyExists = specialBuildings.some(sb => sb.blueprintKey === buildingBlueprint);
            if (alreadyExists) return { isValid: false, bp };
        }

        return { isValid: !isBlocked, bp };
    };

    const { isValid, bp } = getGhostStatus();

    const handleCellClick = (x: number, y: number) => {
        if (!buildingBlueprint) return;
        
        if (SPECIAL_BUILDING_BLUEPRINTS[buildingBlueprint]) {
            purchaseSpecialBuilding(buildingBlueprint, x, y);
        } else {
            purchaseSauna(buildingBlueprint, x, y);
        }
    };

    return (
        <div className="flex h-full gap-2">
            {/* Grid Container */}
            <div className="flex-1 bg-stone-950/80 rounded-lg border-2 border-stone-700 p-2 overflow-auto relative custom-scrollbar flex items-center justify-center">
                
                {/* 1. The Interactive Background Layer */}
                <div
                    ref={containerRef}
                    className="grid relative"
                    style={{
                    gridTemplateColumns: `repeat(${gridWidth}, ${cellSize}px)`,
                    gap: `${gap}px`,
                    width: 'fit-content'
                    }}
                >
                    {/* 1. Background Grid & Hover Tracking */}
                    {Array.from({ length: gridHeight * gridWidth }).map((_, i) => {
                        const x = i % gridWidth;
                        const y = Math.floor(i / gridWidth);
                        return (
                            <div 
                                key={`bg-${i}`}
                                className="rounded-sm bg-stone-900/60 border border-stone-700/40 hover:bg-stone-800 hover:border-amber-500/30 transition-all cursor-pointer"
                                style={{ width: cellSize, height: cellSize }}
                                onMouseEnter={() => setHoverPos({ x, y })}
                                onClick={() => handleCellClick(x, y)}
                            />
                        );
                    })}

                    {/* 2. BUILDING GHOST */}
                    {buildingBlueprint && hoverPos && bp && (
                        <div 
                            className={`absolute pointer-events-none z-20 transition-all duration-75
                                ${isValid ? 'opacity-60' : 'opacity-40 grayscale sepia-[1] hue-rotate-[-50deg] saturate-[5]'}
                            `}
                            style={{
                                width: `${(bp.visual.width * cellSize) + ((bp.visual.width - 1) * gap)}px`,
                                height: `${(bp.visual.height * cellSize) + ((bp.visual.height - 1) * gap)}px`,
                                left: `${hoverPos.x * (cellSize + gap)}px`,
                                top: `${hoverPos.y * (cellSize + gap)}px`,
                            }}
                        >
                            <SaunaBuilding visual={bp.visual} isHot={false} isSelected={false} />
                            {!isValid && (
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <span className="bg-red-600 text-white text-[7px] font-black px-1 rounded-sm shadow-xl">BLOCKED</span>
                                </div>
                            )}
                        </div>
                    )}
                    
                    {/* 2. The Sauna Overlay Layer */}
                    {saunas.map((sauna) => {
                        // Calculate dimensions based on width/height in cells
                        const widthPx = (sauna.visual.width * cellSize) + ((sauna.visual.width - 1) * gap);
                        const heightPx = (sauna.visual.height * cellSize) + ((sauna.visual.height - 1) * gap);
                        const leftPx = sauna.gridX * (cellSize + gap);
                        const topPx = sauna.gridY * (cellSize + gap);

                        const isSelected = selectedSaunaId === sauna.id;

                        // Status indicators
                        const ukkosInSauna = ukkos.filter(u => u.locationId === sauna.id);
                        const takenSlots = ukkosInSauna.filter(u => u.status === 'in_sauna' || u.status === 'fainted' || u.status === 'dead').length;
                        const hasFainted = ukkosInSauna.some(u => u.status === 'fainted');
                        const hasDead = ukkosInSauna.some(u => u.status === 'dead');

                        return (
                            <div
                            ref={(node) => {
                                if (node) {
                                registerBuildingPosition(sauna.id, { left: leftPx, top: topPx, width: widthPx, height: heightPx });
                                } else {
                                unregisterBuildingPosition(sauna.id);
                                }
                            }}
                            key={sauna.id}
                                className={`absolute transition-all group z-10 pointer-events-auto
                                    ${isSelected ? 'z-20' : 'hover:brightness-110 cursor-pointer'}
                                `}
                                style={{
                                    width: `${widthPx}px`,
                                    height: `${heightPx}px`,
                                    left: `${leftPx}px`,
                                    top: `${topPx}px`,
                                }}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    selectSauna(sauna.id);
                                }}
                                onMouseEnter={() => handleBuildingMouseEnter(sauna.id, isSelected)}
                                onMouseLeave={handleBuildingMouseLeave}
                            >
                            
                                {/* THE PIXEL ART BUILDING */}
                                <SaunaBuilding 
                                    visual={sauna.visual} 
                                    isHot={sauna.currentTemp > 60 || sauna.loylyTicksLeft > 0} 
                                    isSelected={isSelected} 
                                />

                                {/* Status Indicators */}
                                <div className="absolute -bottom-4 right-0 flex flex-col-reverse items-end p-1.5">
                                    <span className="text-[10px] font-black bg-stone-900/90 px-2 py-0.5 rounded border border-stone-700 text-stone-200">
                                       {sauna.currentTemp}° {takenSlots}/{sauna.slots}
                                    </span>
                                    {hasFainted && (
                                        <span className="text-[12px] font-bold text-red-500 animate-pulse">⚠</span>
                                    )}
                                    {hasDead && (
                                        <span className="text-[12px]">💀</span>
                                    )}
                                </div>

                                {/* Selected Outline & Glow */}
                                {isSelected && (
                                    <div className="absolute inset-[-1px] border-2 border-amber-500 rounded-sm shadow-[0_0_15px_rgba(245,158,11,0.4)] pointer-events-none animate-pulse" />
                                )}

                                {/* Hover Tooltip */}
                                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-stone-900 border border-stone-700 rounded text-[8px] font-black uppercase whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none z-30 shadow-2xl transition-opacity">
                                    {sauna.name} ({Math.floor(sauna.currentTemp)}°C)
                                </div>
                            </div>
                        );
                    })}

                    {/* 3. Special Buildings Layer */}
                    {specialBuildings.map((building) => {
                    const widthPx = (building.visual.width * cellSize) + ((building.visual.width - 1) * gap);
                    const heightPx = (building.visual.height * cellSize) + ((building.visual.height - 1) * gap);
                    const leftPx = building.gridX * (cellSize + gap);
                    const topPx = building.gridY * (cellSize + gap);
                    const isSelected = selectedSaunaId === building.id;

                    return (
                    <div
                        ref={(node) => {
                        if (node) {
                            registerBuildingPosition(building.id, { left: leftPx, top: topPx, width: widthPx, height: heightPx });
                        } else {
                            unregisterBuildingPosition(building.id);
                        }
                        }}
                        key={building.id}
                            className={`absolute transition-all group z-10 pointer-events-auto
                                ${isSelected ? 'z-20' : 'hover:brightness-110 cursor-pointer'}
                            `}
                            style={{
                                width: `${widthPx}px`,
                                height: `${heightPx}px`,
                                left: `${leftPx}px`,
                                top: `${topPx}px`,
                            }}
                            onClick={(e) => {
                                e.stopPropagation();
                                selectSauna(building.id);
                            }}
                            onMouseEnter={() => handleBuildingMouseEnter(building.id, isSelected)}
                            onMouseLeave={handleBuildingMouseLeave}
                        >
							<SaunaBuilding
								visual={building.visual}
								isHot={building.blueprintKey === 'SPIRIT_FORGE'}
								isSelected={isSelected}
							/>
                            {building.blueprintKey === 'SPIRIT_FORGE' && (
                            <>
                                <SpiritForgeProcessor
                                forgeId={building.id}
                                slotCount={building.slots}
                                />
                            </>
                            )}
                            {building.blueprintKey === 'THE_SPA' && (
                            <>
                                <SpaProcessor
                                spaId={building.id}
                                hotSlotCount={building.slots}
                                coolingSlotCount={building.coolingSlots}
                                />
                            </>
                            )}

							{/* Label tag */}
							<div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-stone-950/90 border border-stone-700 px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest text-amber-500 whitespace-nowrap pointer-events-none">
								{building.icon} {building.name}
							</div>

							{/* Selection Outline */}
							{isSelected && (
								<div className="absolute inset-[-1px] border-2 border-amber-500 rounded-sm shadow-[0_0_15px_rgba(245,158,11,0.4)] pointer-events-none animate-pulse" />
							)}
						</div>
						);
					})}
                </div>
            </div>

            {/* Vertical Yard on the right */}
            <div className="w-70 flex-shrink-0 border-l border-stone-800 pl-2">
                <Yard />
            </div>
        </div>
    );
}