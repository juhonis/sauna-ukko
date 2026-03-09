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