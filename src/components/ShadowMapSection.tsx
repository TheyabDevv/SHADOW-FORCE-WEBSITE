import React, { useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Plus,
  Layers,
  MapPin,
  Trash2,
  X,
  Crosshair,
  ShieldAlert,
  Eye,
  AlertTriangle,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { MapMarker, MarkerCategory, MarkerVerification } from '../types';
import { SHADOW_FORCE_IDENTITY } from '../data/intelligenceData';

interface ShadowMapSectionProps {
  markers: MapMarker[];
  onAddMarker: (marker: Omit<MapMarker, 'id' | 'createdAt'>) => void;
  onDeleteMarker: (id: string) => void;
  onUpdateMarker: (marker: MapMarker) => void;
}

// Match the natural 3:4 aspect ratio of the GTA 5 Los Santos & Blaine County tactical map
const MAP_W = 1200;
const MAP_H = 1600;
const GTA5_MAP_SRC = '/src/assets/images/gta5_tactical_map_1797886979606.jpg';

const CATEGORY_META: Record<
  MarkerCategory,
  { label: string; color: string; stroke: string; icon: React.ReactNode }
> = {
  evidence: {
    label: 'Evidence',
    color: 'text-sky-300',
    stroke: '#38bdf8',
    icon: <MapPin className="h-3.5 w-3.5" />,
  },
  surveillance: {
    label: 'Surveillance',
    color: 'text-cyan-300',
    stroke: '#22d3ee',
    icon: <Eye className="h-3.5 w-3.5" />,
  },
  location: {
    label: 'Location',
    color: 'text-blue-300',
    stroke: '#60a5fa',
    icon: <Crosshair className="h-3.5 w-3.5" />,
  },
  alert: {
    label: 'Alert',
    color: 'text-amber-300',
    stroke: '#fbbf24',
    icon: <AlertTriangle className="h-3.5 w-3.5" />,
  },
};

const VERIFICATION_OPTIONS: MarkerVerification[] = [
  'UNVERIFIED',
  'PENDING VERIFICATION',
  'UNDER INVESTIGATION',
  'CONFIRMED',
];

// Geographic sector reference labels (off by default to keep map minimal unless toggled)
const GTA5_REGION_LABELS: { x: number; y: number; name: string }[] = [
  { x: 575, y: 155, name: 'PALETO BAY' },
  { x: 645, y: 315, name: 'MT. CHILIAD' },
  { x: 875, y: 375, name: 'GRAPESEED' },
  { x: 695, y: 475, name: 'ALAMO SEA' },
  { x: 840, y: 540, name: 'SANDY SHORES' },
  { x: 280, y: 615, name: 'FORT ZANCUDO' },
  { x: 590, y: 920, name: 'VINEWOOD HILLS' },
  { x: 585, y: 1185, name: 'LOS SANTOS' },
  { x: 410, y: 1440, name: 'LSIA' },
  { x: 745, y: 1455, name: 'TERMINAL DOCKS' },
];

export const ShadowMapSection: React.FC<ShadowMapSectionProps> = ({
  markers,
  onAddMarker,
  onDeleteMarker,
  onUpdateMarker,
}) => {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0, panX: 0, panY: 0 });
  const didDragRef = useRef(false);
  const mapStageRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);

  const [mapFailed, setMapFailed] = useState(false);
  const [cursorCoords, setCursorCoords] = useState({ x: 600, y: 800 });
  const [placeMode, setPlaceMode] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showLayersMenu, setShowLayersMenu] = useState(false);

  const [layers, setLayers] = useState({
    grid: true,
    radar: true,
    regions: false,
    border: true,
  });

  const [categoryFilter, setCategoryFilter] = useState<MarkerCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal state for creating / editing a marker
  const [draftCoord, setDraftCoord] = useState<{ x: number; y: number } | null>(null);
  const [editingMarker, setEditingMarker] = useState<MapMarker | null>(null);
  const [selectedMarkerId, setSelectedMarkerId] = useState<string | null>(null);

  const [formTitle, setFormTitle] = useState('');
  const [formCategory, setFormCategory] = useState<MarkerCategory>('evidence');
  const [formVerification, setFormVerification] =
    useState<MarkerVerification>('UNVERIFIED');
  const [formNotes, setFormNotes] = useState('');

  const filteredMarkers = useMemo(() => {
    return markers.filter((m) => {
      if (categoryFilter !== 'all' && m.category !== categoryFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          m.title.toLowerCase().includes(q) ||
          m.notes.toLowerCase().includes(q) ||
          m.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [markers, categoryFilter, searchQuery]);

  const clientToMapCoord = (clientX: number, clientY: number) => {
    const stage = mapStageRef.current;
    if (!stage) return { x: Math.round(MAP_W / 2), y: Math.round(MAP_H / 2) };
    const rect = stage.getBoundingClientRect();
    const normX = (clientX - rect.left) / rect.width;
    const normY = (clientY - rect.top) / rect.height;
    const x = Math.max(0, Math.min(MAP_W, Math.round(normX * MAP_W)));
    const y = Math.max(0, Math.min(MAP_H, Math.round(normY * MAP_H)));
    return { x, y };
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.18 : -0.18;
    setZoom((prev) => Math.max(0.85, Math.min(4.2, Number((prev + delta).toFixed(2)))));
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    setIsDragging(true);
    didDragRef.current = false;
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const coord = clientToMapCoord(e.clientX, e.clientY);
    setCursorCoords(coord);

    if (!isDragging) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    if (Math.hypot(dx, dy) > 5) {
      didDragRef.current = true;
    }
    setPan({
      x: Math.max(-1100, Math.min(1100, dragStartRef.current.panX + dx)),
      y: Math.max(-1200, Math.min(1200, dragStartRef.current.panY + dy)),
    });
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    setIsDragging(false);
    if (placeMode && !didDragRef.current) {
      const coord = clientToMapCoord(e.clientX, e.clientY);
      setEditingMarker(null);
      setDraftCoord(coord);
      setFormTitle('');
      setFormCategory('evidence');
      setFormVerification('UNVERIFIED');
      setFormNotes('');
      setPlaceMode(false);
    }
  };

  const handleSaveMarker = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = formTitle.trim();
    if (!cleanTitle) return;

    if (editingMarker) {
      onUpdateMarker({
        ...editingMarker,
        title: cleanTitle,
        category: formCategory,
        verification: formVerification,
        notes: formNotes.trim(),
      });
      setSelectedMarkerId(editingMarker.id);
    } else if (draftCoord) {
      onAddMarker({
        x: draftCoord.x,
        y: draftCoord.y,
        title: cleanTitle,
        category: formCategory,
        verification: formVerification,
        notes: formNotes.trim(),
      });
    }
    setDraftCoord(null);
    setEditingMarker(null);
  };

  const openEditMarker = (marker: MapMarker) => {
    setDraftCoord(null);
    setEditingMarker(marker);
    setFormTitle(marker.title);
    setFormCategory(marker.category);
    setFormVerification(marker.verification);
    setFormNotes(marker.notes);
  };

  const focusOnMarker = (marker: MapMarker) => {
    setSelectedMarkerId(marker.id);
    const targetZoom = 2.2;
    setZoom(targetZoom);

    const stage = mapStageRef.current;
    const viewport = viewportRef.current;
    if (!stage || !viewport) return;

    const baseW = stage.offsetWidth;
    const baseH = stage.offsetHeight;
    const offsetX = ((MAP_W / 2 - marker.x) / MAP_W) * baseW * targetZoom;
    const offsetY = ((MAP_H / 2 - marker.y) / MAP_H) * baseH * targetZoom;

    setPan({
      x: Math.max(-1100, Math.min(1100, Math.round(offsetX))),
      y: Math.max(-1200, Math.min(1200, Math.round(offsetY))),
    });
  };

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const selectedMarker = markers.find((m) => m.id === selectedMarkerId) || null;
  const markerScale = Math.max(0.45, Math.min(1, 1 / Math.sqrt(zoom)));

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.45 }}
      className="flex h-[calc(100vh-4rem)] w-full flex-col overflow-hidden bg-[#030b16]"
    >
      {/* Top Map Toolbar (GeoDome inspired) */}
      <div className="z-20 flex flex-wrap items-center justify-between gap-3 border-b border-sky-400/18 bg-[#07101c]/95 px-4 py-2.5 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            className="inline-flex cursor-pointer items-center gap-2 border border-sky-400/25 bg-[#0c1728] px-3 py-1.5 text-xs font-medium text-sky-200 transition-colors hover:border-sky-300/60 hover:text-white whitespace-nowrap shrink-0"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>{sidebarOpen ? 'Hide Panel' : 'Markers Panel'}</span>
          </button>

          <div className="hidden items-center gap-2 font-mono text-xs text-slate-400 sm:flex">
            <span className="text-sky-300">{SHADOW_FORCE_IDENTITY.city}</span>
            <span aria-hidden="true">/</span>
            <span>Los Santos &amp; Blaine County</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums text-slate-300">{markers.length} Markers</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPlaceMode((v) => !v)}
            className={`inline-flex cursor-pointer items-center gap-2 border px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              placeMode
                ? 'border-sky-300 bg-sky-500/25 text-white shadow-[0_0_16px_rgba(56,189,248,0.28)]'
                : 'border-sky-400/35 bg-sky-500/10 text-sky-200 hover:border-sky-300 hover:bg-sky-500/20'
            }`}
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{placeMode ? 'Click Map to Place' : 'Place Marker'}</span>
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setShowLayersMenu((v) => !v)}
              className="inline-flex cursor-pointer items-center gap-1.5 border border-sky-400/22 bg-[#0c1728] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-sky-300/60 hover:text-white whitespace-nowrap shrink-0"
            >
              <Layers className="h-3.5 w-3.5 text-sky-400" />
              <span>Layers</span>
            </button>

            <AnimatePresence>
              {showLayersMenu && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.16 }}
                  className="absolute right-0 top-10 z-40 w-52 border border-sky-400/28 bg-[#081220] p-3 shadow-2xl"
                >
                  <p className="mb-2 font-mono text-[10px] tracking-[0.16em] text-slate-400 uppercase">
                    Map Layers
                  </p>
                  {(
                    [
                      ['grid', 'Tactical Grid'],
                      ['radar', 'Radar Sweep'],
                      ['regions', 'Region Labels'],
                      ['border', 'Perimeter Frame'],
                    ] as const
                  ).map(([key, label]) => (
                    <label
                      key={key}
                      className="flex cursor-pointer items-center justify-between py-1.5 text-xs text-slate-200 hover:text-white"
                    >
                      <span>{label}</span>
                      <input
                        type="checkbox"
                        checked={layers[key]}
                        onChange={() =>
                          setLayers((prev) => ({ ...prev, [key]: !prev[key] }))
                        }
                        className="h-3.5 w-3.5 accent-sky-400"
                      />
                    </label>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Main Split Workspace: Left Panel + Interactive GTA 5 Tactical Map */}
      <div className="relative flex flex-1 overflow-hidden">
        {/* Left Evidence-Marking Sidebar */}
        <AnimatePresence initial={false}>
          {sidebarOpen && (
            <motion.aside
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 296, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="z-20 flex h-full shrink-0 flex-col overflow-hidden border-r border-sky-400/18 bg-[#07101c]/95 backdrop-blur-md max-md:absolute max-md:inset-y-0 max-md:left-0 max-md:shadow-2xl"
            >
              <div className="flex w-[296px] flex-1 flex-col overflow-hidden p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-display text-lg font-bold tracking-[0.08em] text-white uppercase">
                      Evidence Markers
                    </h3>
                    <p className="font-mono text-[10px] tracking-[0.16em] text-sky-300/75 uppercase">
                      {SHADOW_FORCE_IDENTITY.city} · Ready
                    </p>
                  </div>
                  <span className="font-mono text-xs tabular-nums text-sky-300">
                    {filteredMarkers.length}
                  </span>
                </div>

                {/* Search */}
                <div className="relative mt-4">
                  <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter markers..."
                    className="w-full border border-sky-400/18 bg-[#0b1524] py-2 pr-3 pl-8 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400/60 focus:outline-none"
                  />
                </div>

                {/* Category filter bar */}
                <div className="mt-3 grid grid-cols-5 gap-1">
                  {(['all', 'evidence', 'surveillance', 'location', 'alert'] as const).map(
                    (cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategoryFilter(cat)}
                        className={`cursor-pointer border py-1 text-[10px] font-medium uppercase transition-colors ${
                          categoryFilter === cat
                            ? 'border-sky-400 bg-sky-500/20 text-white'
                            : 'border-sky-400/12 bg-[#0a1322] text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {cat === 'all' ? 'All' : cat.slice(0, 4)}
                      </button>
                    ),
                  )}
                </div>

                {/* List or Empty State */}
                <div className="mt-4 flex-1 overflow-y-auto pr-1">
                  {markers.length === 0 ? (
                    <div className="flex h-full flex-col items-center justify-center border border-dashed border-sky-400/18 bg-[#091423]/60 p-5 text-center">
                      <MapPin className="h-8 w-8 text-sky-400/50" />
                      <p className="mt-3 font-display text-base font-semibold tracking-[0.08em] text-slate-100 uppercase">
                        Map Is Empty
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                        No locations, evidence, or markers have been added yet. Use Place
                        Marker to log intelligence directly on the {SHADOW_FORCE_IDENTITY.city}{' '}
                        map.
                      </p>
                      <button
                        type="button"
                        onClick={() => setPlaceMode(true)}
                        className="mt-4 inline-flex cursor-pointer items-center gap-1.5 border border-sky-400/40 bg-sky-500/10 px-3.5 py-2 text-xs font-medium text-sky-200 transition-colors hover:border-sky-300 hover:bg-sky-500/20"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add First Marker</span>
                      </button>
                    </div>
                  ) : filteredMarkers.length === 0 ? (
                    <p className="py-8 text-center text-xs text-slate-400">
                      No markers match the active filter.
                    </p>
                  ) : (
                    <div className="flex flex-col gap-2">
                      {filteredMarkers.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => focusOnMarker(m)}
                          className={`flex w-full cursor-pointer flex-col gap-1 border p-3 text-left transition-colors ${
                            selectedMarkerId === m.id
                              ? 'border-sky-400 bg-sky-500/15'
                              : 'border-sky-400/14 bg-[#0a1424] hover:border-sky-400/40'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`inline-flex items-center gap-1.5 font-mono text-[10px] tracking-wider uppercase ${CATEGORY_META[m.category].color}`}
                            >
                              {CATEGORY_META[m.category].icon}
                              {CATEGORY_META[m.category].label}
                            </span>
                            <span className="font-mono text-[10px] tabular-nums text-slate-500">
                              {m.x}, {m.y}
                            </span>
                          </div>
                          <p className="truncate text-xs font-semibold text-white">
                            {m.title}
                          </p>
                          <p className="font-mono text-[10px] tracking-wider text-slate-400 uppercase">
                            {m.verification}
                          </p>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Interactive GTA 5 Tactical Map Viewport */}
        <div
          ref={viewportRef}
          onWheel={handleWheel}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={() => setIsDragging(false)}
          className={`relative flex flex-1 items-center justify-center overflow-hidden bg-[#040e1a] select-none ${
            placeMode ? 'cursor-crosshair' : isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          {/* Ambient ocean tactical grid spanning entire viewport behind the island */}
          <div
            aria-hidden="true"
            className="sf-grid-bg pointer-events-none absolute inset-0 opacity-45"
          />

          {/* Ambient vignette */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 shadow-[inset_0_0_90px_rgba(2,6,14,0.88)]"
          />

          {/* Place-mode banner */}
          <AnimatePresence>
            {placeMode && (
              <motion.div
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                className="pointer-events-none absolute top-4 left-1/2 z-30 -translate-x-1/2 border border-sky-400/60 bg-[#071527]/95 px-4 py-2 font-mono text-xs tracking-[0.14em] text-sky-200 uppercase shadow-lg"
              >
                Click anywhere on the map to log a marker
              </motion.div>
            )}
          </AnimatePresence>

          {/* Subtle Empty Status Readout */}
          {markers.length === 0 && !placeMode && (
            <div className="pointer-events-none absolute top-4 left-4 z-20 flex items-center gap-2 border border-sky-400/25 bg-[#061222]/85 px-3 py-1.5 backdrop-blur-sm">
              <Crosshair className="h-3.5 w-3.5 text-sky-400" />
              <span className="font-mono text-[11px] tracking-[0.16em] text-sky-200/90 uppercase">
                {SHADOW_FORCE_IDENTITY.city} · Surveillance Grid Empty
              </span>
            </div>
          )}

          {/* Transformable GTA 5 Map Stage */}
          <div
            ref={mapStageRef}
            className={`relative aspect-[3/4] h-[94%] max-h-[1200px] w-auto shrink-0 ${
              isDragging ? '' : 'transition-transform duration-150 ease-out'
            }`}
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transformOrigin: 'center center',
            }}
          >
            {/* High-Resolution GTA 5 Los Santos & Blaine County Tactical Map */}
            {!mapFailed ? (
              <img
                src={GTA5_MAP_SRC}
                alt="DEEP TOWN — GTA 5 Los Santos and Blaine County Tactical Surveillance Map"
                referrerPolicy="no-referrer"
                draggable={false}
                onError={() => setMapFailed(true)}
                className="pointer-events-none h-full w-full object-contain"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center border border-sky-400/25 bg-[#061322] p-8 text-center">
                <Crosshair className="h-10 w-10 text-sky-400/60" />
                <p className="mt-3 font-display text-xl font-semibold tracking-wider text-white uppercase">
                  {SHADOW_FORCE_IDENTITY.city} Tactical Grid
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Surveillance image unavailable — grid remains active for markers.
                </p>
              </div>
            )}

            {/* Soft edge feathering so island blends smoothly into surrounding dark navy ocean */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 shadow-[inset_0_0_55px_24px_#040e1a]"
            />

            {/* Synchronized Tactical SVG Overlay (Grid, Radar Sweep, Optional Region Labels, Markers) */}
            <svg
              viewBox={`0 0 ${MAP_W} ${MAP_H}`}
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <defs>
                <radialGradient id="gta-radar-grad" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="rgba(56, 189, 248, 0.16)" />
                  <stop offset="100%" stopColor="rgba(56, 189, 248, 0)" />
                </radialGradient>
              </defs>

              {/* Tactical Grid Overlay */}
              {layers.grid && (
                <g>
                  {[240, 480, 720, 960].map((gx) => (
                    <line
                      key={`vx-${gx}`}
                      x1={gx}
                      y1={0}
                      x2={gx}
                      y2={MAP_H}
                      stroke="rgba(56, 189, 248, 0.11)"
                      strokeWidth="1"
                      strokeDasharray="6 8"
                    />
                  ))}
                  {[320, 640, 960, 1280].map((gy) => (
                    <line
                      key={`hy-${gy}`}
                      x1={0}
                      y1={gy}
                      x2={MAP_W}
                      y2={gy}
                      stroke="rgba(56, 189, 248, 0.11)"
                      strokeWidth="1"
                      strokeDasharray="6 8"
                    />
                  ))}
                </g>
              )}

              {/* Perimeter Border Frame */}
              {layers.border && (
                <rect
                  x="16"
                  y="16"
                  width={MAP_W - 32}
                  height={MAP_H - 32}
                  fill="none"
                  stroke="rgba(56, 189, 248, 0.24)"
                  strokeWidth="1.5"
                  strokeDasharray="12 8"
                />
              )}

              {/* Subtle Surveillance Radar Sweep */}
              {layers.radar && (
                <g transform={`translate(${MAP_W / 2}, ${MAP_H / 2 + 120})`}>
                  <circle
                    r="280"
                    fill="none"
                    stroke="rgba(56, 189, 248, 0.13)"
                    strokeWidth="1"
                  />
                  <circle
                    r="520"
                    fill="none"
                    stroke="rgba(56, 189, 248, 0.09)"
                    strokeWidth="1"
                    strokeDasharray="8 10"
                  />
                  <g className="animate-radar-spin" style={{ transformOrigin: '0px 0px' }}>
                    <path
                      d="M 0 0 L 0 -520 A 520 520 0 0 1 260 -450 Z"
                      fill="url(#gta-radar-grad)"
                    />
                    <line
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="-520"
                      stroke="rgba(56, 189, 248, 0.36)"
                      strokeWidth="1.5"
                    />
                  </g>
                </g>
              )}

              {/* Optional GTA 5 Geographic Region Labels (off by default) */}
              {layers.regions && (
                <g
                  fontFamily="JetBrains Mono, monospace"
                  fontSize="16"
                  fontWeight="600"
                  fill="rgba(186, 230, 253, 0.72)"
                  letterSpacing="2.5"
                  textAnchor="middle"
                >
                  {GTA5_REGION_LABELS.map((lbl) => (
                    <text key={lbl.name} x={lbl.x} y={lbl.y}>
                      {lbl.name}
                    </text>
                  ))}
                </g>
              )}

              {/* User-added Evidence Markers (strictly EMPTY by default) */}
              {filteredMarkers.map((marker) => {
                const isSelected = marker.id === selectedMarkerId;
                const strokeColor = CATEGORY_META[marker.category].stroke;

                return (
                  <g
                    key={marker.id}
                    transform={`translate(${marker.x}, ${marker.y}) scale(${markerScale})`}
                    className="pointer-events-auto cursor-pointer"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedMarkerId(marker.id);
                    }}
                  >
                    {isSelected && (
                      <circle
                        r="30"
                        fill="rgba(56,189,248,0.14)"
                        stroke={strokeColor}
                        strokeWidth="1.8"
                        strokeDasharray="5 4"
                      />
                    )}
                    <circle
                      r="16"
                      fill="rgba(4, 14, 28, 0.9)"
                      stroke={strokeColor}
                      strokeWidth="2.4"
                    />
                    <circle r="5.5" fill={strokeColor} />
                    <rect
                      x="22"
                      y="-16"
                      width={Math.min(240, Math.max(100, marker.title.length * 8.5 + 24))}
                      height="32"
                      fill="rgba(4, 12, 24, 0.94)"
                      stroke={strokeColor}
                      strokeWidth="1.2"
                    />
                    <text
                      x="32"
                      y="5"
                      fill="#e8eef7"
                      fontFamily="JetBrains Mono, monospace"
                      fontSize="13"
                    >
                      {marker.title.length > 22
                        ? `${marker.title.slice(0, 22)}…`
                        : marker.title}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Right Zoom Controls */}
          <div className="z-20 absolute top-4 right-4 flex flex-col border border-sky-400/25 bg-[#071220]/90 backdrop-blur-sm">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(4.2, Number((z + 0.3).toFixed(2))))}
              aria-label="Zoom in"
              className="flex h-9 w-9 cursor-pointer items-center justify-center border-b border-sky-400/18 text-sky-200 transition-colors hover:bg-sky-500/20 hover:text-white"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.85, Number((z - 0.3).toFixed(2))))}
              aria-label="Zoom out"
              className="flex h-9 w-9 cursor-pointer items-center justify-center border-b border-sky-400/18 text-sky-200 transition-colors hover:bg-sky-500/20 hover:text-white"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={resetView}
              aria-label="Reset map view"
              className="flex h-9 w-9 cursor-pointer items-center justify-center text-sky-200 transition-colors hover:bg-sky-500/20 hover:text-white"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>

          {/* Bottom Coordinate & Zoom Readout */}
          <div className="pointer-events-none absolute right-4 bottom-4 z-20 flex items-center gap-4 border border-sky-400/22 bg-[#061222]/90 px-3.5 py-2 font-mono text-[11px] tabular-nums text-sky-200/90 backdrop-blur-sm">
            <span>
              X <strong className="text-white">{String(cursorCoords.x).padStart(4, '0')}</strong>
            </span>
            <span>
              Y <strong className="text-white">{String(cursorCoords.y).padStart(4, '0')}</strong>
            </span>
            <span className="text-slate-500">|</span>
            <span>ZOOM {Math.round(zoom * 100)}%</span>
          </div>

          {/* Selected Marker Quick Detail Card */}
          <AnimatePresence>
            {selectedMarker && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                className="absolute bottom-4 left-4 z-30 w-80 max-w-[calc(100%-2rem)] border border-sky-400/35 bg-[#071323]/96 p-4 shadow-2xl backdrop-blur-md"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p
                      className={`font-mono text-[10px] tracking-[0.16em] uppercase ${CATEGORY_META[selectedMarker.category].color}`}
                    >
                      {CATEGORY_META[selectedMarker.category].label} ·{' '}
                      {selectedMarker.verification}
                    </p>
                    <h4 className="mt-1 font-display text-xl font-bold tracking-wide text-white">
                      {selectedMarker.title}
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedMarkerId(null)}
                    aria-label="Close marker details"
                    className="cursor-pointer p-1 text-slate-400 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                {selectedMarker.notes && (
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">
                    {selectedMarker.notes}
                  </p>
                )}
                <div className="mt-3 flex items-center justify-between border-t border-sky-400/15 pt-3">
                  <span className="font-mono text-[10px] tabular-nums text-slate-400">
                    GRID {selectedMarker.x}, {selectedMarker.y}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditMarker(selectedMarker)}
                      className="cursor-pointer border border-sky-400/25 px-2.5 py-1 text-[11px] text-sky-200 hover:border-sky-300 hover:text-white"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteMarker(selectedMarker.id);
                        setSelectedMarkerId(null);
                      }}
                      className="inline-flex cursor-pointer items-center gap-1 border border-rose-500/35 px-2.5 py-1 text-[11px] text-rose-300 hover:bg-rose-500/15"
                    >
                      <Trash2 className="h-3 w-3" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Add / Edit Marker Modal */}
      <AnimatePresence>
        {(draftCoord || editingMarker) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            onClick={() => {
              setDraftCoord(null);
              setEditingMarker(null);
            }}
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleSaveMarker}
              className="w-full max-w-md border border-sky-400/35 bg-[#081220] p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-sky-400/15 pb-3">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="h-5 w-5 text-sky-400" />
                  <h3 className="font-display text-xl font-bold tracking-[0.08em] text-white uppercase">
                    {editingMarker ? 'Edit Marker' : 'Log Map Marker'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setDraftCoord(null);
                    setEditingMarker(null);
                  }}
                  aria-label="Close modal"
                  className="cursor-pointer p-1 text-slate-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 space-y-4">
                <div>
                  <label className="mb-1 block font-mono text-[11px] tracking-[0.14em] text-slate-400 uppercase">
                    Title
                  </label>
                  <input
                    type="text"
                    required
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="Enter marker title"
                    className="w-full border border-sky-400/22 bg-[#0b1729] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block font-mono text-[11px] tracking-[0.14em] text-slate-400 uppercase">
                      Category
                    </label>
                    <select
                      value={formCategory}
                      onChange={(e) => setFormCategory(e.target.value as MarkerCategory)}
                      className="w-full border border-sky-400/22 bg-[#0b1729] px-3 py-2 text-xs text-white focus:border-sky-400 focus:outline-none"
                    >
                      <option value="evidence">Evidence</option>
                      <option value="surveillance">Surveillance</option>
                      <option value="location">Location</option>
                      <option value="alert">Alert</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block font-mono text-[11px] tracking-[0.14em] text-slate-400 uppercase">
                      Verification
                    </label>
                    <select
                      value={formVerification}
                      onChange={(e) =>
                        setFormVerification(e.target.value as MarkerVerification)
                      }
                      className="w-full border border-sky-400/22 bg-[#0b1729] px-3 py-2 text-xs text-white focus:border-sky-400 focus:outline-none"
                    >
                      {VERIFICATION_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block font-mono text-[11px] tracking-[0.14em] text-slate-400 uppercase">
                    Notes
                  </label>
                  <textarea
                    rows={3}
                    value={formNotes}
                    onChange={(e) => setFormNotes(e.target.value)}
                    placeholder="Optional field notes"
                    className="w-full resize-none border border-sky-400/22 bg-[#0b1729] px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-5 flex items-center justify-end gap-3 border-t border-sky-400/15 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setDraftCoord(null);
                    setEditingMarker(null);
                  }}
                  className="cursor-pointer border border-sky-400/18 px-4 py-2 text-xs font-medium text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="cursor-pointer border border-sky-300/70 bg-sky-500/20 px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-sky-500/32"
                >
                  {editingMarker ? 'Save Changes' : 'Save Marker'}
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
