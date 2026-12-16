# Sauna-Ukko game design

Build a sauna village, recruit Ukkos and Akkas, and earn Löyly by throwing water on hot stones. Higher temperatures increase production but put workers at risk. The central decision is when to keep someone in a hot seat and when to give them time to recover.

## 1. Core game loop

1. **Build.** A new village starts with 100 Löyly. Select Old Rusty Electric in the Sauna Shop and place it on the Village Map.
2. **Recruit.** Claim a candidate from the Public Sauna. Drag the worker from the Yard into a hot seat.
3. **Produce.** Set a target temperature. The sauna heats or cools toward it at its own rate. Throwing water produces an immediate burst of Löyly followed by steam. It leaves the temperature unchanged.
4. **Manage risk.** Watch stamina and health. The starter sauna has no cooling seat until you upgrade its porch. A cooling seat restores stamina and health. The Yard provides no recovery.
5. **Reinvest.** Spend Löyly on buildings and upgrades. Workers earn Sisu for the village when they die. Spend it to refresh the draft board or improve future recruits.

## 2. Workers

[Worker stats and traits](entities/ukko.md) determine how much a worker contributes and how long they can stay in the heat.

| Stat | Gameplay effect |
| --- | --- |
| Health | Max health caps HP. A worker dies when current HP reaches zero. |
| Age and life expectancy | Each tick advances age by one month. Natural death becomes possible after 80% of life expectancy and is guaranteed at 110%, even at full health. |
| Heat resistance | Each 10 percentage points raises the heat damage threshold by 10°C above the 70°C baseline. Resistance also reduces damage above the threshold. |
| Stamina | Hot seats drain stamina at 50°C and above. At zero stamina, the worker faints, stops producing Löyly and takes double heat damage. |
| Wisdom | Each point adds 3% of base personal production. Workers gain one Wisdom every ten years. |
| Social | The effective average among active workers affects the whole sauna’s production. |
| Rarity | Rarity affects starting stats, the number of draft trait draws and the Sisu reward at death. |

For example, a worker with 20% total heat resistance starts taking heat damage **above 90°C**. At 100°C, their base damage is 1.6 HP per tick before fainting or age modifiers. See the [heat and aging formulas](systems/math-logic.md).

## 3. Public Sauna and heirs

The Public Sauna starts with three Volunteer candidates. Claiming one leaves the others available. Selecting a [draft tier](systems/draft-system.md#draft-tiers) replaces the board with three new candidates. The first three Volunteer refreshes are free. Further Volunteer refreshes and all Hero, Legend and Grandmaster refreshes cost Sisu.

Draft Prestige affects future rolls. Each level adds 25% of the unprestiged value to maximum HP and heat resistance. From level I onward, each candidate has a 10% chance to be an Akka. Buying prestige leaves the current board intact.

The [Heritage Hut](entities/special-buildings.md) lets an Ukko and an Akka produce an heir. Each distinct parental trait has a 50% chance of passing to the heir, who can inherit traits from both draft pools. Breeding locks both parents in the hut until death.

## 4. Village and saunas

Choose a blueprint and place its entire footprint on free cells. The Village Map starts at 12 × 6 cells. Spending Maine expands it by two columns at a time, up to 30 × 6.

The seven [regular sauna blueprints](entities/saunas.md) differ in capacity, temperature range, heating speed and recovery rates. The temperature caps below are for level 1 before Henki upgrades. The last column shows capacity before and after all bench upgrades.

| Blueprint | Type | Base temperature cap | Hot seats |
| --- | --- | ---: | ---: |
| Old Rusty Electric | Electric | 60°C | 2 → 3 |
| Modern Electric | Electric | 80°C | 3 → 5 |
| Classic Wood-Fired | Wood | 100°C | 3 → 5 |
| Premium Wood-Fired | Wood | 110°C | 4 → 7 |
| Grand Lodge | Wood | 130°C | 5 → 10 |
| Traditional Savu | Smoke | 120°C | 6 → 12 |
| Compact Barrel | Barrel | 140°C | 1 → 2 |

Wood-fired saunas require no fuel management. Traditional Savu heats at 0.4°C per second. IronLungs prevents heat damage in Smoke saunas, while stamina drain and aging still apply.

### Upgrades and automation

Bench and porch upgrades add hot and cooling seats. Premium Stones increase steam production per second. Log Insulation extends steam duration. Each sauna can purchase and toggle two automation upgrades.

- **Auto-Bucket** throws water when the cooldown has elapsed and a worker is active in a hot seat.
- **Auto-Rest** moves eligible workers to free cooling seats at or below the stamina threshold (1–100 points, default 10). Stubborn workers must faint first. A worker with full stamina can return to a free hot seat.

## 5. Progression

| Resource | How the village earns it | What it does |
| --- | --- | --- |
| Löyly | Water throws and steam | Pays for buildings and upgrades. Each sauna also tracks lifetime production for leveling. |
| [Sisu](systems/prestige-sisu.md) | Worker deaths and Soul-Bearer deliveries | Pays for draft refreshes and Draft Prestige. |
| Maine | Workers serving in the Spa | Increases village Löyly payouts while held. Spending it expands the map. |
| Henki | The Spirit Uuni processes deceased workers | Pays for tier upgrades that raise regular sauna temperature limits and increase new sauna prices. |

### Ideas outside current gameplay

- [Consumables and Auto-Drink](entities/items.md), a Force-Stay toggle and special terrain such as lake-side or snow-field lots are unimplemented ideas. See also [possible cooling locations](systems/cool-off.md#tentative-future-ideas).
- [Public Sauna upgrades](systems/prestige-sisu.md#public-sauna-upgrades) could let players unlock bonuses with Sisu and toggle them before each roll. The [earlier Sisu Tree](systems/prestige-sisu.md#earlier-sisu-tree-ideas) and [Heroic Sit](systems/prestige-sisu.md#heroic-sit) are also tentative.

## 6. Technical architecture

Vite builds the React and TypeScript frontend. React components render the village, workers and sauna visuals. Tailwind CSS styles the interface. Zustand holds shared game state, and `@dnd-kit/core` handles [drag and drop](technical/dnd-architecture.md).

| Area | Entry points |
| --- | --- |
| Interface | [App.tsx](../frontend/src/App.tsx) arranges the selected building, roster, Village Map and Commerce Hub. [SaunaCard.tsx](../frontend/src/components/SaunaCard.tsx) renders the selected building. [PublicSauna.tsx](../frontend/src/components/PublicSauna.tsx) presents the draft board. |
| State and saves | [useGameStore.ts](../frontend/src/store/useGameStore.ts) defines `GameState`, player actions and local storage persistence. |
| Simulation | While unpaused, `App` schedules the store’s `tick()` once per second. [tickEngine.ts](../frontend/src/engine/tickEngine.ts) advances the simulation. Manual and automatic throws share the production logic in [calculations.ts](../frontend/src/engine/calculations.ts). |
| Data definitions | [game.ts](../frontend/src/types/game.ts) defines workers and buildings. [saunaBlueprints.ts](../frontend/src/types/saunaBlueprints.ts) defines the building catalogs and starting values. |

See the [data model guide](technical/data-models.md) for field meanings and [state management](technical/state-management.md) for tick order, wall-clock timers, pause behavior and save loading.
