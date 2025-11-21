
import React, { useRef, useEffect, useState } from 'react';
import { GridSize, ModuleAssignment, PortUsage, MAX_PIXELS_PER_PORT } from '../types';
import { darkenColor } from '../utils/calculations';

interface GridCanvasProps {
  projectTitle: string;
  gridSize: GridSize;
  assignments: ModuleAssignment[];
  activePortId: number;
  portStats: PortUsage[];
  onModuleClick: (row: number, col: number) => void;
  onModuleRightClick: (row: number, col: number) => void;
  logo: string | null;
  t: any;
  backupMap?: Record<number, number>;
}

// Helper to blend two colors (base + overlay with opacity)
const blendColors = (baseHex: string, overlayHex: string, opacity: number) => {
    const parse = (hex: string) => {
        const full = hex.length === 4 ? "#" + hex[1] + hex[1] + hex[2] + hex[2] + hex[3] + hex[3] : hex;
        return [
            parseInt(full.substring(1, 3), 16),
            parseInt(full.substring(3, 5), 16),
            parseInt(full.substring(5, 7), 16)
        ];
    };

    const [r1, g1, b1] = parse(baseHex);
    const [r2, g2, b2] = parse(overlayHex);

    const r = Math.round(r1 * (1 - opacity) + r2 * opacity);
    const g = Math.round(g1 * (1 - opacity) + g2 * opacity);
    const b = Math.round(b1 * (1 - opacity) + b2 * opacity);

    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
};

export const GridCanvas: React.FC<GridCanvasProps> = ({
  projectTitle,
  gridSize,
  assignments,
  activePortId,
  portStats,
  onModuleClick,
  onModuleRightClick,
  logo,
  t,
  backupMap
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [cellSize, setCellSize] = useState(40);
  const [isDragging, setIsDragging] = useState(false);
  const gap = 4;

  // Auto-scale grid to fit screen
  useEffect(() => {
    if (!containerRef.current) return;
    const handleResize = () => {
      if (!containerRef.current) return;
      const { clientWidth, clientHeight } = containerRef.current;
      // Account for title space
      const availWidth = clientWidth - 40; 
      const availHeight = clientHeight - 80; 

      const sizeW = Math.floor((availWidth - (gridSize.cols - 1) * gap) / gridSize.cols);
      const sizeH = Math.floor((availHeight - (gridSize.rows - 1) * gap) / gridSize.rows);
      
      // Limit max cell size for aesthetics
      setCellSize(Math.min(100, Math.max(20, Math.min(sizeW, sizeH))));
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [gridSize]);

  // Handle global mouse up to stop dragging even if mouse leaves the grid
  useEffect(() => {
    const handleGlobalMouseUp = () => setIsDragging(false);
    window.addEventListener('mouseup', handleGlobalMouseUp);
    return () => window.removeEventListener('mouseup', handleGlobalMouseUp);
  }, []);

  // Create a map to find the LAST module of each port
  const maxSequencePerPort: Record<number, number> = {};
  assignments.forEach(a => {
    if (maxSequencePerPort[a.portId] === undefined || a.sequenceIndex > maxSequencePerPort[a.portId]) {
        maxSequencePerPort[a.portId] = a.sequenceIndex;
    }
  });

  // Create a Reverse Map: Source Port -> Backup Port ID
  const sourceToBackupMap: Record<number, number> = {};
  if (backupMap) {
      Object.entries(backupMap).forEach(([backupIdStr, sourceId]) => {
          sourceToBackupMap[sourceId as number] = parseInt(backupIdStr);
      });
  }

  // Helper to get short label for a port ID
  const getShortLabel = (id: number) => {
      return portStats.find(p => p.id === id)?.shortLabel || `${id}`;
  };

  // Calculate SVG path for connections per port
  const renderConnections = (portId: number, color: string) => {
    const portAssignments = assignments
      .filter((a) => a.portId === portId)
      .sort((a, b) => a.sequenceIndex - b.sequenceIndex);

    if (portAssignments.length < 2) return null;

    let pathD = '';
    
    portAssignments.forEach((curr, idx) => {
      if (idx === 0) return;
      const prev = portAssignments[idx - 1];
      
      // Calculate coordinates targeting the BOTTOM-LEFT corner (circle position)
      // Grid Padding is 20px.
      const x1 = prev.col * (cellSize + gap) + 20;
      const y1 = prev.row * (cellSize + gap) + cellSize + 20;
      const x2 = curr.col * (cellSize + gap) + 20;
      const y2 = curr.row * (cellSize + gap) + cellSize + 20;

      pathD += `M ${x1} ${y1} L ${x2} ${y2} `;
    });

    return (
      <g key={`port-${portId}`}>
        {/* Background stroke for contrast on light background */}
        <path d={pathD} stroke="white" strokeWidth="4" fill="none" opacity="0.8" strokeLinecap="round" strokeLinejoin="round" />
        {/* Actual colored line */}
        <path d={pathD} stroke={color} strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {/* Direction Arrows */}
        {portAssignments.map((curr, idx) => {
             if (idx === 0) return null;
             const prev = portAssignments[idx-1];
             
             const x1 = prev.col * (cellSize + gap) + 20;
             const y1 = prev.row * (cellSize + gap) + cellSize + 20;
             const x2 = curr.col * (cellSize + gap) + 20;
             const y2 = curr.row * (cellSize + gap) + cellSize + 20;
             
             // Midpoint
             const midX = (x1 + x2) / 2;
             const midY = (y1 + y2) / 2;
             const angle = Math.atan2(y2 - y1, x2 - x1) * (180 / Math.PI);

             return (
                 <g key={`arrow-${curr.portId}-${curr.sequenceIndex}`} transform={`translate(${midX}, ${midY}) rotate(${angle})`}>
                    {/* Arrow head matches port color - increased size ~30% */}
                    <path d="M -6 -6 L 6 0 L -6 6 Z" fill={color} stroke="none" />
                 </g>
             )
        })}
      </g>
    );
  };

  const activePortStat = portStats.find(p => p.id === activePortId);
  const isCurrentOverLimit = activePortStat ? activePortStat.totalPixels > MAX_PIXELS_PER_PORT : false;

  return (
    <div 
      id="canvas-export-target" 
      className="flex-1 bg-stone-50 relative overflow-hidden flex flex-col items-center justify-center" 
      ref={containerRef}
    >
      
      {/* Project Title Display - Hidden in PDF via pdf-ignore class */}
      <div className="absolute top-6 left-0 w-full text-center z-10 px-4 pdf-ignore">
         <h1 className="text-3xl font-bold text-gray-800 tracking-tight uppercase border-b-2 border-gray-200 inline-block pb-2 px-4">
           {projectTitle || t.untitledProject}
         </h1>
      </div>

      {/* Logo Display - Top Right */}
      {logo && (
        <div className="absolute top-6 right-6 z-20 pdf-ignore pointer-events-none">
          <img src={logo} alt="Project Logo" className="h-10 md:h-12 w-auto object-contain" />
        </div>
      )}

      {/* Grid Layer */}
      <div 
        className="relative mt-12"
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${gridSize.cols}, ${cellSize}px)`,
          gap: `${gap}px`,
          padding: '20px'
        }}
        onMouseLeave={() => setIsDragging(false)} // Stop dragging if leaving grid area
      >
        {/* SVG Overlay for cables */}
        <svg 
            className="absolute top-0 left-0 w-full h-full pointer-events-none"
            style={{ zIndex: 10, overflow: 'visible' }}
        >
             {portStats.map(stat => {
                 // If this port is a backup port, skip rendering connections
                 if (backupMap && backupMap[stat.id] !== undefined) {
                     return null;
                 }
                 return renderConnections(stat.id, stat.color);
             })}
        </svg>

        {Array.from({ length: gridSize.rows * gridSize.cols }).map((_, idx) => {
          const row = Math.floor(idx / gridSize.cols);
          const col = idx % gridSize.cols;
          
          // Find assignments for this cell
          const cellAssignments = assignments.filter(a => a.row === row && a.col === col);
          
          // Prioritize the assignment that is NOT a backup for display purposes
          const assignment = cellAssignments.find(a => !backupMap || backupMap[a.portId] === undefined) || cellAssignments[0];
          
          const portColor = assignment 
            ? portStats.find(p => p.id === assignment.portId)?.color 
            : undefined;
          
          // Calculate blended background color: Gray 700 + 10% Port Color
          const bgColor = portColor ? blendColors("#374151", portColor, 0.1) : undefined;
            
          const isFirst = assignment && assignment.sequenceIndex === 0;
          const isLast = assignment && maxSequencePerPort[assignment.portId] === assignment.sequenceIndex;
          
          // Determine if this port has a backup assigned to it
          const backupIdForThisPort = assignment ? sourceToBackupMap[assignment.portId] : undefined;

          return (
            <div
              key={`${row}-${col}`}
              onMouseDown={(e) => {
                  if (e.button === 0) {
                      e.preventDefault();
                      setIsDragging(true);
                      onModuleClick(row, col);
                  }
              }}
              onMouseEnter={() => {
                  if (isDragging) {
                      onModuleClick(row, col);
                  }
              }}
              onContextMenu={(e) => { e.preventDefault(); onModuleRightClick(row, col); }}
              className={`
                relative border rounded cursor-pointer select-none transition-all duration-150
                flex flex-col items-center justify-center
                ${assignment 
                    ? 'shadow-lg border-gray-600' 
                    : 'bg-white border-gray-200 hover:bg-gray-100'}
              `}
              style={{ 
                width: cellSize, 
                height: cellSize,
                backgroundColor: assignment ? bgColor : undefined,
                borderColor: assignment ? portColor : undefined,
                borderWidth: assignment ? 2 : 1
              }}
            >
              {/* Hover Hint */}
              {!assignment && !isCurrentOverLimit && (
                <div className="opacity-0 hover:opacity-10 absolute inset-0 bg-black rounded" />
              )}
              
              {/* Content */}
              {assignment ? (
                <>
                  {/* Indicator Circle Logic */}
                  {(() => {
                      if (isFirst) {
                          // Start of chain: BIGGER CIRCLE (w-8 h-8) with text-xl
                          return (
                              <div 
                                  className="absolute -bottom-4 -left-4 w-8 h-8 text-xl font-bold rounded-full shadow-sm z-20 border border-gray-800 flex items-center justify-center text-white leading-8"
                                  style={{ backgroundColor: portColor }}
                                  title={`Start of Port ${assignment.portId}`}
                              >
                                  {/* Use Short Label (A1, B1) instead of ID */}
                                  <span className="pdf-vertical-adjust">{getShortLabel(assignment.portId)}</span>
                              </div>
                          );
                      }
                      // Last of chain AND has backup
                      if (isLast && backupIdForThisPort !== undefined) {
                           return (
                              <div 
                                  className="absolute -bottom-4 -left-4 w-8 h-8 text-xl font-bold rounded-full shadow-sm z-20 border border-gray-800 flex items-center justify-center text-white leading-8"
                                  style={{ backgroundColor: portColor ? darkenColor(portColor, 0.3) : '#444' }}
                                  title={`Backup to Port ${backupIdForThisPort}`}
                              >
                                  <span className="pdf-vertical-adjust">{getShortLabel(backupIdForThisPort)}</span>
                              </div>
                           );
                      }
                      // Intermediate or normal last
                      return (
                          <div 
                              className="absolute -bottom-1.5 -left-1.5 w-4 h-4 rounded-full shadow-sm z-20 border border-gray-600"
                              style={{ backgroundColor: portColor }}
                          />
                      );
                  })()}

                  <span className="text-lg font-bold text-white z-30 pointer-events-none flex items-center justify-center w-full h-full">
                     {/* Use Short Label for Module Text too? User asked for "Output-Module" (e.g. 1-1).
                         If 2 controllers, it should probably be "A1-1" or "B1-1" 
                      */}
                    {getShortLabel(assignment.portId)}-{assignment.sequenceIndex + 1}
                  </span>
                </>
              ) : null}
            </div>
          );
        })}
      </div>
      
      <div className="absolute bottom-4 right-4 text-gray-400 text-xs pdf-ignore">
         {t.generatedOn} {new Date().toLocaleDateString()}
      </div>
    </div>
  );
};