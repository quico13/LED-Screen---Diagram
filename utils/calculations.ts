
import { ModuleAssignment, ModuleResolution, PortUsage, PORT_PALETTE, MAX_PIXELS_PER_PORT } from '../types';

export const calculatePortUsage = (
  assignments: ModuleAssignment[],
  resolution: ModuleResolution,
  portCountPerController: number = 4,
  portNames: Record<number, string> = {},
  defaultPortLabel: string = "Sortida",
  backupMap: Record<number, number> = {},
  customColors: Record<number, string> = {},
  controllerCount: number = 1
): PortUsage[] => {
  
  const totalPorts = portCountPerController * controllerCount;

  const usage: PortUsage[] = Array.from({ length: totalPorts }, (_, i) => {
    const id = i + 1;
    
    // Naming Logic
    let shortLabel = `${id}`;
    let defaultName = `${defaultPortLabel} ${id}`;

    if (controllerCount > 1) {
      // Logic for 2 controllers: 
      // First batch (1 to portCount) is 'A', second batch is 'B'
      const isControllerA = i < portCountPerController;
      const localId = isControllerA ? (i + 1) : (i - portCountPerController + 1);
      const prefix = isControllerA ? 'A' : 'B';
      
      shortLabel = `${prefix}${localId}`;
      defaultName = `${defaultPortLabel} ${prefix}${localId}`;
    }

    // Find all assignments for this port to calculate bounding box
    const portAssignments = assignments.filter(a => a.portId === id);
    
    let boundW = 0;
    let boundH = 0;

    if (portAssignments.length > 0) {
      const cols = portAssignments.map(a => a.col);
      const rows = portAssignments.map(a => a.row);
      
      // Calculate span (max - min + 1) * pixel size
      const colSpan = Math.max(...cols) - Math.min(...cols) + 1;
      const rowSpan = Math.max(...rows) - Math.min(...rows) + 1;
      
      boundW = colSpan * resolution.width;
      boundH = rowSpan * resolution.height;
    }

    // Determine color logic
    let color: string;

    // If this port is a backup, it MUST inherit the color from the source
    if (backupMap[id] !== undefined) {
        const sourceId = backupMap[id];
        // Recursively find the color of the source
        color = customColors[sourceId] || PORT_PALETTE[(sourceId - 1) % PORT_PALETTE.length];
    } else {
        // If it's a normal port, check for custom color first, then default
        color = customColors[id] || PORT_PALETTE[(id - 1) % PORT_PALETTE.length];
    }

    return {
      id,
      name: portNames[id] || defaultName,
      shortLabel,
      color: color,
      moduleCount: portAssignments.length,
      totalPixels: portAssignments.length * resolution.width * resolution.height,
      boundingBox: {
        width: boundW,
        height: boundH
      }
    };
  });

  return usage;
};

export const canAddModule = (
  portId: number,
  assignments: ModuleAssignment[],
  resolution: ModuleResolution
): boolean => {
  const currentUsage = assignments.filter((a) => a.portId === portId).length;
  const currentPixels = currentUsage * resolution.width * resolution.height;
  const newPixelCount = currentPixels + (resolution.width * resolution.height);
  
  return newPixelCount <= MAX_PIXELS_PER_PORT;
};

// Helper to darken a hex color by a factor (0-1), similar to brightness filter
export const darkenColor = (hex: string, factor: number) => {
  // Normalize hex
  const fullHex = hex.length === 4 
    ? "#" + hex[1] + hex[1] + hex[2] + hex[2] + hex[3] + hex[3] 
    : hex;
    
  const r = parseInt(fullHex.substring(1, 3), 16);
  const g = parseInt(fullHex.substring(3, 5), 16);
  const b = parseInt(fullHex.substring(5, 7), 16);

  const rDark = Math.floor(r * factor);
  const gDark = Math.floor(g * factor);
  const bDark = Math.floor(b * factor);

  return "#" + ((1 << 24) + (rDark << 16) + (gDark << 8) + bDark).toString(16).slice(1);
};