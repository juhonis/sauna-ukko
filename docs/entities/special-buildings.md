## 1. The Spa (Kylpylä)
**Type:** Life-focused Commercial Building
**Cost:** 50,000 Löyly | **Size:** 3x3 Grid

The Spa does not generate Löyly. Instead, it generates **Maine (Reputation)**.

### A. Generation Logic
*   **The Hot Seats (4 Slots):**
    *   **Maine Generation:** Each Ukko generates `Social_Stat / 10` Maine per tick.
    *   **Health Drain:** Ukkos in these slots lose **2 HP per tick** (ignoring heat resistance).
    *   **Auto-Eject:** When an Ukko hits **10 HP**, they are automatically moved to the Spa's internal **Cooling Bench**.
*   **The Cooling Bench (4 Slots):**
    *   **Recovery:** A fixed **5-second global timer**. 
    *   **Result:** After 5 seconds, the Ukko’s `currentHealth` is restored to **100%** and moved back to Hot Slot.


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
*   **Action:** Dead Ukkos must be dragged and dropped onto the Spirit Uuni.
*   **Rewards:**
    *   **Sisu:** Standard Sisu reward is granted upon dropping.
    *   **Henki:** Grants **+1 Henki (Spirit)** point per Ukko processed.
*   **Cleanup:** The Ukko is removed from the game and added to the `buriedUkkos` history.

---

## 3. The Henki Altar (Henkialttari)
**Type:** Global Blueprint Ascension
**Interaction:** Menu within the Commerce Hub (Q4)

The Henki Altar uses the souls processed in the Uuni to permanently empower your village's technology.

### A. Ascension Tiers
**Cost:** 500 Henki per Tier.
**Effect:** Applies to **all** standard sauna blueprints simultaneously.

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
**Cost:** 1000000 Löyly | **Size:** 1x2 Grid

This building automates the transition of souls from the village to the **Spirit Forge**. It is the ultimate late-game convenience building.

### A. The Automation Mechanic
*   **The Pilot Seat (1 Slot):** 
    *   Requires one living Ukko (The "Bearer") to be assigned.
    *   **Safe Work:** The Bearer takes **0 Damage** and loses **0 Stamina** while working. It is a peaceful, meditative role.
    *   **The Action:** Every **5 seconds**, the Bearer automatically "processes" one dead Ukko from anywhere in the village.
    *   **Processing Effect:** This counts as if the player manually dragged the body to the **Spirit Forge** (Grants normal Sisu reward + 1 Henki).

### B. The Bearer's Honor (Bonus Sisu)
The Bearer adds their own wisdom to the ritual, squeezing more spirit out of every soul processed.

*   **Bearer Bonus:** Every time a soul is automated, the player receives a flat **+5 Sisu** bonus.
*   **Wisdom Multiplier:** The Pilot's **Wisdom stat** multiplies this specific +5 bonus.
    *   *Formula:* `Extra_Sisu = 5 * (1 + (Bearer_Wisdom * 0.1))`
*   **Example:**
    *   If the Bearer has **Wisdom 0**: +5 Sisu per soul.
    *   If the Bearer has **Wisdom 10** (Elder): +10 Sisu per soul.
    *   If the Bearer has **Wisdom 20** (Legendary Heir): +15 Sisu per soul.

---

# Why these systems work together:

1.  **The Social Stat finally matters:** Previously, Social was just a small bonus. Now, it is the engine for **Maine**, which is the only way to get a bigger grid and a global Löyly multiplier.
2.  **The "Drag to Claim" Mechanic:** By making the Spirit Uuni mandatory, you add a "Physical Task" to the graveyard management. It feels more intentional to "uuni" a spirit than to just click a "Bury" button.
3.  **Grid Strategy:** The village map starts small (12x6). You will quickly run out of room. This makes the **Maine** expansion feel like a huge relief and a powerful reward.
4.  **Long-Term Goals:** Ascension (Henki) and Expansion (Maine) provide goals that will take days or weeks to achieve, keeping the "Number Get Higher" loop fresh.

---

### Technical Implementation Note:

*   **Village map dimensions:** The store saves the width in `villageGridCols`. The height stays fixed at `VILLAGE_MAP_CONFIG.ROWS` (6).
*   **Building placement:** The preview and both purchase actions check the full building footprint against the current map size and occupied cells. Standard saunas and special buildings can use all unlocked columns, including column 30 at maximum expansion.
*   **The 1,000°C Check:** The Spirit Uuni doesn't need a slider. Its temperature is hardcoded. When an Ukko is dropped there, if `ukko.status === 'dead'`, it triggers the `removeUkko` logic but adds the `Henki` bonus.