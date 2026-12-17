## 1. The Spa (Kylpylä)
**Type:** Life-focused Commercial Building
**Cost:** 50,000 Löyly | **Size:** 3x3 Grid

The Spa does not generate Löyly. Instead, it generates **Maine (Reputation)**.

### A. Generation Logic
*   **Hot seats (4):** Each active worker generates `Social / 10` Maine per tick. Each active SocialMist worker adds 0.1 Maine per active worker, including themselves. Workers then lose 2 HP, or 1 HP with Massage Therapy, regardless of heat resistance.
*   **Waiting at 10 HP:** Workers move to a free cooling seat. If the bench is full, they wait in their hot seats and retry every tick. Waiting workers take no Spa damage and contribute no Maine or SocialMist bonus. Normal aging continues.
*   **Cooling bench (4):** The first arrival starts a shared **5-second timer** immediately. Workers joining before the deadline share the remaining time. When the timer ends, everyone cooling recovers full health.
*   **Stamina:** Workers regain **5 stamina per tick** on the cooling bench, up to their maximum. The shared timer restores HP only. A worker who cools for two ticks gains 10 stamina before bonuses, even if the timer ends and they return to work. Workers who stay on the bench after recovering full HP continue to regain stamina.
*   **Recovery bonuses:** FastRecover increases the worker’s own recovery by 50%. Having at least one FaintGuardian in a Spa hot seat increases recovery for everyone on the bench by 50%. Either bonus gives **7.5 stamina per tick**. Together they multiply to give **11.25 stamina per tick**.
*   **Rotation:** Recovered workers swap with waiting workers or return to open hot seats. If neither is available, they stay ready on the bench. Workers who enter cooling during a swap start a fresh cycle.

### B. The Maine Shop (Village Office)
Maine is spent on global infrastructure:
1.  **Market Reach (Passive):** Each Maine held adds **0.01%** to village Löyly payouts. Holding 10,000 Maine doubles the payout.
2.  **Building Permits:** Each [land expansion](#a-spendable-upgrades) adds two columns to the village map.
3.  BIG maybe (**Sauna Advertising:** Permanently reduces the Sisu cost of all Public Sauna drafts by 10%.)

---

## 2. The Spirit Uuni (Henkipaja)
**Type:** The Soul Processor
**Cost:** 0 löyly | can only have one | **Size:** 2x2 Grid

The Spirit Uuni replaces the "Bury" button. It is a mystical furnace burning at a constant **1,000°C**.

### A. The Forging Ritual
1. **At death**, the game awards the Ukko’s standard Sisu reward immediately.
2. **To start forging**, drag the body to the Spirit Uuni or let the Soul-Bearer deliver it. The Uuni takes **5 seconds** to process a body.
3. **On completion**, the Uuni grants **+1 Henki** and moves the Ukko to the `buriedUkkos` history. Neither delivery nor forging awards the standard Sisu reward again.

---

## 3. The Henki Altar (Henkialttari)
**Type:** Global Blueprint Ascension
**Interaction:** Menu within the Commerce Hub (Q4)

The Henki Altar uses the souls processed in the Uuni to permanently empower your village's technology.

### A. Ascension Tiers
**Cost:** 500 Henki per Tier.
**Effect:** Each tier immediately raises both temperature limits by **50°C** for all existing and future standard saunas, including level 5 saunas. Special buildings are unaffected. Ascension preserves sauna levels and upgrades. If the target falls below the new minimum, it rises to that minimum. Actual heat changes at the sauna’s normal heating speed.

| Ascension Tier | Temp Bonus (Min/Max) | costs |
| :--- | :--- | :--- |
| **Tier 0** | +0°C | Starting costs |
| **Tier I** | **+50°C** | All Saunas and SaunaUpgrades cost *5 |
| **Tier II** | **+100°C** | All Saunas and SaunaUpgrades cost *10 |
| **Tier III** | **+150°C** | All Saunas and SaunaUpgrades cost *20 |

---

## 3. The Heritage Hut (Perintöpirtit)
**Type:** Lineage / Breeding Building
**Cost:** 200,000 Löyly | **Size:** 3×2 Grid

*   **Slots:** 1 male parent, 1 female parent and 1 reserved newborn slot.
*   **Breeding:** Assign both parents, then select **Breed Heir** to create one heir in the cooling slot. Creating the heir locks each parent in their slot until death.
*   **Next cycle:** Both parents must die before either parent slot accepts a new parent. Move the previous heir out before breeding again. See the [Heritage Hut process](ukko.md#the-heritage-hut-legacy-building).

---

## 4. The Maine Office (Village Logistics)
**Interaction:** Tab within the Commerce Hub (Q4)

Maine represents your village's reach. Spending it expands your physical and economic footprint.

### A. Spendable Upgrades
1.  **Land Expansion:** The village starts at 12 columns × 6 rows. Each expansion adds 2 columns. After 9 expansions the map reaches its maximum size of 30 × 6.
    *   The first expansion costs 1,000 Maine. Each subsequent expansion costs twice as much, up to 256,000 Maine for the ninth purchase (511,000 Maine total).
    *   The shop calculates purchases from the saved width using `(columns − 12) / 2`. At 30 columns, the shop displays **Fully Expanded** and disables purchases.
2.  **Market Reach (Passive):** The [Market Reach bonus](../systems/economy.md#4-maine-reputation--expansion) adds **0.01%** per Maine held to manual and automatic throws and steam production.
    *   *Note:* Spending Maine reduces your multiplier, creating a choice between expansion and current production speed.
3.  **Massage Therapy:** Reduces the Spa's Health Drain from 2 HP/tick to 1 HP/tick.
    *   *Cost:* 5,000 Maine.


## 5. Sielunkantajan Maja (The Soul-Bearer's Cabin)
**Type:** Automation & Sisu Optimization
**Cost:** 750,000 Löyly | **Size:** 1x2 Grid

The Soul-Bearer automates delivery of dead Ukkos to the **Spirit Uuni**.

### A. The Automation Mechanic
*   **The Pilot Seat (1 Slot):** 
    *   Requires one living Ukko (The "Bearer") to be assigned.
    *   **Safe Work:** The Bearer takes **0 Damage** and loses **0 Stamina** while working. It is a peaceful, meditative role.
    *   **Transport:** When the Uuni has a free hot slot, the Bearer can deliver one body every **5 seconds**. The Bearer earns a separate Sisu bonus immediately on delivery.
    *   **Delivery order:** The Bearer collects the first Ukko to die among those still waiting outside the Uuni. Bodies already inside the Uuni are skipped, including manual deliveries. Deaths on the same game tick follow roster order. Bodies from older saves without a recorded death tick go first, also in roster order.
    *   **Forging:** The Uuni then runs its own **5-second** processing timer and grants **+1 Henki**, just as it does for a manual delivery.

### B. The Bearer's Honor (Bonus Sisu)
The transport bonus starts at **5 Sisu**, scales with the Bearer's Wisdom and rounds down to a whole number.

`Extra_Sisu = floor(5 * (1 + Bearer_Wisdom * 0.1))`

For example, a Bearer with 0, 10 or 20 Wisdom earns 5, 10 or 15 Sisu per delivery, respectively.

---

# Why these systems work together:

1.  **The Social Stat finally matters:** Previously, Social was just a small bonus. Now, it is the engine for **Maine**, which is the only way to get a bigger grid and a global Löyly multiplier.
2.  **Soul processing:** Sisu is available for recruitment as soon as an Ukko dies. Earning Henki for ascension requires processing the body in the Spirit Uuni.
3.  **Grid Strategy:** The village map starts small (12x6). You will quickly run out of room. This makes the **Maine** expansion feel like a huge relief and a powerful reward.
4.  **Long-Term Goals:** Ascension (Henki) and Expansion (Maine) provide goals that will take days or weeks to achieve, keeping the "Number Get Higher" loop fresh.

---

### Technical Implementation Note:

*   **Village map dimensions:** The store saves the width in `villageGridCols`. The height stays fixed at `VILLAGE_MAP_CONFIG.ROWS` (6).
*   **Building placement:** The preview and both purchase actions check the full building footprint against the current map size and occupied cells. Standard saunas and special buildings can use all unlocked columns, including column 30 at maximum expansion.
*   **Spirit Uuni:** The temperature is fixed at 1,000°C. The game tick awards standard Sisu on death. After 5 seconds of processing, `SpiritUuniProcessor` calls `addHenki(1)` and `removeUkko` for each completed body that is still marked dead.