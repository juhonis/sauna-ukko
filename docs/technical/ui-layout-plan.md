## 1. Visual Wireframe

```text
__________________________________________________________________________________
| [B] | [HUD] Löyly: 1,200 | Sisu: 45 | [Global Village Stats]                   |
| [U] |--------------------------------------------------------------------------|
| [Y] |                         |                                                |
|     |  (Q1) SELECTED SAUNA    |  (Q3) UKKO ROSTER (Tracking)                   |
| [S] |  - Big Detailed View    |  - Filterable/Sortable List                    |
| [A] |  - D&D Target Slots     |  - Status: [Heat | Stamina | Age]              |
| [U] |  - Upgrade/Stats Tabs   |                                                |
| [N] |                         |                                                |
| [A] |-------------------------|------------------------------------------------|
| [S] |                         |                                                |
|     |  (Q2) THE VILLAGE MAP   |  (Q4) COMMERCE HUB                             |
| [!] |  - Sauna Mini-Grid      |  - Tab 1: Public Sauna (Draft)                 |
|     |  - The Yard (D&D Source)|  - Item Shop (tentative)                       |
|     |                         |  - Draft Prestige in the Public Sauna          |
|_____|_________________________|________________________________________________|
```

## 2. Quadrant Definitions

### [Sidebar] The Construction Zone
A vertical strip on the far left.
*   **Icons:** Show available sauna blueprints (Tent, Electric, Wood, etc.).
*   **Tooltips:** Hovering shows cost and "Tier" requirements.
*   **Action:** Click to buy (if you have enough Löyly). The new sauna appears in the Q2 Grid.

### (Q1) Top-Left: Detailed Focus (Selection View)
The primary area for interaction.
*   **Active Slot:** If no sauna is selected, displays a **"How to Sauna" Tutorial** (Throw water -> Move Ukkos -> Gain Sisu).
*   **Focus Mode:** Shows a high-detail view of the selected sauna.
    *   **Hot Area:** Large slots for Ukkos.
    *   **Cooling Porch:** Slots for recovering Ukkos.
    *   **Automation:** Toggle for Auto-Bucket (if purchased).
    *   **Upgrades:** A sub-tab within this area to buy structural expansions (slots, insulation).

### (Q2) Bottom-Left: The Village Grid & Yard
The logistical heart.
*   **The Yard:** A dedicated zone (D&D Source) where all Ukkos not currently in a sauna hang out. This is where "Cooling Off" happens if the sauna doesn't have a porch.
*   **Sauna Mini-Grid:** Small cards for all owned saunas.
    *   **Quick Action:** Each card has a small "Bucket" icon. Clicking it triggers `throwWater` for that sauna without needing to select it first.
    *   **Status Indicators:** Small progress bars for average Heat and Occupancy.
    *   **Selection:** Clicking a mini-card makes it the focus in Q1.

### (Q3) Top-Right: Ukko Roster (Tracking Only)
A "Read-Only" list for data nerds.
*   **Sorting:** Sort by Rarity, Sisu Value, Health (ascending to find dying ones), or Age.
*   **Function:** Helps you track your 50+ Ukkos without hunting through the map. Drag-and-drop is **disabled** here to prevent clutter; use the Yard for movement.

### (Q4) Bottom-Right: Commerce Hub
Where progression happens.
*   **Draft Board:** The 3-card layout for recruiting.
*   **Item Shop:** A [tentative concept](../entities/items.md) with no playable tab.
*   **Draft Prestige** is available in the Public Sauna. [Per-roll upgrade toggles](../systems/prestige-sisu.md#public-sauna-upgrades) are a possible future addition. There is no playable Sisu Tree tab.

---

## 3. Drag-and-Drop (D&D) Interaction Rules

The D&D system is the bridge between the **Yard (Q2)** and the **Sauna View (Q1)**.

1.  **From Yard (Q2) to Sauna (Q1):** Drag an Ukko icon from the Yard and drop it into a **Hot Slot** (in_sauna) or **Cooling Slot** (cooling_off).
2.  **From Sauna (Q1) to Yard (Q2):** Drag an Ukko from their slot back to the Yard area to remove them from that sauna entirely.
3.  **Internal Movement (Q1):** Drag an Ukko from a **Hot Slot** to a **Cooling Slot** (within the same sauna) to initiate recovery.
4.  **Restrictions:**
    *   Cannot drag to a full slot.
    *   Cannot drag a `Dead` Ukko (they must be buried/claimed first).
    *   Dragging `Fainted` Ukkos is allowed (and encouraged!).

---

## 4. Visual Language & Feedback

*   **Heat Glow:** As temperature rises, the background of Q1 and the Mini-Card in Q2 should glow with an orange/red pulse.
*   **Steam Burst:** Throwing water should create a particle effect (using Phaser later) that covers Q1 and the specific mini-card in Q2.
*   **Drag Feedback:** When dragging an Ukko, valid slots in Q1 should highlight in **Green**. Full slots should highlight in **Red**.

---

## 5. Implementation Strategy (Technical)

*   **D&D Library:** I recommend **`dnd-kit`** or **`react-beautiful-dnd`**. `dnd-kit` is generally better for "grid-to-grid" layouts.
*   **State Updates:** On `onDragEnd`, we will trigger the existing `updateUkko` action:
    ```typescript
    updateUkko(ukkoId, { 
        status: destinationType, // 'in_sauna' | 'cooling_off' | 'idle'
        locationId: destinationSaunaId 
    });
    ```