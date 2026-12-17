# State management

React components read village state and call actions through [`useGameStore`](../../frontend/src/store/useGameStore.ts), a Zustand store. Its `GameState` interface defines both the data and the actions. For worker fields, building records and their relationships, see the [data model guide](data-models.md).

## Where updates happen

| Entry point | Responsibility |
| --- | --- |
| [App.tsx](../../frontend/src/App.tsx) | Schedules game ticks, handles the Space key and resolves drag destinations. |
| [useGameStore.ts](../../frontend/src/store/useGameStore.ts) | Validates actions, updates shared state, tracks production and configures save loading. |
| [tickEngine.ts](../../frontend/src/engine/tickEngine.ts) | Advances the simulation one tick through `runGameTick`. |
| [calculations.ts](../../frontend/src/engine/calculations.ts) | Calculates water readiness, Löyly distribution, Maine multipliers and Sisu rewards. |

Components keep short-lived interaction state locally. For example, `App` tracks the worker being dragged in `activeId`. The store holds the selected worker and building IDs, which survive a reload.

## Following a manual action

A water throw illustrates how player input and the simulation share calculations.

1. `throwWater(saunaId)` finds the sauna and calls `getWaterThrowState`. If the cooldown is still running or no worker is active, it returns the existing state.
2. `calculateLoylyDistribution` calculates the burst, pays out remaining steam and starts a fresh steam timer. The action updates the sauna’s lifetime production, each worker’s contribution and the village balance. Only the village payout receives the Maine multiplier.
3. The action also adds that payout to `pendingManualLoyly`. The next tick includes it in the production display exactly once. The money is already available to spend.

Worker movement follows a similar path. The drag handler and `updateUkko` both check [manual movement rules](dnd-architecture.md). After a move or status change, [`syncBuildingAssignments`](../../frontend/src/engine/buildingAssignments.ts) reconciles the Spa timer, Heritage Hut parents and Soul-Bearer assignment with the roster. The tick engine and save loader also run this reconciliation.

## One game tick

While the game is running, a React effect in `App` schedules `tick()` every 1,000 ms. Each call advances `totalTicks` by one and represents one month of worker age. The store reads the current state with `get()` and passes it to `runGameTick`.

The order matters. For example, a worker who faints during the health update has already contributed to that tick’s steam production.

1. **Regular saunas** move toward their target temperatures, run eligible Auto-Bucket throws, pay steam, apply Auto-Rest and check levels.
2. **Special buildings** process [Spa recovery and Maine](../../frontend/src/engine/spa.ts), then check Soul-Bearer deliveries and their Sisu rewards.
3. **Workers** receive production credit, recover or take damage, update Wisdom and age, and undergo fainting and death checks. Deaths award Sisu.
4. **Movement and totals** apply [RestlessSpirit](../../frontend/src/engine/restlessSpirit.ts), reconcile building assignments and calculate the village payout using the current Maine balance.

Back in the store, `tick()` adds the tick’s Löyly balance increase and `pendingManualLoyly` to the history as one sample. It keeps up to ten samples, rounds their average to one decimal place for `loylyPerSecond`, clears the pending amount and publishes the updated state with `set()`.

## Pause and elapsed time

Space and the [HUD](../../frontend/src/components/HUD.tsx) toggle `isPaused`. Pausing clears the interval. Resuming starts a new one. The game does not replay missed ticks after a pause or reload.

- **Game ticks** advance age, heat, steam production and the RestlessSpirit schedule. These stop while paused.
- **Wall-clock timestamps** govern water cooldowns, Spa cooling deadlines and Soul-Bearer deliveries. Elapsed time can include a pause. A deadline can already have passed when the relevant action or tick next checks it.
- **Spirit Uuni processing** runs in a [React effect](../../frontend/src/components/SpiritUuniProcessor.tsx) mounted by the [Village Map](../../frontend/src/components/VillageMap.tsx). It checks elapsed time on renders and calls `addHenki` and `removeUkko` on completion. Its processing start times live in component state and are lost on reload.

## Saves, loading and reset

Zustand’s `persist` middleware writes JSON to the browser’s `localStorage` under `sauna-ukko-storage`. The current save version is **4**.

- **Saving.** `partialize` selects which fields survive a reload. These include balances, workers, buildings, draft progress, map size, selections, `totalTicks` and `isPaused`. The rolling production history, pending manual payout counter and placement preview are temporary.
- **Loading.** `merge` overlays saved values on the initial store, removes the old Masochist Wisdom bonus where present, refreshes sauna temperature limits and reconciles building assignments. A new game starts running. An existing save restores its pause setting.
- **Version handling.** When `migrate` receives a version below 4, it discards that save and flags a version mismatch. After hydration, `onRehydrateStorage` sets `hasHydrated` and passes the mismatch flag to the UI. `App` shows a loading screen until hydration completes and a reset notice if the flag is set.
- **Hard reset.** After HUD confirmation, `hardReset()` pauses the game and sets `isResetting`, making `partialize` return an empty object. It clears the game’s storage key and reloads the page with fresh defaults.

When adding a persistent field, update `GameState`, provide a default and include the field in `partialize`. Check how `merge` handles older records, especially nested objects. The top-level spread replaces an entire saved collection, so new defaults on individual workers or buildings may need explicit handling.
