# Worker drag-and-drop architecture

[App.tsx](../../frontend/src/App.tsx) wraps the village panels in a single `DndContext` from `@dnd-kit/core`. Workers can move between the Yard, a selected building’s seats and buildings on the Village Map. Selecting a construction blueprint and clicking a map cell uses a separate [placement workflow](ui-layout-plan.md).

## 1. Drag lifecycle

1. [DraggableUkko](../../frontend/src/components/DraggableUkko.tsx) registers the worker’s ID with `useDraggable`. The app uses a `PointerSensor` with an 8-pixel activation distance. Clicking a worker can therefore select them without starting a drag.
2. `handleDragStart` stores the ID in local React state as `activeId`. The app renders a copy of the worker in `DragOverlay` and enables building drop targets on the map. The worker keeps their original seat during the drag.
3. `handleDragEnd` clears `activeId`, looks up the worker using `active.id`, checks whether they can leave their current position and resolves the destination from `over.id`. Cancellation, a missing worker or release outside a target ends the drag without moving the worker.
4. For an accepted destination, the handler calls [`updateUkko`](../../frontend/src/store/useGameStore.ts) with the new status and location fields. The store checks the move against the current roster before applying it.

## 2. Selecting a building during a drag

[VillageMap.tsx](../../frontend/src/components/VillageMap.tsx) uses the `isOver` value from `useDroppable`. Each `DroppableBuilding` reports hover changes through `onHoverChange` while a drag is active.

Hovering over a different building starts a **300 ms** timer. `activeHoverIdRef` identifies the building that owns the timer. Leaving that building cancels its timer. Moving to a new building replaces the pending timer, and ending the drag clears the timer and ID.

If the same building is still the target when the timer fires, `selectSauna` opens its card. The player can continue dragging onto a specific seat. For example, to move a worker directly to another sauna’s cooling bench, hover over the sauna until it opens, then release on a cooling seat. Releasing on the map building itself requests a hot seat.

## 3. Drop target IDs

Indices start at zero. The building ID identifies a placed building, not its blueprint. [Yard.tsx](../../frontend/src/components/Yard.tsx), [SaunaCard.tsx](../../frontend/src/components/SaunaCard.tsx) and [VillageMap.tsx](../../frontend/src/components/VillageMap.tsx) register these targets.

| `over.id` | Destination | How the handler chooses a position |
| --- | --- | --- |
| `yard` | Yard background | First free cell, scanning from zero. |
| `yard-cell:{index}` | Specific Yard cell | Requested cell, currently 0–19. Reject if another worker occupies it. |
| `sauna:{id}:hot:{index}` | Hot seat or assigned role | Requested hot slot, subject to building rules. |
| `sauna:{id}:cool:{index}` | Cooling seat | Requested cooling slot. The Heritage Hut disables this target. |
| `villagemap-sauna:{id}` | Map building | First free hot seat or the building’s designated role. See the exceptions below. |

A Yard move sets `yardPosition` and clears `locationId` and both slot indices. Living workers become `idle` or, at zero stamina, `fainted`. A building move sets `locationId` and one slot index, clears the other index and `yardPosition`, and sets a living worker’s status to `in_sauna` or `cooling_off`. Moving a body preserves `dead`. See the [worker data model](data-models.md).

## 4. Interaction Rules & Constraints

### Leaving the current position

Both `handleDragEnd` and the store’s `updateUkko` call [`canMoveManually`](../../frontend/src/engine/manualMovement.ts) on the worker’s **current** state. This check runs before any Yard fallback. The store repeats it when the building, either seat index or Yard position changes.

- A locked Heritage Hut parent cannot move, even after fainting.
- An active Stubborn worker in a hot seat cannot leave manually. Fainted workers and bodies are free of this restriction.
- Heritage Hut parent and Soul-Bearer assignments use hot-slot indices but are exempt from Stubborn. The parent lock takes precedence.

### Choosing a destination

| Building | Drop on the map | Drop on a specific seat |
| --- | --- | --- |
| Regular sauna, Spa or Spirit Uuni | Take the first free hot seat. If all are occupied, try the Yard. | Check bounds and occupancy. A seat held by another worker rejects the drop. |
| Heritage Hut | Try the matching parent slot. A dead worker, an existing living parent in that slot or an active breeding lock triggers Yard fallback. | Only a living worker’s matching parent slot is eligible. Invalid requests are rejected. |
| Soul-Bearer’s Cabin | Require a living worker and an empty bearer slot. An invalid drop leaves the worker in place. | Only hot slot 0 accepts a living bearer. An occupied slot rejects the drop. |

Yard fallback searches for the first free cell. If the Yard is full, the worker stays in place. A rejected direct seat drop never triggers fallback.

### Heritage Hut drop rules

[`parentSlot`](../../frontend/src/engine/heritageHut.ts) assigns male workers to slot 0 and female workers to slot 1. Before breeding, moving a parent out clears the assignment. The store validates incoming parent moves and reserves the cooling seat for the heir.

**Breed Heir** requires both living parents and an empty heir seat. A previous heir or a body in that seat blocks breeding. After breeding, the heir can leave. The surviving parent stays locked when the other dies, and both parent slots reopen once neither parent remains alive. [RestlessSpirit](../../frontend/src/engine/restlessSpirit.ts) also respects the parent lock.

### Reconciling assignments

After a position or status change, [`syncBuildingAssignments`](../../frontend/src/engine/buildingAssignments.ts) updates the Spa timer, Heritage Hut parent IDs and Soul-Bearer assignment from the roster. Leaving the Cabin or dying clears the bearer ID while retaining the delivery count and cooldown. Rejected moves leave assignments intact. The [tick and save-loading paths](state-management.md) also reconcile assignments.

## 5. Visual feedback

- **Source and overlay.** The source uses `pointer-events-none` during a drag. The Yard’s mini avatar uses `opacity-20` and the full-size source uses `opacity-0`. The app renders `DragOverlay` inside `DndContext` with pointer events disabled. The avatar inside the overlay carries `z-[1000]`.
- **Cells and seats.** Yard cells highlight amber. Hot seats highlight orange and cooling seats cyan. These colors identify the target type.
- **Map buildings.** Amber indicates available capacity. A red outline and **FULL** indicate blocked capacity. The Heritage Hut can show amber when either parent slot is available, even if the dragged worker needs the occupied slot. The drop handler checks eligibility on release.
