# Village interface

[App.tsx](../../frontend/src/App.tsx) places the HUD above a two-column grid. The top row uses 53% of the grid height. The lower row takes the remaining space. The quadrant numbers below match the comments in the component.

```text
┌───────────────────────────────────────────────────────────────────────────┐
│ HUD   Resources · Production rate · Calendar · Pause / Resume · Settings  │
├─────────────────────────────────────┬─────────────────────────────────────┤
│ Q1  Selected building               │ Q3  Ukko Roster                     │
│                                     │                                     │
│ Stats, seats and building controls  │ Worker details  │ Living            │
│ Sauna heater and temperature        │ Stats & traits  │ Dead              │
│ Upgrades and automation             │ Lifetime Löyly  │ History           │
├─────────────────────────────────────┼─────────────────────────────────────┤
│ Q2  Village Map                     │ Q4  Commerce Hub                    │
│                                     │                                     │
│ Building grid          │ Yard       │ Sauna Shop · Public Sauna           │
│ Placement preview      │ 4 × 5      │ More tabs as the village grows      │
└─────────────────────────────────────┴─────────────────────────────────────┘
```

## From a new village to the first throw

1. In **Sauna Shop** (Q4), select Old Rusty Electric. Move the pointer over the **Village Map** (Q2) and click a valid footprint to buy and place it. The new sauna opens in Q1.
2. Open **Public Sauna** (Q4) and select **Recruit** on a candidate. Drag the new worker from the **Yard** (Q2) onto a hot seat in Q1.
3. Set the target temperature in Q1. Click the heater (kiuas) when ready to throw water. The HUD shows the village balance and production rate.
4. To give the worker a rest, buy a cooling seat through **Upgrades** in Q1 and drag the worker onto it. Returning a worker to the Yard provides no recovery.

## HUD

The [HUD](../../frontend/src/components/HUD.tsx) shows Löyly, Löyly per second, Sisu, and the current year and month. Henki appears once the village has any special building. Maine appears when the Spa is built. A positive Maine balance also displays the percentage bonus beside Löyly.

Use **Pause** or **Resume**, or press Space, to toggle the simulation. **Settings** contains **Hard Reset**, which asks for confirmation before clearing the save. See [state management](state-management.md) for timer and save behavior.

## Q1 · Selected building

With no selection, the panel reads **No Sauna Selected** and directs the player to the map. Selecting a building opens its [SaunaCard](../../frontend/src/components/SaunaCard.tsx).

- **Regular sauna.** The stats panel estimates the payout for a throw now and the next steam tick. The heater displays its cooldown. A throw requires an active worker and a ready heater. Use the temperature control to adjust the target.
- **Seats.** Hot seats hold working Ukkos and Akkas. Cooling seats restore health and stamina in regular saunas. Click an occupant to inspect them in Q3.
- **Upgrades.** Open the [upgrade panel](../../frontend/src/components/SaunaUpgradePanel.tsx) to expand seating, improve stones and insulation, or purchase automation. Auto-Bucket and Auto-Rest toggles appear on the sauna after purchase. The panel also contains the sauna burning control.
- **Special buildings.** The Heritage Hut, Spirit Uuni, Spa and Soul-Bearer’s Cabin each have a dedicated panel. See [special building mechanics](../entities/special-buildings.md) for their assignments and controls.

## Q2 · Village Map and Yard

The [Village Map](../../frontend/src/components/VillageMap.tsx) shows the building grid on the left and the [Yard](../../frontend/src/components/Yard.tsx) on the right. The header shows the current grid dimensions. The map starts at 12 × 6 and can expand to 30 × 6. The Yard has 20 cells.

- **Placement.** Choose an affordable blueprint in Q4. Hover over the grid to preview its footprint. A **BLOCKED** label marks invalid placement. Click a valid location to complete the purchase. Clicking the selected blueprint again cancels placement.
- **Selection.** Click a building to open it in Q1. Regular sauna labels show current temperature and occupied hot seats versus capacity. A warning symbol flags fainted workers and a skull flags deaths. Throw water from Q1.
- **Yard.** Click a worker to select or deselect them. Drag from a Yard cell to assign a worker, or drop onto an empty cell to choose a Yard position.

## Q3 · Ukko Roster

The [roster](../../frontend/src/components/UkkoRoster.tsx) shows the selected worker’s details on the left and a scrollable list on the right. **Living**, **Dead** and **History** separate living workers, unburied bodies and buried workers. Each tab shows a count.

Sort by **Age** for oldest first or **Heat Resist** for highest damage threshold first, including HeatLover. Click a row to inspect health, stamina, traits, age and lifetime Löyly. If the worker is assigned to a building, that building also opens in Q1. The building and Yard support dragging. Roster rows support selection only.

## Q4 · Commerce Hub

The [Commerce Hub](../../frontend/src/components/CommerceHub.tsx) opens on **Sauna Shop**. Visibility and purchase affordability are separate checks.

| Tab | When visible | Main actions |
| --- | --- | --- |
| [Sauna Shop](../../frontend/src/components/SaunaShop.tsx) | Always | Select a regular sauna blueprint for placement in Q2. |
| [Public Sauna](../../frontend/src/components/PublicSauna.tsx) | Always | Recruit candidates, manually refresh the draft board and purchase Draft Prestige. |
| [Special Buildings](../../frontend/src/components/SpecialStructures.tsx) | At least one dead or buried worker | Select a special building for placement. |
| [Village Office](../../frontend/src/components/MaineShop.tsx) | The Spa is built | Spend Maine on land expansion or Massage Therapy. |
| [Henki Upgrades](../../frontend/src/components/HenkiUpgrades.tsx) | At least 500 buried workers | Upgrade the village’s Henki tier at the altar. |

Opening the Public Sauna with at least 1,000 Sisu reveals Draft Prestige. Once discovered, the control remains visible even if the balance falls. The first upgrade costs 50,000 Sisu. See the [draft system](../systems/draft-system.md) for costs and effects.

The [Item Shop](../entities/items.md), [Sisu Tree and per-roll upgrade toggles](../systems/prestige-sisu.md) are tentative designs outside the current interface.

## Moving workers between panels

| Drag action or target | Result |
| --- | --- |
| Specific seat in Q1 | Requests that exact seat. Hover feedback is orange for hot seats and cyan for cooling seats. |
| Regular sauna on the map | Requests the first free hot seat. If the sauna is full, the game tries the first free Yard cell. |
| Hover over a map building while dragging | After 300 ms, the building opens in Q1. Continue dragging to choose a specific seat there. |
| Yard background | Requests the first free Yard cell. |

Map buildings show an amber outline for available capacity or a red outline with **FULL** when blocked. Special buildings also check role eligibility. A free seat alone does not guarantee acceptance.

Fainted workers can be moved to cooling seats. Dead workers can be dragged to the Spirit Uuni and remain dead in transit. Stubborn workers in active hot seats and locked Heritage Hut parents have [movement restrictions](dnd-architecture.md). The drag handler and store both check these restrictions.
