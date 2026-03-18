import { type Palette, ROOF_FLAT, ROOF_HIP } from "./saunaVisualPalettes";
import { type RoofStyle, type MaterialStyle, type ChimneyStyle, type ExtraStyle } from "../types/saunaBlueprints";

// Helper: fill a row of `len` cols with repeating wood planks
export function plankRow(len: number, p: Palette, variant: 'light'|'mid'|'dark' = 'mid'): (string|null)[] {
  const seq = variant === 'light'
    ? [p.W3, p.W4, p.W3, p.W4, p.W3]
    : variant === 'dark'
    ? [p.W1, p.W2, p.W1, p.W2, p.W5]
    : [p.W2, p.W3, p.W2, p.W3, p.W2];
  return Array.from({ length: len }, (_, i) => seq[i % seq.length] ?? null);
}

// ─── ROOF GENERATORS ─────────────────────────────────────────────────────────
// Each returns an array of rows to prepend above the wall.
// colW = number of art columns in the building.

function roofAframe(colW: number, p: Palette): (string|null)[][] {
  const rows: (string|null)[][] = [];
  // Peak row (1 pixel wide at centre, expands by 2 each row)
  const rowCount = Math.floor(colW * 0.35);
  for (let r = 0; r < rowCount; r++) {
    const row: (string|null)[] = Array(colW).fill(null);
    const start = Math.floor(colW / 2) - r;
    const end   = Math.ceil(colW / 2) + r;
    for (let c = 0; c < colW; c++) {
      if (c < start || c >= end) row[c] = null;
      else if (c === start || c === end - 1) row[c] = p.R2;
      else if (c === start + 1 || c === end - 2) row[c] = p.R3;
      else row[c] = r === 0 ? p.R1 : p.R4;
    }
    rows.unshift(row); // build top-down but prepend so roof is above wall
  }
  // Eave row
  rows.push(Array(colW).fill(p.R2));
  return rows;
}

function roofShed(colW: number, p: Palette): (string|null)[][] {
  // Single slope — higher on left, low on right
  const rowCount = Math.max(2, Math.floor(colW * 0.18));
  const rows: (string|null)[][] = [];
  for (let r = 0; r < rowCount; r++) {
    const row: (string|null)[] = [];
    const cutoff = Math.floor((r / rowCount) * colW * 0.8);
    for (let c = 0; c < colW; c++) {
      if (c < cutoff) row.push(null);
      else row.push(r === 0 ? p.R1 : r === rowCount - 1 ? p.R3 : p.R4);
    }
    rows.push(row);
  }
  return rows;
}

function roofFlat(colW: number, p: Palette): (string|null)[][] {
  const fp = { ...p, ...ROOF_FLAT };
  return [
    Array(colW).fill(fp.R2),
    Array(colW).fill(fp.R3),
  ];
}

function roofHip(colW: number, p: Palette): (string|null)[][] {
  const hp = { ...p, ...ROOF_HIP };
  const rows: (string|null)[][] = [];
  const rowCount = Math.floor(colW * 0.28);
  for (let r = 0; r < rowCount; r++) {
    const row: (string|null)[] = [];
    const indent = Math.floor((rowCount - 1 - r) * (colW * 0.25) / rowCount);
    for (let c = 0; c < colW; c++) {
      if (c < indent || c >= colW - indent) row.push(c < indent / 2 || c >= colW - indent / 2 ? hp.R1 : hp.R2);
      else row.push(r === 0 ? hp.R1 : hp.R4);
    }
    rows.unshift(row);
  }
  rows.push(Array(colW).fill(hp.R3));
  return rows;
}

function roofGambrel(colW: number, p: Palette): (string|null)[][] {
  // Barn roof: steep lower section, flatter upper
  const rows: (string|null)[][] = [];
  const upper = roofAframe(colW, p).slice(0, Math.floor(colW * 0.15));
  const lowerH = Math.floor(colW * 0.12);
  for (let r = 0; r < lowerH; r++) {
    const row: (string|null)[] = Array(colW).fill(null);
    const start = Math.floor((r / lowerH) * (colW * 0.08));
    for (let c = start; c < colW - start; c++) row[c] = r === 0 ? p.R2 : p.R4;
    rows.push(row);
  }
  return [...upper, ...rows, Array(colW).fill(p.R3)];
}

export function buildRoofRows(roof: RoofStyle, colW: number, p: Palette): (string|null)[][] {
  switch (roof) {
    case 'aframe':  return roofAframe(colW, p);
    case 'shed':    return roofShed(colW, p);
    case 'flat':    return roofFlat(colW, p);
    case 'hip':     return roofHip(colW, p);
    case 'gambrel': return roofGambrel(colW, p);
  }
}

// ─── CHIMNEY OVERLAY ─────────────────────────────────────────────────────────
// Returns sparse overlay: { row, col, color }[] to paint on top of roof rows

interface PixelOverlay { row: number; col: number; color: string | null}

export function chimneyOverlay(
  chimney: ChimneyStyle,
  colW: number,
  roofRowCount: number,
  p: Palette
): PixelOverlay[] {
  if (chimney === 'none') return [];
  const pixels: PixelOverlay[] = [];
  const cx = Math.floor(colW * 0.3); // left-of-centre

  if (chimney === 'pipe') {
    // Slim single-pixel metal pipe
    for (let r = 0; r < roofRowCount - 1; r++) {
      pixels.push({ row: r, col: cx, color: p.S2 });
      pixels.push({ row: r, col: cx + 1, color: p.S3 });
    }
  } else if (chimney === 'brick') {
    // 2px wide brick chimney
    for (let r = 0; r < roofRowCount; r++) {
      pixels.push({ row: r, col: cx,     color: r % 2 === 0 ? p.S2 : p.S1 });
      pixels.push({ row: r, col: cx + 1, color: r % 2 === 0 ? p.S3 : p.S2 });
      pixels.push({ row: r, col: cx + 2, color: r % 2 === 0 ? p.S2 : p.S1 });
    }
  } else if (chimney === 'wide_stone') {
    // Wide savusauna stone chimney — 4px, very visible
    for (let r = 0; r < roofRowCount; r++) {
      for (let dc = 0; dc < 4; dc++) {
        const stoneColor = (r + dc) % 3 === 0 ? p.S1 : (r + dc) % 3 === 1 ? p.S2 : p.S3;
        pixels.push({ row: r, col: cx + dc, color: stoneColor });
      }
    }
  }
  return pixels;
}

// ─── WALL GENERATOR ──────────────────────────────────────────────────────────
// colW×wallRows grid with windows, door, and material-specific texture

export function buildWallRows(
    colW: number,
    wallRows: number,
    material: MaterialStyle,
    chimney: ChimneyStyle,
    p: Palette
): (string|null)[][] {
    const rows: (string|null)[][] = [];

    // Window positions — spread across the wall width
    const windowCols: number[] = [];
    const numWindows = Math.max(1, Math.floor(colW / 10));
    const spacing = Math.floor(colW / (numWindows + 1));
    for (let w = 0; w < numWindows; w++) {
        windowCols.push(spacing * (w + 1));
    }
    // Door: centred, bottom half of wall
    const doorCol = Math.floor(colW / 2) - 1;
    const doorStartRow = Math.floor(wallRows * 0.5);

    // Stone material gets a checkerboard texture instead of planks
    const isStone   = material === 'stone';
    const isModern  = material === 'modern';

    for (let r = 0; r < wallRows; r++) {
        const row: (string|null)[] = [];
        for (let c = 0; c < colW; c++) {
            // Edges (shadow/outline)
            if (c === 0)         { row.push(p.W5 ?? null); continue; }
            if (c === colW - 1)  { row.push(p.W5 ?? null); continue; }

            // Window area
            const isWindowCol = windowCols.some(wc => c === wc || c === wc + 1);
            const isWindowRow = r >= 1 && r <= Math.floor(wallRows * 0.45);
            if (isWindowCol && isWindowRow) {
                if (c === windowCols.find(wc => wc === c || wc + 1 === c) && r === 1) { row.push(p.WF ?? null); continue; }
                if (r === 1 || r === Math.floor(wallRows * 0.45)) { row.push(p.WF ?? null); continue; }
                // Glow interior
                row.push(r === Math.floor(wallRows * 0.25) ? (p.WD ?? null) : (p.WN ?? null));
                continue;
            }

            // Door area
            const isDoor = r >= doorStartRow && (c === doorCol || c === doorCol + 1);
            if (isDoor) { row.push(c === doorCol ? (p.D1 ?? null) : (p.D2 ?? null)); continue; }

            // Foundation row
            if (r === wallRows - 1) { row.push(p.W1 ?? null); continue; }
            if (r === wallRows - 2) { row.push(c % 3 === 0 ? (p.W1 ?? null) : (p.W2 ?? null)); continue; }

            // Stone texture
            if (isStone) {
                row.push((r + c) % 4 === 0 ? (p.W4 ?? null) : (r + c) % 4 === 2 ? (p.W2 ?? null) : (p.W3 ?? null));
                continue;
            }

            // Modern: panel lines every 4 cols, horizontal band every 3 rows
            if (isModern) {
                if (c % 4 === 0) { row.push(p.W5 ?? null); continue; }
                row.push(r % 3 === 0 ? (p.W2 ?? null) : (p.W3 ?? null));
                continue;
            }

            // Log: rounded log-end bumps at edges
            if (material === 'log') {
                if ((c === 1 || c === colW - 2) && r % 2 === 0) { row.push(p.W4 ?? null); continue; }
            }

            // Default wood planks
            const plankSeq = [p.W2, p.W3, p.W3, p.W2, p.W1];
            row.push(plankSeq[r % plankSeq.length] ?? null);
        }
        rows.push(row);
    }
    return rows;
}

// ─── GROUND ROWS ─────────────────────────────────────────────────────────────

export function buildGroundRows(colW: number, p: Palette): (string|null)[][] {
    return [
        Array.from({ length: colW }, (_, c) => c % 3 === 0 ? (p.G1 ?? null) : c % 3 === 1 ? (p.G2 ?? null) : (p.G3 ?? null)),
        Array.from({ length: colW }, (_, c) => c % 4 === 0 ? (p.G1 ?? null) : c % 5 === 0 ? (p.G2 ?? null) : null),
        Array.from({ length: colW }, (_, c) => c % 7 === 0 ? (p.G1 ?? null) : null),
    ];
}

// ─── EXTRA OVERLAYS (rendered as React elements, not pixel rows) ──────────────
// Returned as absolute-positioned metadata for the component to render

export interface ExtraDecal {
    type: ExtraStyle;
    side: 'left' | 'right' | 'bottom';
}

export function buildExtras(extras: ExtraStyle[]): ExtraDecal[] {
    return extras
        .filter(e => e !== 'none')
        .map((type, i) => ({ type, side: i % 2 === 0 ? 'right' : 'left' as 'left'|'right' }));
}

// ─── SMOKE CONFIG ────────────────────────────────────────────────────────────

export interface SmokePoint { x: string; y: string; d: number }

export function buildSmoke(chimney: ChimneyStyle, colW: number): SmokePoint[] {
    if (chimney === 'none') return [];
    const cx = `${Math.floor(30 / colW * 100)}%`;
    return [
        { x: cx, y: '-10px', d: 0   },
        { x: cx, y: '-16px', d: 0.7 },
    ];
}