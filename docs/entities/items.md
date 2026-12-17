# Consumables and alcohol

## Current game

Players cannot buy or use consumables. There is no playable Item Shop, inventory or Auto-Drink toggle.

New male drafts use [an empty draw](../systems/draft-system.md#male-ukko-trait-weights) in place of HeavyDrinker. Workers and draft candidates from older saves can still have it, and heirs can inherit it. It has no stamina penalty.

The game retains alcohol data for compatibility. Drafted workers have `alcoholTolerance` based on rarity (50, 60, 75 or 125). Heirs inherit one parent's value. The draft and roster hide this stat. Drunkenness starts at zero and decreases by one per tick to a minimum of zero. No item increases it, and exceeding tolerance does not cause fainting.

## Tentative ideas

These proposals have no implementation commitment.

- Beer could add 3 Social and 15 drunkenness. Vodka could add 20 percentage points of heat resistance and 40 drunkenness.
- Exceeding tolerance could cause fainting until sober. Auto-Drink could trigger below a heat resistance threshold.
- HeavyDrinker could require a drink every 12 ticks to avoid a 50% stamina penalty. Its former draft weight was 15.
- Sausages and oils are other possible consumables.

The proposed [Saunakalja draft upgrade](../systems/prestige-sisu.md#public-sauna-upgrades) would apply to a new roll at the Public Sauna. It is a separate idea from giving drinks to individual workers.
