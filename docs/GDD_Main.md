# SAUNA-UKKO: Project Blueprint

## 1. The Core Game Loop
1.  **Draft:** Get a Sauna-Ukko from the Public Sauna.
2.  **Heat:** Assign an Ukko to a sauna and set the target temperature with the slider. The sauna heats or cools toward that target at its own rate. Throwing water generates Löyly without changing the temperature.
3.  **Manage:** Balance Heat vs. Health. Use Items (Beer/Sausage) or Cool-off (Ice bath) to keep them alive.
4.  **Produce:** Higher heat + More Ukkos = Massive Löyly generation.
5.  **Prestige:** Earn **Sisu** when a worker dies.
6.  **Empower:** Spend Sisu on Public Sauna refreshes and Draft Prestige.

---

## 2. Entity: The Sauna-Ukko
Each Ukko is a unique object with generated stats.

| Stat | Description | Effect |
| :--- | :--- | :--- |
| **Max Health** | Life expectancy | Total time the Ukko can exist. |
| **Heat Resistance** | Pain tolerance | Reduces the "Health damage" taken from high temperatures. |
| **Stamina** | "Steam Capacity" | How long they can stay in the sauna before *needing* to cool off. |
| **Thirst/Hunger** | Buff Capacity | Higher "Alcoholism" allows more beer buffs before getting "Sick." |
| **Sisu Multiplier** | Prestige factor | Rare Ukkos generate more Sisu upon death. |

**Automation Toggles (Unlockable):**
*   *Auto-Drink:* Consumes alcohol when Heat Resistance drops below X%.
*   *Auto-Rest:* Moves eligible Ukkos to a free cooling slot at or below the sauna’s stamina threshold (1–100 points, default 10).
*   *Force-Stay:* Keeps them in the heat even if they are dying (High risk/High reward).

---

## 3. Entity: The Public Sauna (Draft System)
The Public Sauna starts with three Volunteer candidates. Recruiting one leaves the others available. The board only refreshes when you select a [draft tier](systems/draft-system.md#draft-tiers).

Choose Volunteer, Hero, Legend, or Grandmaster to replace the entire board with three new candidates. Your first three Volunteer refreshes are free. All other refreshes cost **Sisu**.

---

## 4. Entity: Saunas & Zones
The game world is divided into "Lots." You buy a Lot and build a Sauna on it.

| Sauna Type | Base Heat Cap | Special Perk |
| :--- | :--- | :--- |
| **Electric** | Low | Very stable, low death risk. |
| **Wood-Burn** | Medium | Higher Löyly, requires "Firewood" management. |
| **Smoke (Savusauna)** | 120°C | Up to 12 workers, slow heating and slow stamina recovery. IronLungs prevents heat damage here. |
| **Barrel** | Small | Fits 1 Ukko, but massive buffs for that one Ukko. |

**Tentative map ideas (unavailable in the game)**

*   **Lake-side:** Could speed up stamina recovery.
*   **Snow-field:** Could lower starting temperatures and make saunas harder to heat. A Sisu bonus from [Avanto](systems/cool-off.md#tentative-future-ideas) is another possibility.

---

## 5. The "Sisu" Prestige System
Workers earn [Sisu](systems/prestige-sisu.md) for the village on death. The Soul-Bearer also earns a delivery bonus. Players spend Sisu on draft refreshes and Draft Prestige. Both the balance and prestige levels survive worker deaths and reloads. A hard reset clears the save.

One [tentative Public Sauna design](systems/prestige-sisu.md#public-sauna-upgrades) would let players unlock upgrades with Sisu and toggle them before each draft. The [earlier Sisu Tree](systems/prestige-sisu.md#earlier-sisu-tree-ideas) and [Heroic Sit](systems/prestige-sisu.md#heroic-sit) are also unimplemented ideas.

---

## 6. Technical Architecture (React + Phaser)

To keep this manageable, we will separate the "Logic" from the "Visuals."

1.  **The State (React/Zustand):**
    *   This holds the "Truth." `loylyCount: 500`, `ukkos: [...]`, `inventory: [...]`.
    *   A `useEffect` hook runs a "Game Tick" (e.g., every 100ms) to calculate heat damage and löyly production.

2.  **The View (Phaser):**
    *   Phaser listens to the React State.
    *   If `ukko[0].status == 'in_sauna'`, Phaser plays the "Sitting in Steam" animation at the correct coordinates.
    *   Phaser handles the "Juice": Steam particles, screen shake when it gets too hot, and Ukkos turning red.

3.  **The UI (React):**
    *   The buttons for "Buy Beer," "Upgrade Sauna," and the "Public Sauna" draft board.


4.  **Structure:**
```bash
src/
├── engine/                # Logic (The "Brain")
│   ├── useGameLoop.ts     # The main setInterval / requestAnimationFrame
│   ├── calculations.ts    # Math for Heat, Löyly, and Death
│   └── store.ts           # Zustand GameState
├── components/            # UI (React)
│   ├── PublicSauna.tsx    # The Draft Board
│   ├── SaunaView.tsx      # Stats for current Saunas
│   └── HUD.tsx            # Currencies and Top Bar
├── phaser/                # Visuals (The "Body")
│   ├── SaunaScene.ts      # Rendering the Ukkos and Steam
│   └── sprites/           # Pixel art assets
└── types/
    └── game.d.ts          # Our data models
```