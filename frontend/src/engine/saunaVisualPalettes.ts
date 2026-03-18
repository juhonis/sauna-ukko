import { type MaterialStyle } from "../types/saunaBlueprints";

export type Palette = Record<string, string | null>;

const SHARED: Palette = {
    // Roof
    R1: '#1a1008', R2: '#2a1c0c', R3: '#3c2810', R4: '#4e3418',
    // Stone / chimney
    S1: '#303030', S2: '#484848', S3: '#606060', S4: '#787878',
    // Ground
    G1: '#1a2a0a', G2: '#243a10', G3: '#2e4c14',
    // Door
    D1: '#1e0e04', D2: '#3a1e08',
    // Window warm
    WN: '#ffd080', WD: '#ff9020', WF: '#c87020',
    // Window cold
    WC: '#80c8ff', WCF: '#4080a0',
    // Outline
    O:  null,
};

// Flat roof
export const ROOF_FLAT: Palette = {
    R1: '#141010', R2: '#1e1818', R3: '#282020', R4: '#323030',
};

// Hip roof (pyramid-like, slightly different tones)
export const ROOF_HIP: Palette = {
    R1: '#12100a', R2: '#201c10', R3: '#2e2814', R4: '#3c3418',
};

const MATERIALS: Record<MaterialStyle, Palette> = {
    wood_classic: {
        W1: '#5c2d0a', W2: '#7a3d10', W3: '#9a5220', W4: '#b86830', W5: '#3d1e06',
    },
    wood_dark: {
        W1: '#2e1606', W2: '#3d1e08', W3: '#52280a', W4: '#6a340e', W5: '#1a0c04',
    },
    wood_red: {
        W1: '#6a1e0e', W2: '#8a2a10', W3: '#a83418', W4: '#c84020', W5: '#3a1008',
    },
    log: {
        W1: '#4a2e10', W2: '#5e3c18', W3: '#724e24', W4: '#8a6030', W5: '#2e1c08',
    },
    stone: {
        W1: '#2c2c2c', W2: '#3c3c3c', W3: '#505050', W4: '#646464', W5: '#181818',
    },
    modern: {
        W1: '#c0b8a8', W2: '#d0c8b8', W3: '#e0d8c8', W4: '#ece4d4', W5: '#907e6a',
    },
};

// Token resolution: merge shared + material + optional overrides
export function makePalette(material: MaterialStyle, roofOverride?: Palette): Palette {
    return { ...SHARED, ...MATERIALS[material], ...(roofOverride || {}) };
}