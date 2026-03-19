// Sisu Calculator Test Script
// Run with: npx ts-node src/engine/sisuCalculator.test.ts
// Or: node (after compiling)

// ============================================
// CONFIGURE THESE VARIABLES TO TEST
// ============================================

const TEST_CONFIG = {
  // Base calculation
  totalLoylyGenerated: 1000,

  // Age at death in YEARS
  age: 100,

  // Life expectancy in YEARS (typically 60-80) - NOT USED IN NEW FORMULA
  lifeExpectancy: 70,

  // Rarity affects multiplier: Common=1, Rare=2, Epic=5, Legendary=20
  rarity: 'Common',

  // Cause of death: 'heat' or 'age'
  causeOfDeath: 'age',

  trait: 'SisuSpirit'
};

// ============================================
// CALCULATION LOGIC (copied from calculations.ts)
// ============================================

const rarityMultipliers: Record<string, number> = {
  Common: 1,
  Rare: 2,
  Epic: 5,
  Legendary: 20,
};

function calculateSisuReward(
  totalLoylyGenerated: number,
  age: number,
  rarity: string,
  causeOfDeath: string, trait: string
): { ageMult: number; finalSisu: number; ageFactor: number } {
  // === NEW AGE FACTOR FORMULA ===
  // Age 40 and under: ageFactor = 1.0
  // Age > 40: ageFactor = 1.0 + ((age - 40) * 0.02)
  let ageFactor: number;
  if (age <= 40) {
    ageFactor = 1.0;
  } else {
    ageFactor = 1.0 + ((age - 40) * 0.02);
  }
  const ageMult = ageFactor;

  // Heat Multiplier
  const heatMult = causeOfDeath === 'heat' ? 1.5 : 1.0;

  const baseSisu = Math.floor(totalLoylyGenerated / 100);
  let finalSisu = Math.floor(
    baseSisu * rarityMultipliers[rarity] * ageMult * heatMult
  );

  if (trait === "SisuSpirit") {
    finalSisu = finalSisu*1.5
  }

  return { ageMult, finalSisu: Math.max(1, finalSisu), ageFactor };
}

// ============================================
// TEST RUNNER
// ============================================

function runTest() {
  const cfg = TEST_CONFIG;

  // === OLD FORMULA (for comparison) ===
  const ageInTicks = cfg.age * 12;
  const maxTicks = cfg.lifeExpectancy * 12;
  const oldAgeFactor = ageInTicks / maxTicks;
  let oldAgeMult: number;
  if (oldAgeFactor >= 1.0) oldAgeMult = 2.0;
  else if (oldAgeFactor >= 0.8) oldAgeMult = 1.5;
  else if (oldAgeFactor >= 0.5) oldAgeMult = 1.0;
  else oldAgeMult = 0.5;

  // === NEW FORMULA ===
  const { ageMult, finalSisu, ageFactor } = calculateSisuReward(
    cfg.totalLoylyGenerated,
    cfg.age,
    cfg.rarity,
    cfg.causeOfDeath,
    cfg.trait
  );

  const heatMult = cfg.causeOfDeath === 'heat' ? 1.5 : 1.0;
  const baseSisu = Math.floor(cfg.totalLoylyGenerated / 100);

  // Print results
  console.log('\n╔══════════════════════════════════════════════════╗');
  console.log('║           SISU CALCULATOR TEST                   ║');
  console.log('╚══════════════════════════════════════════════════╝\n');

  console.log('┌─ INPUTS ─────────────────────────────────────────┐');
  console.log(`│ Total Löyly Generated: ${cfg.totalLoylyGenerated.toString().padEnd(20)}│`);
  console.log(`│ Age at Death: ${cfg.age} years${' '.repeat(22)}│`);
  console.log(`│ Life Expectancy: ${cfg.lifeExpectancy} years (for old formula)${' '.repeat(8)}│`);
  console.log(`│ Rarity: ${cfg.rarity}${' '.repeat(30)}│`);
  console.log(`│ Cause of Death: ${cfg.causeOfDeath}${' '.repeat(17)}│`);
  console.log('└─────────────────────────────────────────────────┘\n');

  console.log('┌─ OLD FORMULA ────────────────────────────────────┐');
  console.log(`│ Age Factor: ${oldAgeFactor.toFixed(3)} (${ageInTicks}/${maxTicks})${' '.repeat(10)}│`);
  console.log(`│   → Age Multiplier: ${oldAgeMult}x${' '.repeat(18)}│`);
  console.log(`│ OLD Final Sisu: ${Math.floor(baseSisu * rarityMultipliers[cfg.rarity] * oldAgeMult * heatMult)}${' '.repeat(14)}│`);
  console.log('└─────────────────────────────────────────────────┘\n');

  console.log('┌─ NEW FORMULA ────────────────────────────────────┐');
  console.log(`│ Age ${cfg.age} <= 40: ageFactor = 1.0`);
  console.log(`│ Age ${cfg.age} > 40: ageFactor = 1.0 + ((${cfg.age} - 40) * 0.02) = ${ageFactor.toFixed(2)}`);
  console.log(`│   → Age Multiplier: ${ageMult.toFixed(2)}x${' '.repeat(19)}│`);
  console.log(`│ Rarity Multiplier: ${rarityMultipliers[cfg.rarity]}x${' '.repeat(21)}│`);
  console.log(`│ Heat Multiplier: ${heatMult}x${' '.repeat(23)}│`);
  console.log(`│ Base Sisu: ${baseSisu} (${cfg.totalLoylyGenerated}/100)${' '.repeat(12)}│`);
  console.log('└─────────────────────────────────────────────────┘\n');

  console.log('┌─ RESULT ─────────────────────────────────────────┐');
  console.log(`│ Final Sisu: ${finalSisu}${' '.repeat(28)}│`);
  console.log(`│   = ${baseSisu} × ${rarityMultipliers[cfg.rarity]} × ${ageMult.toFixed(2)} × ${heatMult}${' '.repeat(5)}│`);
  console.log('└─────────────────────────────────────────────────┘\n');

  return finalSisu;
}

// Run tests
runTest();
