# Drag and Drop (DnD) Architecture

This document explains the technical implementation of the Drag and Drop system in Sauna-Ukko, powered by `@dnd-kit/core`.

## 1. Overview
The DnD system allows players to move Ukkos between the **Yard**, **Village Map buildings**, and **Sauna Card slots**. It uses a centralized `DndContext` in `App.tsx` to manage global drag state and resolve drops.

### Key Components
- **`DraggableUkko`**: The draggable entity. Uses `useDraggable`.
- **`DragOverlay`**: A portal-rendered Ukko that follows the cursor, ensuring the drag visual is never clipped by `overflow: hidden` containers.
- **Droppable Zones**:
    - `YardCell`: Individual slots in the Yard.
    - `SaunaSlot`: Specific hot/cool slots inside a `SaunaCard`.
    - `DroppableBuilding`: The pixel-art buildings on the `VillageMap`.

---

## 2. The "Hover-to-Select" Logic
One of the most complex features is the ability to drag an Ukko over a building on the `VillageMap` to automatically select that building (opening its `SaunaCard`).

### The Pointer Capture Problem
When a drag starts, `@dnd-kit`'s `PointerSensor` takes "capture" of the pointer. This prevents standard browser events like `onMouseEnter` or `onPointerEnter` from firing on elements the user is dragging over.

### The Solution: `isOver` State
Instead of browser events, we use the `isOver` property provided by the `useDroppable` hook. 
1. **Reporting**: `DroppableBuilding` monitors its own `isOver` state and reports changes to the parent via an `onHoverChange` callback.
2. **Stability**: To prevent frequent re-renders (from mouse movement over the grid) from resetting the selection timer, the `VillageMap` uses a `useRef` based timeout system.
3. **ID-Awareness**: We track the `activeHoverIdRef`. A "Leave" event only clears the timer if it matches the building that started it. This prevents "race conditions" when brushing past multiple buildings quickly.

```typescript
// Inside VillageMap.tsx
const handleBuildingHoverChange = useCallback((buildingId: string, isOver: boolean) => {
    if (!isOver) {
        // Only clear if we are leaving the building that actually started the timer
        if (activeHoverIdRef.current === buildingId) {
            clearTimeout(hoverTimeoutRef.current);
            activeHoverIdRef.current = null;
        }
        return;
    }
    
    // Start 300ms timer to auto-select
    activeHoverIdRef.current = buildingId;
    hoverTimeoutRef.current = setTimeout(() => {
        if (activeHoverIdRef.current === buildingId) {
            selectSauna(buildingId);
        }
    }, 300);
}, []);
```

---

## 3. ID Schema & Resolution
Drop targets use a colon-delimited string format to encode metadata:

- `yard-cell:{index}` -> Move to a specific spot in the yard.
- `sauna:{id}:hot:{index}` -> Move to a specific hot slot in a specific sauna.
- `villagemap-sauna:{id}` -> Move to the "first available" hot slot in that building.

The `handleDragEnd` function in `App.tsx` parses these strings to update the `useGameStore`.

---

## 4. Interaction Rules & Constraints
The system enforces several gameplay rules during the `onDragEnd` phase:

1. **The Stubborn Trait**: Both `handleDragEnd` and `updateUkko` check `canMoveManually` against the worker’s current seat before accepting a move. An active Stubborn worker cannot leave a hot seat for any destination, including individual Yard cells and special buildings. Fainted workers and bodies can be moved. Heritage Hut parent and Soul-Bearer assignments use hot-slot indices but are exempt from Stubborn. The separate parent lock still applies after breeding.
2. **Heritage Hut**: Parent slot 0 accepts a male Ukko and parent slot 1 accepts a female Akka. See [Heritage Hut drop rules](#heritage-hut-drop-rules).
3. **Soul-Bearer Cabin**: Only a living Ukko in the cabin’s hot slot can make deliveries. Leaving the slot or dying clears the assignment. A rejected drop leaves the assignment intact. Changing Bearers preserves the delivery count and cooldown.
4. **Yard Fallback**: If a user drops an Ukko onto a full building (via the Village Map), the system automatically finds the first empty cell in the Yard instead of canceling the drag.

### Heritage Hut drop rules

Before breeding, moving a parent out of their slot clears the assignment immediately. The store checks that both living parents occupy their assigned slots before creating an heir.

After **Breed Heir**, `handleDragEnd` checks the parent lock before processing any destination, including Village Map drops, Yard fallback and the hut’s own cooling slot. The store also rejects movement of locked parents, and Restless Spirit skips them. The heir can be dragged out. The cooling slot rejects all manual drops. Both the panel and the store require the slot to be empty before breeding, including when a previous heir or a dead worker still occupies it.

The store reconciles parent IDs with living slot occupants after moves, game ticks and save loading. When one parent dies, the survivor stays locked and the vacant slot remains closed. Both slots reopen once both parents are gone.

---

## 5. Visual Feedback
- **Source Styling**: The original Ukko element is styled with `opacity-0` and `pointer-events-none` during drag to ensure it doesn't interfere with hit detection.
- **Valid/Invalid Targets**: `DroppableBuilding` applies a `ring-amber-400` highlight if a slot is available, or `ring-red-500` with a "FULL" label if it is blocked.
- **Z-Index**: `DragOverlay` is set to `z-[1000]` to ensure it stays above all UI panels.
