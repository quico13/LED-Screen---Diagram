
export interface GridSize {
  rows: number;
  cols: number;
}

export interface ModuleResolution {
  width: number;
  height: number;
}

export interface ModuleAssignment {
  row: number;
  col: number;
  portId: number;
  sequenceIndex: number; // Order in the chain (0, 1, 2...)
}

export interface PortUsage {
  id: number;
  name: string;
  shortLabel: string; // e.g., "A1", "B1"
  color: string;
  moduleCount: number;
  totalPixels: number;
  boundingBox: {
    width: number;
    height: number;
  };
}

export const MAX_PIXELS_PER_PORT = 650000;

// Expanded 16-color palette (No Black, No White)
export const PORT_PALETTE = [
  '#ef4444', // Red
  '#f97316', // Orange
  '#f59e0b', // Amber
  '#eab308', // Yellow
  '#84cc16', // Lime
  '#22c55e', // Green
  '#10b981', // Emerald
  '#14b8a6', // Teal
  '#06b6d4', // Cyan
  '#3b82f6', // Blue
  '#6366f1', // Indigo
  '#8b5cf6', // Violet
  '#a855f7', // Purple
  '#d946ef', // Fuchsia
  '#ec4899', // Pink
  '#f43f5e', // Rose
];

export const CABINET_PRESETS = [
  { name: "Gloshine 2.6", width: 192, height: 192 },
  { name: "Gloshine 2.9", width: 168, height: 168 },
  { name: "Lightlink 2.9", width: 168, height: 168 },
  { name: "Gloshine 3.9", width: 128, height: 128 },
  { name: "Gloshine 3.9 (0.5x1m)", width: 128, height: 256 },
];