
import React, { useState, useCallback } from 'react';
import { Sidebar } from './components/Sidebar';
import { GridCanvas } from './components/GridCanvas';
import { GridSize, ModuleResolution, ModuleAssignment, CABINET_PRESETS, MAX_PIXELS_PER_PORT } from './types';
import { calculatePortUsage, canAddModule, darkenColor } from './utils/calculations';
import { translations, Language } from './translations';
// @ts-ignore
import html2canvas from 'html2canvas';
// @ts-ignore
import { jsPDF } from 'jspdf';

// --- EMBEDDED SVG CONTENT ---
const RAW_AVLR_SVG = `<svg version="1.0" xmlns="http://www.w3.org/2000/svg"
 width="1853" height="600" viewBox="0 0 1853 600"
 preserveAspectRatio="xMidYMid meet">
<g transform="translate(0,600) scale(0.1,-0.1)"
fill="#000000" stroke="none">
<path d="M12756 5189 c-3 -332 -8 -1566 -11 -2741 l-5 -2138 799 0 799 0 6 31
c3 17 6 457 6 978 0 540 4 940 9 931 5 -8 118 -450 251 -982 l243 -968 848 0
c551 0 849 3 849 10 0 7 -626 2187 -676 2351 -3 10 16 32 55 63 160 125 296
364 366 639 55 217 69 356 69 692 1 343 -11 466 -64 683 -134 549 -431 862
-940 992 -189 48 -225 50 -1446 57 l-1152 6 -6 -604z m2306 290 c487 -38 785
-264 923 -700 129 -410 127 -1067 -6 -1445 -61 -176 -149 -314 -249 -393 -27
-22 -86 -54 -130 -72 -44 -18 -80 -38 -80 -44 0 -5 144 -505 320 -1109 176
-605 320 -1106 320 -1114 0 -12 -9 -13 -46 -8 -26 3 -268 6 -539 6 l-493 0
-137 558 c-76 306 -185 751 -244 987 l-106 430 -267 3 -268 2 0 -990 0 -990
-512 2 -513 3 2 940 c2 517 6 1618 9 2447 l6 1506 942 -4 c517 -3 998 -9 1068
-15z"/>
<path d="M14090 4082 c0 -296 -3 -587 -7 -646 l-6 -107 279 6 c352 8 415 22
515 112 52 47 75 94 104 207 50 196 53 402 8 601 -33 150 -120 263 -248 326
l-70 34 -287 3 -288 3 0 -539z m531 225 c18 -12 43 -37 55 -54 47 -70 63 -331
29 -483 -26 -114 -38 -126 -146 -135 -124 -10 -184 -4 -183 18 0 9 1 166 2
347 l2 330 104 0 c91 0 107 -3 137 -23z"/>
<path d="M9869 5357 c-18 -12 -47 -47 -65 -77 -54 -92 -2626 -4962 -2622
-4964 5 -5 5101 95 5157 100 44 5 61 12 94 43 36 34 41 44 45 95 4 48 1 62
-21 94 -14 22 -42 46 -64 56 -38 17 -125 16 -2368 -28 -1280 -26 -2329 -45
-2330 -44 -1 2 538 1024 1198 2272 1293 2444 1230 2319 1190 2396 -40 77 -143
105 -214 57z"/>
<path d="M8992 5340 c-18 -11 -41 -34 -52 -52 -11 -18 -541 -1010 -1177 -2205
-637 -1195 -1160 -2170 -1163 -2167 -3 3 -592 971 -1310 2151 -783 1289 -1316
2154 -1332 2166 -14 11 -49 22 -77 25 -43 4 -57 0 -90 -21 -45 -30 -71 -79
-71 -134 0 -35 116 -232 953 -1609 523 -863 1175 -1937 1447 -2386 272 -449
498 -813 501 -809 4 3 590 1100 1303 2437 1162 2180 1296 2435 1296 2475 0 84
-65 149 -150 149 -27 0 -58 -8 -78 -20z"/>
<path d="M1865 3083 c-1553 -2915 -1425 -2671 -1425 -2716 0 -47 20 -87 59
-120 76 -63 177 -37 234 61 18 32 548 1023 1177 2204 630 1182 1147 2148 1150
2147 3 0 588 -959 1300 -2132 712 -1172 1309 -2146 1325 -2165 88 -98 255 -27
255 108 0 35 -9 61 -38 110 -99 169 -2846 4676 -2856 4687 -8 9 -298 -527
-1181 -2184z"/>
<path d="M17570 1534 c-102 -20 -189 -50 -252 -87 -427 -251 -444 -851 -32
-1127 113 -75 209 -103 359 -103 98 0 132 4 184 22 250 87 405 257 456 503 70
332 -139 678 -465 767 -75 21 -204 34 -250 25z"/>
</g>
</svg>`;

const RAW_AVL_SVG = `<svg version="1.0" xmlns="http://www.w3.org/2000/svg"
 width="1249" height="574" viewBox="0 0 1249 574"
 preserveAspectRatio="xMidYMid meet">
<g transform="translate(0,574) scale(0.1,-0.1)"
fill="#000000" stroke="none">
<path d="M9719 5357 c-18 -12 -47 -47 -65 -77 -54 -92 -2626 -4962 -2622
-4964 5 -5 5101 95 5157 100 44 5 61 12 94 43 36 34 41 44 45 95 4 48 1 62
-21 94 -14 22 -42 46 -64 56 -38 17 -125 16 -2368 -28 -1280 -26 -2329 -45
-2330 -44 -1 2 538 1024 1198 2272 1293 2444 1230 2319 1190 2396 -40 77 -143
105 -214 57z"/>
<path d="M8842 5340 c-18 -11 -41 -34 -52 -52 -11 -18 -541 -1010 -1177 -2205
-637 -1195 -1160 -2170 -1163 -2167 -3 3 -592 971 -1310 2151 -783 1289 -1316
2154 -1332 2166 -14 11 -49 22 -77 25 -43 4 -57 0 -90 -21 -45 -30 -71 -79
-71 -134 0 -35 116 -232 953 -1609 523 -863 1175 -1937 1447 -2386 272 -449
498 -813 501 -809 4 3 590 1100 1303 2437 1162 2180 1296 2435 1296 2475 0 84
-65 149 -150 149 -27 0 -58 -8 -78 -20z"/>
<path d="M1715 3083 c-1553 -2915 -1425 -2671 -1425 -2716 0 -47 20 -87 59
-120 76 -63 177 -37 234 61 18 32 548 1023 1177 2204 630 1182 1147 2148 1150
2147 3 0 588 -959 1300 -2132 712 -1172 1309 -2146 1325 -2165 88 -98 255 -27
255 108 0 35 -9 61 -38 110 -99 169 -2846 4676 -2856 4687 -8 9 -298 -527
-1181 -2184z"/>
</g>
</svg>`;

// Convert raw SVG to Base64 Data URI
const LOGO_AVLR = `data:image/svg+xml;base64,${btoa(RAW_AVLR_SVG)}`;
const LOGO_AVL = `data:image/svg+xml;base64,${btoa(RAW_AVL_SVG)}`;


const App: React.FC = () => {
  // State
  const [language, setLanguage] = useState<Language>('ca');
  const [projectTitle, setProjectTitle] = useState<string>("");
  const [projectAuthor, setProjectAuthor] = useState<string>("");
  const [gridSize, setGridSize] = useState<GridSize>({ rows: 8, cols: 12 });
  const [moduleRes, setModuleRes] = useState<ModuleResolution>({ width: 128, height: 128 });
  const [assignments, setAssignments] = useState<ModuleAssignment[]>([]);
  const [activePortId, setActivePortId] = useState<number>(1);
  const [portCount, setPortCount] = useState<number>(4);
  const [controllerCount, setControllerCount] = useState<number>(1);
  const [portNames, setPortNames] = useState<Record<number, string>>({});
  const [portColors, setPortColors] = useState<Record<number, string>>({});
  // backupMap: Key is the Backup Port ID, Value is the Source Port ID
  const [backupMap, setBackupMap] = useState<Record<number, number>>({});
  // Initialize with LOGO_AVLR (Default)
  const [logo, setLogo] = useState<string | null>(LOGO_AVLR);

  // Translations
  const t = translations[language];

  // Computed Stats
  const portStats = calculatePortUsage(assignments, moduleRes, portCount, portNames, t.output, backupMap, portColors, controllerCount);

  // Handlers
  const handlePortCountChange = useCallback((count: number) => {
    setPortCount(count);
  }, []);

  const handleControllerCountChange = useCallback((count: number) => {
    setControllerCount(count);
  }, []);

  const handleUpdatePortName = useCallback((id: number, name: string) => {
    setPortNames(prev => {
        const newNames = { ...prev, [id]: name };
        
        // Propagate name change to any ports that are backing up THIS port
        Object.entries(backupMap).forEach(([backupIdStr, sourceId]) => {
            if (sourceId === id) {
                newNames[parseInt(backupIdStr)] = `BKP ${name}`;
            }
        });
        return newNames;
    });
  }, [backupMap]);

  const handleUpdatePortColor = useCallback((id: number, color: string) => {
      setPortColors(prev => ({ ...prev, [id]: color }));
  }, []);

  const handleSetBackupSource = useCallback((backupPortId: number, sourcePortId: number | null) => {
      // 1. Update Map
      setBackupMap(prev => {
          const newMap = { ...prev };
          if (sourcePortId === null) {
              delete newMap[backupPortId];
          } else {
              newMap[backupPortId] = sourcePortId;
          }
          return newMap;
      });

      // 2. If removing backup, reset name and assignments
      if (sourcePortId === null) {
          setPortNames(prev => {
              const newNames = { ...prev };
              delete newNames[backupPortId];
              return newNames;
          });
          // Remove mirrored assignments
          setAssignments(prev => prev.filter(a => a.portId !== backupPortId));
          return;
      }

      // 3. If setting/changing backup, apply logic immediatey
      // Find correct default name logic based on current settings to recreate consistent backup names
      const sourceStat = portStats.find(p => p.id === sourcePortId);
      const sourceName = portNames[sourcePortId] || (sourceStat ? sourceStat.name : `${t.output} ${sourcePortId}`);
      
      // Update Name
      setPortNames(prev => ({
          ...prev,
          [backupPortId]: `BKP ${sourceName}`
      }));

      // Update Assignments
      setAssignments(prev => {
          const sourceAssignments = prev.filter(a => a.portId === sourcePortId).sort((a, b) => a.sequenceIndex - b.sequenceIndex);
          const otherAssignments = prev.filter(a => a.portId !== backupPortId);
          
          const backupAssignments = sourceAssignments.map(a => ({
              ...a,
              portId: backupPortId,
              sequenceIndex: (sourceAssignments.length - 1) - a.sequenceIndex
          }));
          
          return [...otherAssignments, ...backupAssignments];
      });

  }, [portNames, t.output, portStats]);

  // When adding/removing/editing modules on a SOURCE port, we must update its BACKUP port
  const updateBackupsForSource = (sourceId: number, newAssignments: ModuleAssignment[]) => {
     // Find if any port is backing up sourceId
     const backupPortIdStr = Object.keys(backupMap).find(key => backupMap[parseInt(key)] === sourceId);
     
     if (!backupPortIdStr) return newAssignments;

     const backupPortId = parseInt(backupPortIdStr);
     const sourceItems = newAssignments.filter(a => a.portId === sourceId).sort((a, b) => a.sequenceIndex - b.sequenceIndex);
     
     // Remove old backup items
     const others = newAssignments.filter(a => a.portId !== backupPortId);
     
     // Re-create backup items mirrored
     const mirrored = sourceItems.map(a => ({
         ...a,
         portId: backupPortId,
         sequenceIndex: (sourceItems.length - 1) - a.sequenceIndex
     }));

     return [...others, ...mirrored];
  };


  const handleModuleClick = useCallback((row: number, col: number) => {
    const existingIndex = assignments.findIndex(a => a.row === row && a.col === col);

    // Prevent editing if active port is a backup
    if (backupMap[activePortId] !== undefined) {
        alert(t.backupLocked);
        return;
    }

    if (existingIndex !== -1) {
      const existing = assignments[existingIndex];
      if (existing.portId !== activePortId) {
          // Switching selection to existing port
          setActivePortId(existing.portId);
      }
      return;
    }

    if (!canAddModule(activePortId, assignments, moduleRes)) {
      alert(t.limitAlert);
      return;
    }

    const portAssignments = assignments.filter(a => a.portId === activePortId);
    const nextIndex = portAssignments.length;

    const newAssignment = {
        row,
        col,
        portId: activePortId,
        sequenceIndex: nextIndex
    };

    setAssignments(prev => {
        const updated = [...prev, newAssignment];
        return updateBackupsForSource(activePortId, updated);
    });
  }, [assignments, activePortId, moduleRes, t, backupMap]);

  const handleModuleRightClick = useCallback((row: number, col: number) => {
    const target = assignments.find(a => a.row === row && a.col === col);
    if (!target) return;
    
    // Prevent editing if modifying backup ports directly
    if (backupMap[target.portId] !== undefined) {
        alert(t.backupLocked);
        return;
    }

    setAssignments(prev => {
        const remaining = prev.filter(a => a !== target);
        
        // Resequence the port that lost a module
        let resequenced = remaining.map(a => {
            if (a.portId === target.portId && a.sequenceIndex > target.sequenceIndex) {
                return { ...a, sequenceIndex: a.sequenceIndex - 1 };
            }
            return a;
        });

        return updateBackupsForSource(target.portId, resequenced);
    });

  }, [assignments, backupMap, t.backupLocked]);

  const handleClearPort = useCallback((portId: number) => {
      // Removed window.confirm to ensure immediate action as per user feedback
      const targetId = Number(portId);

      setAssignments(prev => {
          return prev.filter(a => {
              const assignmentPortId = Number(a.portId);
              
              // 1. Remove assignments belonging directly to the cleared port
              if (assignmentPortId === targetId) return false;
              
              // 2. Remove assignments belonging to any backup port that mirrors this port
              if (backupMap) {
                 const sourceId = backupMap[assignmentPortId];
                 if (sourceId !== undefined && Number(sourceId) === targetId) {
                     return false;
                 }
              }

              return true;
          });
      });
  }, [backupMap]);

  const handleSaveProject = () => {
    const projectData = {
      version: "1.2",
      timestamp: new Date().toISOString(),
      projectTitle,
      projectAuthor,
      gridSize,
      moduleRes,
      assignments,
      portCount,
      controllerCount, // Save controller count
      portNames,
      portColors, // Save colors
      backupMap,
      logo
    };
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(projectData));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", (projectTitle || "led_project") + ".json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const handleLoadProject = (file: File) => {
      const reader = new FileReader();
      reader.onload = (e) => {
          try {
              const json = JSON.parse(e.target?.result as string);
              // Basic state restoration
              if (json.gridSize) setGridSize(json.gridSize);
              if (json.moduleRes) setModuleRes(json.moduleRes);
              if (json.assignments) setAssignments(json.assignments);
              if (json.portCount) setPortCount(json.portCount);
              if (json.controllerCount) setControllerCount(json.controllerCount);
              if (json.portNames) setPortNames(json.portNames);
              if (json.portColors) setPortColors(json.portColors);
              if (json.backupMap) setBackupMap(json.backupMap);
              if (json.projectTitle) setProjectTitle(json.projectTitle);
              if (json.projectAuthor) setProjectAuthor(json.projectAuthor);
              // Load logo or fallback to default (AVLR) if missing/null
              setLogo(json.logo || LOGO_AVLR);
          } catch (err) {
              console.error("Error parsing project file", err);
              alert(t.fileError);
          }
      };
      reader.readAsText(file);
  };

  // Helper: Convert SVG Data URI to PNG Data URI for robust PDF support
  const svgToPng = (svgDataUrl: string): Promise<string> => {
    return new Promise((resolve, reject) => {
        const img = new Image();
        // Removed crossOrigin for data URIs to prevent taint issues
        img.onload = () => {
            const canvas = document.createElement('canvas');
            // Use a reasonable scale factor for quality
            const scale = 2;
            // Fallback dimensions if SVG has no width/height
            const w = img.width || 200;
            const h = img.height || 60;
            
            canvas.width = w * scale;
            canvas.height = h * scale;
            const ctx = canvas.getContext('2d');
            if (!ctx) {
                reject(new Error("Could not get canvas context"));
                return;
            }
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            resolve(canvas.toDataURL('image/png'));
        };
        img.onerror = (e) => {
            console.error("SVG load error", e);
            reject(e);
        };
        img.src = svgDataUrl;
    });
  };

  const handleExportPDF = async () => {
    const element = document.getElementById('canvas-export-target');
    if (!element) return;

    try {
      // 1. Capture Canvas with MODERATE resolution for compression
      const canvas = await html2canvas(element, {
        scale: 1.5, // Reduced from 2 to 1.5 to save size
        backgroundColor: '#fafaf9', // Match bg-stone-50
        // Ignore the on-screen logo to avoid duplication
        ignoreElements: (element: Element) => element.classList.contains('pdf-ignore'),
        onclone: (clonedDoc: Document) => {
            // Find all indicator text elements marked for PDF adjustment
            const elements = clonedDoc.querySelectorAll('.pdf-vertical-adjust');
            elements.forEach((el) => {
                // Apply vertical shift to replicate the "PDF is ok" state (raised 30%)
                // while screen state is centered.
                (el as HTMLElement).style.transform = 'translateY(-30%)';
            });
        }
      });
      // Use JPEG with 0.7 quality for balanced file size and quality
      const imgData = canvas.toDataURL('image/jpeg', 0.7);

      // 2. Create PDF (Landscape 'l') with compression enabled
      const pdf = new jsPDF({
          orientation: 'l',
          unit: 'mm',
          format: 'a4',
          compress: true
      });

      const pdfWidth = pdf.internal.pageSize.getWidth(); // ~297mm
      const pdfHeight = pdf.internal.pageSize.getHeight(); // ~210mm
      const margin = 8;
      const headerHeight = 35; // Space for Title/Logo

      // 3. Layout Definitions
      
      // Req 1: Legend max 15% height
      const maxLegendHeight = pdfHeight * 0.15; 
      const legendStartY = pdfHeight - maxLegendHeight - margin;
      const legendWidth = pdfWidth - (margin * 2);
      
      // Determine Active Ports to calculate diagram width
      const activePorts = portStats.filter(p => p.moduleCount > 0);

      // Req 2: Diagram width 90% if more than 10 ports
      let diagramMaxWidth = pdfWidth - (margin * 2); // Default margins
      if (activePorts.length > 10) {
          diagramMaxWidth = pdfWidth * 0.90;
      }
      
      const diagramMaxHeight = legendStartY - headerHeight - 5; // 5mm gap

      // --- Header Section ---
      const titleY = 20;
      const titleX = pdfWidth / 2;

      // Center: Project Title
      pdf.setFontSize(20);
      pdf.setTextColor(0);
      const titleText = projectTitle || t.pdfTitle;
      pdf.text(titleText, titleX, titleY, { align: 'center' });

      // Center Subtitle: Cabinet Model and Dimensions
      const cabinetModelName = CABINET_PRESETS.find(
          p => p.width === moduleRes.width && p.height === moduleRes.height
      )?.name || t.custom;
      
      // Calculate total resolution
      const totalGridW = gridSize.cols * moduleRes.width;
      const totalGridH = gridSize.rows * moduleRes.height;
      
      pdf.setFontSize(10);
      pdf.setTextColor(60);
      let cabinetInfoText = `${cabinetModelName} | ${moduleRes.width}x${moduleRes.height} px | Total: ${totalGridW}x${totalGridH} px`;
      
      // Add Controller Count Info if > 1
      if (controllerCount > 1) {
          cabinetInfoText += ` | ${controllerCount} ${t.controllers}`;
      }

      pdf.text(cabinetInfoText, titleX, titleY + 7, { align: 'center' });

      // Left: Report Label + Date + Author
      pdf.setFontSize(10);
      pdf.setTextColor(100);
      const dateText = `${t.generatedOn} ${new Date().toLocaleDateString()}`;
      pdf.text(t.pdfTitle, margin, 15);
      pdf.text(dateText, margin, 22);
      
      if (projectAuthor) {
          const dateWidth = pdf.getTextWidth(dateText);
          pdf.text(` | ${t.author}: ${projectAuthor}`, margin + dateWidth, 22);
      }

      // Right: Logo
      if (logo) {
        let logoDataUrl = logo;

        // If the logo is our embedded SVG Data URI, convert it to PNG first.
        if (logo.startsWith('data:image/svg+xml')) {
             try {
                 logoDataUrl = await svgToPng(logo);
             } catch (e) {
                 console.warn("SVG conversion failed, falling back to original (might fail in some PDF readers)", e);
                 // We keep logoDataUrl as is, hoping addImage can handle it or at least doesn't crash app
             }
        }

        const logoWidth = 40;
        const logoHeight = 15;
        const logoX = pdfWidth - margin - logoWidth; 
        const logoY = 10; 
        
        try {
             // Try adding as PNG first if converted, else PNG (often works for data URIs)
             pdf.addImage(logoDataUrl, 'PNG', logoX, logoY, logoWidth, logoHeight);
        } catch (e) {
            console.warn("Could not add logo to PDF", e);
        }
      }

      // --- Diagram Section ---
      // Use the JPEG data URL here
      const imgProps = pdf.getImageProperties(imgData);
      const imgRatio = imgProps.width / imgProps.height;
      
      let finalImgWidth = diagramMaxWidth;
      let finalImgHeight = finalImgWidth / imgRatio;

      if (finalImgHeight > diagramMaxHeight) {
        finalImgHeight = diagramMaxHeight;
        finalImgWidth = finalImgHeight * imgRatio;
      }
      
      const imgX = (pdfWidth - finalImgWidth) / 2;
      const imgY = headerHeight + 5; // Start just below header

      pdf.addImage(imgData, 'JPEG', imgX, imgY, finalImgWidth, finalImgHeight);


      // --- Legend Section (Bottom) ---
      // Fixed Grid: 4 Columns max (calculated based on width), Max 3 rows.
      
      // Standard width strategy: Assume 4 columns fit comfortably in A4 landscape
      // Each column takes roughly 1/4 of available width (~70mm)
      const maxStandardCols = 4;
      const totalAvailableWidth = pdfWidth - (margin * 2);
      const standardColWidth = totalAvailableWidth / maxStandardCols;

      const rowLimit = 3;
      const numItems = activePorts.length;
      const numCols = Math.ceil(numItems / rowLimit);
      
      let finalColWidth = standardColWidth;
      let startX = margin;

      // If we have few columns (1, 2, 3, 4), use standard width and center the block
      if (numCols <= maxStandardCols) {
          const totalContentWidth = numCols * standardColWidth;
          startX = (pdfWidth - totalContentWidth) / 2;
      } else {
          // If we have many columns, squeeze them into the available width
          finalColWidth = totalAvailableWidth / numCols;
          startX = margin;
      }
      
      pdf.setFontSize(12); // Larger title
      pdf.setTextColor(0);
      pdf.text(t.legendTitle, pdfWidth / 2, legendStartY + 5, { align: 'center' });

      const legendContentY = legendStartY + 10;
      const availableLegendHeight = maxLegendHeight - 10;
      
      // Base styling - REDUCED SIZE 30% as requested
      let titleFontSize = 8; // Was 11
      let detailFontSize = 5.9; // Reduced by ~10% (was 6.5)
      let lineSpacing = 3; // Reduced from 4 to bring lines closer
      
      // If columns are squeezed too small (below ~40mm), scale down text further
      if (finalColWidth < 40) { 
          const scale = finalColWidth / 40;
          titleFontSize = Math.max(5, titleFontSize * scale);
          detailFontSize = Math.max(4, detailFontSize * scale);
          lineSpacing = lineSpacing * scale;
      }

      activePorts.forEach((stat, index) => {
          const colIndex = Math.floor(index / rowLimit);
          const rowIndex = index % rowLimit;
          
          const itemX = startX + (colIndex * finalColWidth);
          const itemY = legendContentY + (rowIndex * (availableLegendHeight / rowLimit));
          
          // Color Box - REDUCED SIZE 40% as requested
          // Decoupled from font size to be explicitly smaller
          const boxSize = 6; 
          
          const finalColor = backupMap[stat.id] ? darkenColor(stat.color, 0.3) : stat.color;
            
          pdf.setFillColor(finalColor);
          pdf.rect(itemX, itemY, boxSize, boxSize, 'F');
          
          // Draw Port ID inside the colored box
          pdf.setTextColor(255, 255, 255);
          pdf.setFontSize(6);
          pdf.setFont(undefined, 'bold');
          const idText = stat.shortLabel;
          const textWidth = pdf.getTextWidth(idText);
          const textXOffset = (boxSize - textWidth) / 2;
          const textYOffset = (boxSize / 2) + 2.0; 
          pdf.text(idText, itemX + textXOffset, itemY + textYOffset);
          
          // Text Info
          // Move text closer by 50% (gap reduced from 3 to 1.5)
          const textX = itemX + boxSize + 1.5;
          
          // Line 1: Name (Bold)
          pdf.setFontSize(titleFontSize);
          pdf.setFont(undefined, 'bold');
          pdf.setTextColor(0);
          // Use short label in PDF for clarity or full name?
          // Usually full name. "Sortida A1: Main Screen"
          pdf.text(`${stat.name}`, textX, itemY + (boxSize/2));
          
          // Line 2: Details
          pdf.setFontSize(detailFontSize);
          pdf.setFont(undefined, 'normal');
          pdf.setTextColor(80);
          
          // Calculate percentage of capacity
          const percent = (stat.totalPixels / MAX_PIXELS_PER_PORT) * 100;

          // Remove Model from legend, show Percentage instead of total pixels
          const details = `${t.modules}: ${stat.moduleCount} | ${percent.toFixed(1)}% | ${stat.boundingBox.width}x${stat.boundingBox.height}`;
          pdf.text(details, textX, itemY + (boxSize/2) + lineSpacing);
      });

      pdf.save(`${projectTitle || 'led_layout'}.pdf`);
    } catch (error) {
      console.error("PDF Export Error", error);
      alert(t.pdfError);
    }
  };

  return (
    <div className="flex h-screen w-full bg-gray-900 text-white font-sans overflow-hidden">
      <Sidebar 
        projectTitle={projectTitle}
        setProjectTitle={setProjectTitle}
        projectAuthor={projectAuthor}
        setProjectAuthor={setProjectAuthor}
        gridSize={gridSize}
        setGridSize={setGridSize}
        moduleRes={moduleRes}
        setModuleRes={setModuleRes}
        activePortId={activePortId}
        setActivePortId={setActivePortId}
        portStats={portStats}
        portCount={portCount}
        onPortCountChange={handlePortCountChange}
        controllerCount={controllerCount}
        onControllerCountChange={handleControllerCountChange}
        onUpdatePortName={handleUpdatePortName}
        onUpdatePortColor={handleUpdatePortColor}
        onExportPdf={handleExportPDF}
        onSaveProject={handleSaveProject}
        onLoadProject={handleLoadProject}
        language={language}
        setLanguage={setLanguage}
        backupMap={backupMap}
        onSetBackupSource={handleSetBackupSource}
        logo={logo}
        onLogoUpload={setLogo}
        onClearPort={handleClearPort}
        presetLogos={[
            { name: "AVL R", src: LOGO_AVLR },
            { name: "AVL", src: LOGO_AVL }
        ]}
        t={t}
      />
      <GridCanvas 
        projectTitle={projectTitle}
        gridSize={gridSize}
        assignments={assignments}
        activePortId={activePortId}
        portStats={portStats}
        onModuleClick={handleModuleClick}
        onModuleRightClick={handleModuleRightClick}
        logo={logo}
        t={t}
        backupMap={backupMap}
      />
    </div>
  );
}

export default App;
