
import React, { useRef, useState } from 'react';
import { GridSize, ModuleResolution, PortUsage, MAX_PIXELS_PER_PORT, CABINET_PRESETS, PORT_PALETTE } from '../types';
import { Settings, Monitor, Trash2, AlertTriangle, PlusCircle, LayoutGrid, Edit2, Maximize, FileText, Download, Globe, ShieldCheck, ArrowRightLeft, Upload, Image as ImageIcon, Box, Save, FolderOpen, User, Eraser, Palette, Server } from 'lucide-react';
import { Language } from '../translations';

interface SidebarProps {
  projectTitle: string;
  setProjectTitle: (title: string) => void;
  projectAuthor: string;
  setProjectAuthor: (author: string) => void;
  gridSize: GridSize;
  setGridSize: (size: GridSize) => void;
  moduleRes: ModuleResolution;
  setModuleRes: (res: ModuleResolution) => void;
  activePortId: number;
  setActivePortId: (id: number) => void;
  portStats: PortUsage[];
  portCount: number;
  onPortCountChange: (count: number) => void;
  controllerCount: number;
  onControllerCountChange: (count: number) => void;
  onUpdatePortName: (id: number, name: string) => void;
  onUpdatePortColor?: (id: number, color: string) => void;
  onExportPdf: () => void;
  onSaveProject: () => void;
  onLoadProject: (file: File) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  backupMap: Record<number, number>;
  onSetBackupSource: (backupId: number, sourceId: number | null) => void;
  logo: string | null;
  onLogoUpload: (logo: string | null) => void;
  onClearPort: (portId: number) => void;
  presetLogos: { name: string; src: string }[];
  t: any;
}

export const Sidebar: React.FC<SidebarProps> = ({
  projectTitle,
  setProjectTitle,
  projectAuthor,
  setProjectAuthor,
  gridSize,
  setGridSize,
  moduleRes,
  setModuleRes,
  activePortId,
  setActivePortId,
  portStats,
  portCount,
  onPortCountChange,
  controllerCount,
  onControllerCountChange,
  onUpdatePortName,
  onUpdatePortColor,
  onExportPdf,
  onSaveProject,
  onLoadProject,
  language,
  setLanguage,
  backupMap,
  onSetBackupSource,
  logo,
  onLogoUpload,
  onClearPort,
  presetLogos,
  t
}) => {
  const totalWidth = gridSize.cols * moduleRes.width;
  const totalHeight = gridSize.rows * moduleRes.height;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const projectLoadInputRef = useRef<HTMLInputElement>(null);
  
  // State to track which color picker is open
  const [colorPickerPortId, setColorPickerPortId] = useState<number | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onLogoUpload(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleProjectLoad = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onLoadProject(file);
    }
    // Reset input so same file can be selected again if needed
    if (event.target) event.target.value = '';
  };

  // Determine current preset based on dimensions
  const currentPreset = CABINET_PRESETS.find(
    p => p.width === moduleRes.width && p.height === moduleRes.height
  )?.name || 'custom';

  const handlePresetChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedName = e.target.value;
    if (selectedName === 'custom') return;
    
    const preset = CABINET_PRESETS.find(p => p.name === selectedName);
    if (preset) {
      setModuleRes({ width: preset.width, height: preset.height });
    }
  };

  return (
    <div className="w-40 md:w-80 bg-gray-900 text-white flex flex-col border-r border-gray-700 h-screen print:hidden transition-all duration-300">
      {/* Fixed Header */}
      <div className="p-2 md:p-4 border-b border-gray-700 bg-gray-800/50 shrink-0">
        <div className="flex justify-between items-start mb-2">
          <div>
            <h1 className="text-md md:text-xl font-bold flex items-center gap-2">
              <Monitor className="text-blue-400 w-4 h-4 md:w-6 md:h-6" />
              <span className="hidden md:inline">{t.appTitle}</span>
            </h1>
            <p className="text-[10px] md:text-xs text-gray-400 mt-1 hidden md:block">{t.appSubtitle}</p>
          </div>
          <div className="flex gap-1 md:gap-2">
             <button 
                onClick={onSaveProject}
                className="bg-emerald-700 hover:bg-emerald-600 p-1.5 md:p-2 rounded text-white transition-colors"
                title={t.saveProject}
              >
                <Save size={16} />
              </button>
              <button 
                onClick={() => projectLoadInputRef.current?.click()}
                className="bg-amber-700 hover:bg-amber-600 p-1.5 md:p-2 rounded text-white transition-colors"
                title={t.loadProject}
              >
                <FolderOpen size={16} />
              </button>
              <input 
                type="file" 
                ref={projectLoadInputRef} 
                onChange={handleProjectLoad} 
                accept=".json" 
                className="hidden" 
              />
              <button 
                onClick={onExportPdf}
                className="bg-blue-600 hover:bg-blue-500 p-1.5 md:p-2 rounded text-white transition-colors"
                title={t.exportPdf}
              >
                <Download size={16} />
              </button>
          </div>
        </div>
        
        {/* Language Selector */}
        <div className="flex items-center gap-2 bg-gray-900/50 p-1.5 rounded border border-gray-700">
          <Globe size={14} className="text-gray-500 ml-1" />
          <select 
            value={language}
            onChange={(e) => setLanguage(e.target.value as Language)}
            className="bg-transparent text-xs w-full focus:outline-none text-gray-300 cursor-pointer"
          >
            <option value="ca" className="text-gray-900 bg-white">Català</option>
            <option value="es" className="text-gray-900 bg-white">Español</option>
            <option value="en" className="text-gray-900 bg-white">English</option>
          </select>
        </div>
      </div>

      {/* Scrollable Content (Config + List) */}
      <div className="flex-1 overflow-y-auto p-2 md:p-4 space-y-4 md:space-y-6">
        
        {/* Project Title Input */}
        <div>
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 md:mb-3 flex items-center gap-2">
            <FileText size={14} /> <span className="hidden md:inline">{t.projectTitle}</span>
          </h2>
          <input
            type="text"
            value={projectTitle}
            onChange={(e) => setProjectTitle(e.target.value)}
            className="w-full bg-gray-800 border border-gray-600 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-blue-500 transition-colors text-white placeholder-gray-500"
            placeholder={t.projectTitlePlaceholder}
          />
        </div>

        {/* Project Author Input */}
        <div>
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 md:mb-3 flex items-center gap-2">
            <User size={14} /> <span className="hidden md:inline">{t.projectAuthor}</span>
          </h2>
          <input
            type="text"
            value={projectAuthor}
            onChange={(e) => setProjectAuthor(e.target.value)}
            className="w-full bg-gray-800 border border-gray-600 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-blue-500 transition-colors text-white placeholder-gray-500"
            placeholder={t.projectAuthorPlaceholder}
          />
        </div>

         {/* Logo Upload & Presets */}
         <div>
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 md:mb-3 flex items-center gap-2">
            <ImageIcon size={14} /> <span className="hidden md:inline">{t.logo}</span>
          </h2>
          
          {/* Presets Selection */}
          <div className="mb-3">
             <label className="text-[10px] uppercase text-gray-500 mb-1 block">{t.presets}</label>
             <div className="flex gap-2">
                {presetLogos.map(preset => (
                   <div 
                      key={preset.name}
                      onClick={() => onLogoUpload(preset.src)}
                      className={`
                         bg-white rounded p-1 cursor-pointer border-2 transition-all
                         ${logo === preset.src ? 'border-blue-500 ring-2 ring-blue-500/30' : 'border-transparent opacity-70 hover:opacity-100'}
                      `}
                      title={preset.name}
                   >
                      <img src={preset.src} alt={preset.name} className="h-6 w-auto" />
                   </div>
                ))}
             </div>
          </div>

          {/* Custom Upload */}
          <div className="flex items-center gap-3">
            {logo && !presetLogos.some(p => p.src === logo) ? (
              <div className="relative group flex-1 bg-gray-800/50 p-2 rounded border border-gray-700">
                 <p className="text-[10px] text-gray-400 mb-1 uppercase">{t.custom}</p>
                <img src={logo} alt="Custom Logo" className="h-8 w-auto rounded bg-white p-1" />
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute top-2 right-2 bg-black/50 p-1 rounded hover:bg-black/70 transition-colors"
                  title={t.changeLogo}
                >
                  <Edit2 size={12} className="text-white" />
                </button>
              </div>
            ) : (
               <button 
                onClick={() => fileInputRef.current?.click()}
                className="w-full flex items-center justify-center gap-2 text-xs bg-gray-800 hover:bg-gray-700 border border-gray-600 px-3 py-2 rounded transition-colors text-gray-300"
               >
                 <Upload size={12} /> <span>{t.uploadLogo}</span>
               </button>
            )}
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              accept="image/*" 
              className="hidden" 
            />
          </div>
        </div>

        <div>
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 md:mb-3 flex items-center gap-2">
            <Settings size={14} /> <span className="hidden md:inline">{t.gridConfig}</span>
          </h2>
          <div className="grid grid-cols-2 gap-2 md:gap-3 mb-3">
            <div>
              <label className="text-[10px] uppercase text-gray-500 mb-1 block">{t.cols}</label>
              <input
                type="number"
                min={1}
                max={50}
                value={gridSize.cols}
                onChange={(e) => setGridSize({ ...gridSize, cols: Math.max(1, parseInt(e.target.value) || 1) })}
                className="w-full bg-gray-800 border border-gray-600 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>
            <div>
              <label className="text-[10px] uppercase text-gray-500 mb-1 block">{t.rows}</label>
              <input
                type="number"
                min={1}
                max={50}
                value={gridSize.rows}
                onChange={(e) => setGridSize({ ...gridSize, rows: Math.max(1, parseInt(e.target.value) || 1) })}
                className="w-full bg-gray-800 border border-gray-600 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>
          </div>
          
          {/* Total Dimensions Calculation */}
          <div className="bg-gray-800/50 rounded p-2 border border-gray-700 flex items-center justify-between">
            <div className="flex items-center gap-2 text-gray-400">
              <Maximize size={14} />
              <span className="text-[10px] uppercase hidden md:inline">{t.totalPixels}</span>
            </div>
            <div className="font-mono text-xs md:text-sm text-blue-300">
              {totalWidth} <span className="text-gray-500">x</span> {totalHeight}
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 md:mb-3 flex items-center gap-2">
             <LayoutGrid size={14} /> <span className="hidden md:inline">{t.moduleDim}</span>
          </h2>
          
          {/* Preset Selector */}
          <div className="mb-3">
             <label className="text-[10px] uppercase text-gray-500 mb-1 block flex items-center gap-1">
               <Box size={10} /> {t.cabinetModel}
             </label>
             <select
               value={currentPreset}
               onChange={handlePresetChange}
               className="w-full bg-gray-800 border border-gray-600 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-blue-500 transition-colors text-gray-200"
             >
               <option value="custom" className="text-gray-400 bg-gray-900">{t.custom}</option>
               {CABINET_PRESETS.map(preset => (
                 <option key={preset.name} value={preset.name} className="bg-gray-900 text-white">
                   {preset.name} ({preset.width}x{preset.height})
                 </option>
               ))}
             </select>
          </div>

          <div className="grid grid-cols-2 gap-2 md:gap-3">
            <div>
              <label className="text-[10px] uppercase text-gray-500 mb-1 block">{t.width} (px)</label>
              <input
                type="number"
                min={1}
                value={moduleRes.width}
                onChange={(e) => setModuleRes({ ...moduleRes, width: Math.max(1, parseInt(e.target.value) || 1) })}
                className="w-full bg-gray-800 border border-gray-600 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>
            <div>
              <label className="text-[10px] uppercase text-gray-500 mb-1 block">{t.height} (px)</label>
              <input
                type="number"
                min={1}
                value={moduleRes.height}
                onChange={(e) => setModuleRes({ ...moduleRes, height: Math.max(1, parseInt(e.target.value) || 1) })}
                className="w-full bg-gray-800 border border-gray-600 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>
          </div>
        </div>

        {/* Port Selection & Legend Section */}
        <div>
            <div className="flex flex-col mb-3 space-y-3">
                <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{t.portsLegend}</h2>
                
                {/* Controller Count Selection */}
                <div className="bg-gray-800/50 p-2 rounded border border-gray-700">
                    <label className="text-[10px] uppercase text-gray-500 mb-1 block flex items-center gap-1">
                        <Server size={10} /> {t.controllerCountLabel}
                    </label>
                    <div className="flex gap-2 bg-gray-900 p-1 rounded">
                        <button 
                            className={`flex-1 text-xs py-1 rounded transition-colors ${controllerCount === 1 ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}
                            onClick={() => onControllerCountChange(1)}
                        >
                            1
                        </button>
                         <button 
                            className={`flex-1 text-xs py-1 rounded transition-colors ${controllerCount === 2 ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}
                            onClick={() => onControllerCountChange(2)}
                        >
                            2
                        </button>
                    </div>
                </div>

                {/* Port Count Input */}
                <div className="bg-gray-800/50 p-2 rounded border border-gray-700">
                    <label className="text-[10px] uppercase text-gray-500 mb-1 block">{t.portCountLabel}</label>
                    <input 
                        type="number" 
                        min={1}
                        max={50}
                        value={portCount}
                        onChange={(e) => onPortCountChange(Math.max(1, parseInt(e.target.value) || 1))}
                        className="w-full bg-gray-900 border border-gray-600 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-blue-500 text-white"
                    />
                </div>
            </div>
            
            <div className="space-y-3">
            {portStats.map((stat) => {
                const isOverLimit = stat.totalPixels > MAX_PIXELS_PER_PORT;
                const percent = Math.min(100, (stat.totalPixels / MAX_PIXELS_PER_PORT) * 100);
                const isActive = activePortId === stat.id;
                const backupSourceId = backupMap[stat.id]; // ID of the port this one is backing up
                const isBackup = backupSourceId !== undefined;

                return (
                <div
                    key={stat.id}
                    className={`w-full text-left rounded-lg border-2 transition-all group relative overflow-visible ${
                    isActive
                        ? 'bg-gray-800 border-blue-500 shadow-lg shadow-blue-900/20'
                        : 'bg-gray-800/30 border-gray-800 hover:bg-gray-800 hover:border-gray-700'
                    }`}
                >
                    {/* CLICKABLE HEADER AREA: Only clicking here selects the port */}
                    <div 
                        className="p-2 md:p-3 pb-0 cursor-pointer"
                        onClick={() => setActivePortId(stat.id)}
                    >
                        {/* Header: ID and Editable Name */}
                        <div className="flex items-center gap-2 mb-3 relative">
                        
                        {/* Color Picker Trigger */}
                        <div 
                            className="w-6 h-6 rounded flex items-center justify-center text-xs font-bold text-white shrink-0 relative cursor-pointer hover:ring-2 hover:ring-white/50 transition-all"
                            style={{ backgroundColor: stat.color }}
                            onClick={(e) => {
                                e.stopPropagation(); // Don't select port just by clicking color
                                if (!isBackup && onUpdatePortColor) {
                                    setColorPickerPortId(colorPickerPortId === stat.id ? null : stat.id);
                                }
                            }}
                            title={isBackup ? "Color inherited from source" : "Click to change color"}
                        >
                            {/* Display Short Label (e.g., A1) instead of ID */}
                            {stat.shortLabel}
                            {isBackup && (
                                <div className="absolute -top-1 -right-1 bg-white rounded-full p-0.5 shadow-sm">
                                    <ArrowRightLeft size={8} className="text-black" />
                                </div>
                            )}
                        </div>

                        {/* COLOR PICKER POPOVER */}
                        {!isBackup && colorPickerPortId === stat.id && (
                             <div 
                                className="absolute top-8 left-0 z-[100] bg-gray-800 p-2 rounded-lg shadow-2xl border border-gray-600 w-48"
                                onClick={(e) => e.stopPropagation()}
                             >
                                 <div className="grid grid-cols-4 gap-2">
                                     {PORT_PALETTE.map((color) => (
                                         <div 
                                            key={color}
                                            className="w-8 h-8 rounded-full cursor-pointer hover:scale-110 transition-transform border-2 border-transparent hover:border-white"
                                            style={{ backgroundColor: color }}
                                            onClick={() => {
                                                if (onUpdatePortColor) onUpdatePortColor(stat.id, color);
                                                setColorPickerPortId(null);
                                            }}
                                         />
                                     ))}
                                 </div>
                                 {/* Triangle Pointer */}
                                 <div className="absolute -top-2 left-2 w-0 h-0 border-l-[8px] border-l-transparent border-r-[8px] border-r-transparent border-b-[8px] border-b-gray-600"></div>
                             </div>
                        )}
                        
                        {/* Backdrop to close picker */}
                        {colorPickerPortId === stat.id && (
                            <div 
                                className="fixed inset-0 z-[90] bg-transparent"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setColorPickerPortId(null);
                                }}
                            />
                        )}
                        
                        <input 
                            type="text"
                            value={stat.name}
                            onChange={(e) => onUpdatePortName(stat.id, e.target.value)}
                            onClick={(e) => e.stopPropagation()}
                            disabled={isBackup}
                            className={`flex-1 bg-transparent border-b border-transparent focus:border-blue-500 text-sm font-medium focus:outline-none px-1 py-0.5 disabled:opacity-70 disabled:cursor-not-allowed min-w-0 ${isActive ? 'text-white' : 'text-gray-300'}`}
                            placeholder={stat.name} // Fallback
                        />
                        
                        {isActive && !isBackup && (
                            <Edit2 size={10} className="text-gray-500 opacity-50 hidden md:block" />
                        )}
                        </div>
                        
                        {isBackup && (
                            <div className="text-[10px] text-blue-300 mb-2 italic flex items-center gap-1 bg-blue-900/20 p-1 rounded">
                                <ArrowRightLeft size={10} /> {t.backupOf} {portStats.find(p => p.id === backupSourceId)?.shortLabel || backupSourceId}
                            </div>
                        )}
                        
                        {/* Stats Grid */}
                        <div className="grid grid-cols-2 gap-2 mb-2 text-[10px] md:text-xs">
                        {/* Module Count */}
                        <div className="bg-gray-900/50 rounded px-2 py-1">
                            <span className="text-gray-500 block text-[8px] md:text-[10px] uppercase">{t.modules}</span>
                            <span className="font-mono font-medium text-gray-200">{stat.moduleCount}</span>
                        </div>

                        {/* Dimensions */}
                        <div className="bg-gray-900/50 rounded px-2 py-1">
                            <span className="text-gray-500 block text-[8px] md:text-[10px] uppercase">{t.dimensions}</span>
                            <span className="font-mono font-medium text-gray-200 flex items-center gap-1">
                            {stat.boundingBox.width}<span className="text-gray-600">x</span>{stat.boundingBox.height}
                            </span>
                        </div>

                        {/* Total Pixels */}
                        <div className={`col-span-2 bg-gray-900/50 rounded px-2 py-1 ${isOverLimit ? 'ring-1 ring-red-500/50' : ''}`}>
                            <div className="flex justify-between items-end">
                                <span className="text-gray-500 block text-[8px] md:text-[10px] uppercase">{t.totalPixels}</span>
                                <span className={`font-mono font-medium ${isOverLimit ? 'text-red-400' : 'text-gray-200'}`}>
                                {stat.totalPixels.toLocaleString()}
                                </span>
                            </div>
                        </div>
                        </div>
                        
                        {/* Progress Bar */}
                        <div className="w-full h-1.5 bg-gray-900 rounded-full overflow-hidden mb-2">
                        <div 
                            className={`h-full transition-all duration-500 ease-out ${isOverLimit ? 'bg-red-500' : ''}`}
                            style={{ 
                            width: `${percent}%`, 
                            backgroundColor: isOverLimit ? undefined : stat.color 
                            }}
                        />
                        </div>
                        
                        {isOverLimit && (
                        <div className="flex items-center gap-1 mb-2 text-[10px] text-red-400 font-medium animate-pulse">
                            <AlertTriangle size={12} />
                            <span>{t.overLimit}</span>
                        </div>
                        )}
                    </div>

                    {/* CONTROLS AREA: High Z-Index to ensure clicks are captured */}
                    <div 
                        className="relative z-50 px-2 md:px-3 pb-3 pt-1 flex justify-between items-center border-t border-gray-700 bg-gray-800/50"
                        onClick={(e) => e.stopPropagation()} // Trap clicks here
                    >
                         {/* Backup Checkbox & Dropdown Controls */}
                         <div className="flex items-center gap-2 flex-1">
                            <label className="flex items-center gap-2 text-[10px] cursor-pointer select-none text-gray-400 hover:text-gray-200">
                                <input 
                                    type="checkbox" 
                                    checked={isBackup} 
                                    onChange={(e) => {
                                        if (e.target.checked) {
                                            // Try to auto-select first valid available port
                                            const firstValid = portStats.find(p => 
                                                p.id !== stat.id && 
                                                backupMap[p.id] === undefined &&
                                                !Object.values(backupMap).includes(p.id)
                                            );
                                            if (firstValid) {
                                                onSetBackupSource(stat.id, firstValid.id);
                                            } else {
                                                alert(t.noBackupAvailable);
                                                e.target.checked = false;
                                            }
                                        } else {
                                            // Turn off backup -> Restore original
                                            onSetBackupSource(stat.id, null);
                                        }
                                    }}
                                    className="accent-blue-500 w-3 h-3"
                                />
                                <span className="uppercase font-semibold hidden md:inline">{t.backup}</span>
                                <span className="uppercase font-semibold md:hidden">BKP</span>
                            </label>

                            {isBackup && (
                                <select
                                    value={backupSourceId}
                                    onChange={(e) => onSetBackupSource(stat.id, parseInt(e.target.value))}
                                    className="bg-blue-900 text-white text-[10px] border border-blue-600 rounded py-1 px-1 focus:outline-none w-12 md:w-16 text-center"
                                >
                                    <option disabled>{t.selectSource}</option>
                                    {portStats.map(p => {
                                        // Filter out self
                                        if (p.id === stat.id) return null;
                                        
                                        // Filter out ports that are backups themselves (avoid chains)
                                        if (backupMap[p.id] !== undefined) return null;

                                        // Filter out ports that already have a DIFFERENT backup (allow current selection)
                                        const isBackedUpBySomeoneElse = Object.entries(backupMap).some(([bId, srcId]) => {
                                            return parseInt(bId) !== stat.id && srcId === p.id;
                                        });
                                        
                                        if (isBackedUpBySomeoneElse) return null;

                                        return (
                                            <option key={p.id} value={p.id} className="bg-white text-black">
                                                {p.shortLabel}
                                            </option>
                                        );
                                    })}
                                </select>
                            )}
                        </div>

                        {/* Clear Port Button - Explicitly separate */}
                        <button 
                            type="button"
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                onClearPort(stat.id);
                            }}
                            className="flex items-center gap-1 text-[10px] text-red-400 hover:text-white hover:bg-red-600 border border-red-900/30 hover:border-red-500 p-2 rounded transition-all shadow-sm"
                            title={t.clearOutput}
                        >
                            <Eraser size={14} />
                            <span className="hidden md:inline">{t.clearOutput}</span>
                        </button>
                    </div>

                </div>
                );
            })}
            </div>
        </div>
      </div>
    </div>
  );
};