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
1.  **Market Reach (Passive):** Every 1 point of Maine currently held increases **Total Löyly Generation** by **+0.1%** (Global Multiplier).
2.  **Building Permits:** Permanently expand the village grid by **+5 Columns**. 
    *   *Cost:* 1,000 Maine (Scales exponentially: 1k $\rightarrow$ 10k $\rightarrow$ 100k).
3.  BIG maybe (**Sauna Advertising:** Permanently reduces the Sisu cost of all Public Sauna drafts by 10%.)

---

## 2. The Spirit Forge (Henkipaja)
**Type:** The Soul Processor
**Cost:** 0 löyly | can only have one | **Size:** 2x2 Grid

The Spirit Forge replaces the "Bury" button. It is a mystical furnace burning at a constant **1,000°C**.

### A. The Forging Ritual
*   **Action:** Dead Ukkos must be dragged and dropped onto the Spirit Forge.
*   **Rewards:**
    *   **Sisu:** Standard Sisu reward is granted upon dropping.
    *   **Henki:** Grants **+1 Henki (Spirit)** point per Ukko processed.
*   **Cleanup:** The Ukko is removed from the game and added to the `buriedUkkos` history.

---

## 3. The Henki Altar (Henkialttari)
**Type:** Global Blueprint Ascension
**Interaction:** Menu within the Commerce Hub (Q4)

The Henki Altar uses the souls processed in the Forge to permanently empower your village's technology.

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
**Cost:** high TBD, Sisu | **Size:** 2x2 Grid

*   **Slots:** 1 Male + 1 Female.
*   **Mechanic:** Parents are locked until death; they produce 1 Heir with inherited/boosted stats and mixed trait pools.

---

## 4. The Maine Office (Village Logistics)
**Interaction:** Tab within the Commerce Hub (Q4)

Maine represents your village's reach. Spending it expands your physical and economic footprint.

### A. Spendable Upgrades
1.  **Land Expansion:** +5 Columns to the Village Map.
    *   *Cost:* 1,000 Maine (Increases by 10x per use).
2.  **Market Reach (Passive):** Every 1 point of Maine currently in your bank provides a **+0.1% Global Löyly Multiplier**.
    *   *Note:* Spending Maine reduces your multiplier, creating a choice between expansion and current production speed.
3.  **Massage Therapy:** Reduces the Spa's Health Drain from 2 HP/tick to 1 HP/tick.
    *   *Cost:* 5,000 Maine.

---

# Why these systems work together:

1.  **The Social Stat finally matters:** Previously, Social was just a small bonus. Now, it is the engine for **Maine**, which is the only way to get a bigger grid and a global Löyly multiplier.
2.  **The "Drag to Claim" Mechanic:** By making the Spirit Forge mandatory, you add a "Physical Task" to the graveyard management. It feels more intentional to "forge" a spirit than to just click a "Bury" button.
3.  **Grid Strategy:** The village map starts small (12x6). You will quickly run out of room. This makes the **Maine** expansion feel like a huge relief and a powerful reward.
4.  **Long-Term Goals:** Ascension (Henki) and Expansion (Maine) provide goals that will take days or weeks to achieve, keeping the "Number Get Higher" loop fresh.

---

### Technical Implementation Note:

*   **Village Map Expansion:** In `useGameStore.ts`, the `VILLAGE_MAP_CONFIG` should be moved from a constant to a piece of **State** so that the columns can be increased dynamically.
*   **The 1,000°C Check:** The Spirit Forge doesn't need a slider. Its temperature is hardcoded. When an Ukko is dropped there, if `ukko.status === 'dead'`, it triggers the `removeUkko` logic but adds the `Henki` bonus.