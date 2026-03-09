# SAUNA-UKKO: Math & Logic Documentation

This document defines the formulas for heat management, Löyly generation, and Ukko health.

## 1. Heat & Löyly Generation
Löyly is generated **only** when water is thrown onto the rocks.

*   **Trigger:** Manual Click (5-second cooldown).
*   **Heat Multiplier ($H_m$):** `Current_Temperature / 50`
*   **Active Ukko Count ($U_a$):** Number of Ukkos in the sauna that are **NOT** fainted.
*   **Generation Sequence:**
    1.  **Instant Burst:** `3 * Hm * Ua`
    2.  **Next 3 Seconds (Ticks):** `1 * Hm * Ua` per second.

*Note: If no active Ukkos are in the sauna, water produces 0 Löyly.*

## 2. Ukko Vitality (Stamina & Aging)
*   **Stamina Drain:** -1 per tick while in a Sauna (regardless of temperature).
*   **Stamina Recovery:** +5 per tick while in a Cooling Zone (e.g., Lake, Shower).
*   **Fainted State:** Triggered when `Stamina <= 0`. 
    *   Fainted Ukkos are **Ineffective** (don't contribute to Löyly).
    *   Fainted Ukkos are **Vulnerable** (take 2x Heat Damage).
*   **The Aging Factor ($A_f$):** `AgeInTicks / LifeExpectancy`.
    *   **Over-age:** If $A_f > 1.0$, Ukko takes **double damage** from Heat.
    *   **Maximum Limit:** If $A_f > 1.15$, the Ukko dies instantly of natural causes.

## 3. Damage & Death Logic
*   **Heat Threshold:** Damage starts at > 70°C.
*   **Base Tick Damage:** `(CurrentHeat * 0.02) * (1 - Ukko_HeatResist)`
*   **Damage Multipliers:**
    *   $A_f > 1.0$: Damage x2.
    *   Status = Fainted: Damage x2.
    *   *Stacked:* A fainted, over-age Ukko takes 4x damage.
*   **Heatstroke Risk:** 
    *   If `CurrentHealth < 20%` AND $A_f > 0.8$, there is a 5% chance per tick of instant "Löyly Shock" death.