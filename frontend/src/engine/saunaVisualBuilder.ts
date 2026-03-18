import { type SaunaVisual } from "../types/saunaBlueprints";
import { makePalette, ROOF_FLAT, ROOF_HIP } from "./saunaVisualPalettes";
import { type SmokePoint, type ExtraDecal, buildRoofRows, buildWallRows, buildGroundRows, chimneyOverlay, buildSmoke, buildExtras } from "./saunaVisualLayers";


export interface BuiltSaunaVisual {
    grid:       (string|null)[][];
    smokePuffs: SmokePoint[];
    extras:     ExtraDecal[];
}

export function buildSaunaVisual(v: SaunaVisual): BuiltSaunaVisual {
    // Art resolution: 8 columns per grid cell width, 8 rows per cell height
    const colW    = v.width  * 8;
    const wallH   = v.height * 8;

    // Resolve palette
    const p = makePalette(v.material,
        v.roof === 'flat'  ? ROOF_FLAT  :
        v.roof === 'hip'   ? ROOF_HIP   : undefined
    );

    // Build sections
    const roofRows  = buildRoofRows(v.roof, colW, p);
    const wallRows  = buildWallRows(colW, wallH, v.material, v.chimney, p);
    const gndRows   = buildGroundRows(colW, p);

    // Stitch together
    const grid: (string|null)[][] = [...roofRows, ...wallRows, ...gndRows];

    // Apply chimney overlay on top of roof rows
    const chimPx = chimneyOverlay(v.chimney, colW, roofRows.length, p);
    for (const { row, col, color } of chimPx) {
        if (grid[row] && col < colW) grid[row][col] = color;
    }

    return {
        grid,
        smokePuffs: buildSmoke(v.chimney, colW),
        extras:     buildExtras(v.extras),
    };
}
