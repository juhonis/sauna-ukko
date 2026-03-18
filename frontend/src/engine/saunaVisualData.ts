// ─────────────────────────────────────────────────────────────────────────────
// Replaces hardcoded pixel arrays with a procedural generation system.
// Each sauna blueprint gets a SaunaVisual descriptor object.
// The SaunaBuilding component renders it at runtime.
// ─────────────────────────────────────────────────────────────────────────────

// ─── DESCRIPTOR TYPE ─────────────────────────────────────────────────────────




// ─── PALETTE DEFINITIONS ─────────────────────────────────────────────────────
// Each material has its own full palette. Roof, stone, ground are shared.



// ─── GRID BUILDER ────────────────────────────────────────────────────────────
// A grid is a 2D array of color strings | null.
// We build it column-count × row-count, then the renderer stretches each cell
// to fill its proportional share of the component's pixel area.

//const CELL = 24;  // px per grid cell
//const GAP  = 2;   // px gap between cells in VillageMap

//function cellPx(cells: number) {
//  return cells * CELL + (cells - 1) * GAP;
//}





// ─── MAIN BUILD FUNCTION ──────────────────────────────────────────────────────
// Takes a SaunaVisual descriptor → returns { grid, smokePuffs, extras }





// ─── USAGE EXAMPLES ──────────────────────────────────────────────────────────
// In your sauna blueprints, replace:
//   visualId: '3x2'
// with:
//   visual: {
//     width: 3, height: 2,
//     roof: 'aframe',
//     material: 'wood_classic',
//     chimney: 'brick',
//     extras: ['woodpile'],
//   }
//
// Then in VillageMap, replace:
//   <SaunaBuilding visualId={sauna.visualId} ... />
// with:
//   <SaunaBuilding visual={sauna.visual} ... />
//
// Example descriptors for your 5 sauna types:
//
// Savusauna (smoke sauna):
//   { width:2, height:2, roof:'shed',    material:'wood_dark',    chimney:'wide_stone', extras:['woodpile'] }
//
// Classic Finnish:
//   { width:3, height:2, roof:'aframe',  material:'wood_classic', chimney:'brick',      extras:['woodpile'] }
//
// Lakeside:
//   { width:3, height:2, roof:'aframe',  material:'log',          chimney:'pipe',       extras:['dock'] }
//
// Modern:
//   { width:4, height:2, roof:'flat',    material:'modern',       chimney:'none',       extras:['barrel'] }
//
// Luxury:
//   { width:4, height:3, roof:'hip',     material:'wood_red',     chimney:'none',       extras:['hot_tub'] }