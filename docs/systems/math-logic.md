# SAUNA-UKKO: Math & Logic Documentation

This document defines the formulas for heat management, Löyly generation, and Ukko health.

## 1. Heat & Löyly Generation
Manual and automatic water throws generate an instant burst and start steam production. The [sauna formulas](../entities/saunas.md#löyly-generation-formula) include temperature, active workers, upgrades and social modifiers.

- Log Insulation gives `1.5 + 0.5 × insulationLevel` seconds of steam per throw.
- Each tick pays for up to one second of steam, including fractional seconds.
- Throwing again pays the remaining seconds at the current steam rate and resets the timer.

*Note: If no active Ukkos are in the sauna, water produces 0 Löyly.*

## 2. Ukko Vitality (Stamina & Aging)
*   **Stamina Drain:** Hot seats drain no stamina below **50°C**. At **50°C or above**, the base drain is **1 stamina per tick**. The game uses the sauna’s current temperature. Each active HeatKeeper in the same sauna reduces the base drain by 20%, up to 80% (0.2 stamina per tick).
*   **Stamina Recovery:** Each sauna’s cooling slots use its blueprint’s stamina recovery rate. See [Cooling and fainting](cool-off.md) for current options and tentative ideas.
*   **Fainted State:** Triggered when `Stamina <= 0`. 
    *   Fainted Ukkos are **Ineffective** (don't contribute to Löyly).
    *   Fainted Ukkos are **Vulnerable** (take 2x Heat Damage).
*   **Aging factor ($A_f$)** = `ageInTicks / (lifeExpectancy * 12)`. Each tick represents one month, and life expectancy is measured in years.
    *   **Heat damage** doubles if $A_f > 1.0$ at the start of the tick.
    *   **Natural death** is checked after age advances by one month, provided the worker still has HP. The chance is zero through 80% of life expectancy. Above 80% and below 110%, the probability per tick is `(ageFactor - 0.8) * 0.05`. For example, at 90% the chance is 0.5% per tick.
    *   **Maximum lifespan** is reached on the first tick when $A_f \ge 1.1$ (**110%** of life expectancy). Death from old age is then guaranteed.

## 3. Damage & Death Logic
*   **Heat Threshold:** Damage starts at > 70°C.
*   **Base Tick Damage:** `(CurrentHeat * 0.02) * max(0, 1 - totalHeatResist)`, including the HeatLover bonus in `totalHeatResist`
*   **Damage Multipliers:**
    *   $A_f > 1.0$: Damage x2.
    *   Status = Fainted: Damage x2.
    *   *Stacked:* A fainted, over-age Ukko takes 4x damage.
*   **Heatstroke Risk:** 
    *   If `CurrentHealth < 20%` AND $A_f > 0.8$, there is a 5% chance per tick of instant "Löyly Shock" death.