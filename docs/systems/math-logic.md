# Formulas for Heat vs. Löyly vs. Damage

**A. Heat Generation Formula (Draft)** 
When a player (or auto-clicker) "throws water":  
Temperature Increase = (5 * Bucket_Level) / Sauna_Size  
Note: Smaller saunas heat up faster!

**B. Löyly Production Formula**  
Löyly_Per_Tick = (Current_Temperature * 0.1) * (Sum_of_Ukko_Multipliers)  
Note: If it's 80°C and you have 2 Ukkos with 1.0 multiplier, you get 16 Löyly per tick.

**C. Damage/Death Logic**

- **Safe Zone:** Below 70°C (No damage).
    
- **Danger Zone:** 71°C to 100°C (Lose Current_Temp * 0.01 health per tick).
    
- **Deadly Zone:** 101°C+ (Lose Current_Temp * 0.05 health per tick).
    
- **Mitigation:** Final_Damage = Raw_Damage * (1 - Ukko_Heat_Resist).


**A. The Aging Factor (**

        **`AfAf​`**
      

**):**  

        `Af=AgeInTicksLifeExpectancyAf​=LifeExpectancyAgeInTicks​`
      

**B. The Heatstroke Risk:**  
As an Ukko gets older, their heart gets weaker.

- If
    
            `Af>1.0Af​>1.0`
          
    
    (Past life expectancy), the Ukko takes **double damage** from Heat.
    
- If
    
            `Af>1.15Af​>1.15`
          
    
    , the Ukko dies instantly (Natural causes).
    
- **Heatstroke Trigger:** If
    
            `CurrentHealth<(MaxHealth∗0.2)CurrentHealth<(MaxHealth∗0.2)`
          
    
    and
    
            `Af>0.8Af​>0.8`
          
    
    , there is a random % chance every tick to die instantly from "Löyly Shock."
    

**C. The Sisu Sacrifice (Prestige):**  
Legendary Ukkos have a high SisuMultiplier.

- **Old Age Death:** Grants
    
            `100%100%`
          
    
    of calculated Sisu.
    
- **Heatstroke/Sauna Death:** Grants
    
            `200%200%`
          
    
    of calculated Sisu (The "Glorious Sacrifice" bonus).
    
- Strategy: You want your Legendary Ukkos to produce as much Löyly as possible, then cook them in a Smoke Sauna right before they hit their 1.15 age limit to maximize Sisu.