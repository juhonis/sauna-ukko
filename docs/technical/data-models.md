# Game data models

The TypeScript definitions are the source of truth for field names, types and optional values. Use this guide to find the definition you need and see how the records fit together.

| Question | Where to look |
| --- | --- |
| What fields does a worker or building have? | [game.ts](../../frontend/src/types/game.ts) defines `Ukko`, `UkkoAppearance`, `UkkoTrait`, `UkkoStatus`, `Sauna`, `SaunaUpgrades` and `SpecialBuilding`. |
| What does a new building start with? | [saunaBlueprints.ts](../../frontend/src/types/saunaBlueprints.ts) defines the blueprint catalogs, `SaunaVisual` and `createSaunaFromBlueprint`. |
| What does the village track and save? | [useGameStore.ts](../../frontend/src/store/useGameStore.ts) defines `GameState`, store actions and persistence. |

## Workers and locations

Draft candidates, recruited workers and buried workers all use `Ukko`. The store keeps them in `draftBoard`, `ukkos` and `buriedUkkos`, respectively. A worker who dies stays in `ukkos` until burial and can still occupy a seat.

Use the location fields together to find an occupant. All positions are zero-based, so slot `0` is occupied when a worker references it.

| Position | `locationId` | `yardPosition` | `hotSlotIndex` | `coolSlotIndex` |
| --- | --- | --- | --- | --- |
| Yard cell | `null` | Cell index | `null` | `null` |
| Hot seat or assigned role | Building ID | `null` | Seat index | `null` |
| Cooling seat | Building ID | `null` | `null` | Seat index |

For example, to find the occupant of a sauna’s first hot seat, match both `worker.locationId === sauna.id` and `worker.hotSlotIndex === 0`. Check `status` separately to determine whether the occupant is producing Löyly, fainted or dead. See [manual movement rules](dnd-architecture.md).

- **Identity and inheritance** — `gender` selects the [draft pool](../systems/draft-system.md). The [heir generator](../../frontend/src/engine/heirGenerator.ts) can combine traits from both pools. An empty draw adds no entry to `traits`. Older workers and heirs can carry the inactive `HeavyDrinker` trait.
- **Stats** — `maxHealth` and `maxStamina` are separate from their current values. `heatResist` is a fraction. `social` contributes to the sauna average. Heirs inherit `baseWisdom`, while production uses age-adjusted `wisdom`.
- **Age and death** — `ageInTicks` counts months and `lifeExpectancy` counts years. The [tick engine](../../frontend/src/engine/tickEngine.ts) records `causeOfDeath` and the global `deathTick`. Older deaths may lack a tick. The Soul-Bearer prioritizes those workers, then the earliest recorded deaths.

## Buildings and production

A blueprint describes a building design. Each placed building has its own `id`, a `blueprintKey` identifying the design, and a map position given by `gridX` and `gridY`. The store keeps regular saunas in `saunas` and special buildings in `specialBuildings`.

- **Capacity and upgrades** — `slots` and `coolingSlots` count hot and cooling seats. The nested `upgrades` record tracks bench, porch, insulation and stone improvements. Auto-Bucket and Auto-Rest each have separate purchase and enable flags.
- **Temperature** — `targetTemp` is the requested temperature. `currentTemp` moves toward it at `heatingSpeed` degrees per second.
- **Steam** — `baseLoylyBurst` sets the initial burst and `loylyDecay` sets the steam rate. Despite its name, `loylyTicksLeft` stores remaining seconds, including fractions. `lastWaterThrownAt` is a timestamp in milliseconds.

[Production calculations](../../frontend/src/engine/calculations.ts) credit each worker’s `totalLoylyGenerated` toward Sisu and the sauna’s `lifetimeLoyly` toward leveling. Only the village payout receives the Maine multiplier. The spendable balance is `GameState.loyly`.

### Special buildings

`SpecialBuilding` is an alias for `Sauna`. The blueprint determines which optional record applies.

| Blueprint | State on the building | Purpose |
| --- | --- | --- |
| `THE_SPA` | `spaState` | Shared cooling deadline, recovered workers waiting for seats and Massage Therapy |
| `THE_HERITAGE_HUT` | `heritageHutState` | Parent IDs and whether the current pair has produced an heir |
| `SOUL_BEARER_CABIN` | `soulBearerCabinState` | Bearer ID, last delivery time and delivery count |
| `SPIRIT_UUNI` | Shared seat fields | Worker location and seat indices identify occupants |

[Building assignment logic](../../frontend/src/engine/buildingAssignments.ts) reconciles assignments after moves, ticks and save loading. For the Spa, use the nested `Sauna.spaState` definition. The separate `SpaState` interface has a different shape. The store also saves `coolingZones`, although [standalone cooling locations](../systems/cool-off.md) are unavailable in gameplay.

## Village state and saves

`GameState` includes the four balances (`loyly`, `sisu`, `maine`, `henki`), worker and building collections, draft progress, `henkiTier`, `villageGridCols`, the game clock, UI state and actions.

When changing a field, check the persistence options in [useGameStore.ts](../../frontend/src/store/useGameStore.ts).

- `partialize` selects the fields written to local storage under `sauna-ukko-storage`. For example, it saves `totalTicks` and `isPaused` but omits the rolling `loylyHistory` and store actions.
- `migrate` handles older save versions. `merge` combines saved data with initial state, restores worker Wisdom, refreshes sauna temperatures and reconciles special building assignments.
