import React, { useCallback, useEffect, useState } from 'react';
import { MotionConfig, motion, AnimatePresence } from 'framer-motion';
import {
  FileText,
  Map as MapIcon,
  FolderSearch,
  Mic,
  ShieldCheck,
  Menu,
  X,
  Lock,
} from 'lucide-react';
import { AccessPortal } from './components/AccessPortal';
import { PlanSection } from './components/PlanSection';
import { ShadowMapSection } from './components/ShadowMapSection';
import { CriminalsSection } from './components/CriminalsSection';
import { RecordsSection } from './components/RecordsSection';
import { ResilientImage } from './components/TacticalFrame';
import { SHADOW_FORCE_IDENTITY } from './data/intelligenceData';
import { AudioRecordMeta, MapMarker, SectionId } from './types';
import { listAudioRecords } from './utils/audioStore';

const MARKERS_STORAGE_KEY = 'shadow_force_deeptown_markers_v1';

interface NavItem {
  id: SectionId;
  label: string;
  subtitle: string;
  icon: React.ReactNode;
}

const NAV_ITEMS: NavItem[] = [
  {
    id: 'plan',
    label: 'PLAN',
    subtitle: 'Operational Objectives',
    icon: <FileText className="h-4 w-4" />,
  },
  {
    id: 'shadow',
    label: 'SHADOW',
    subtitle: 'DEEP TOWN Tactical Map',
    icon: <MapIcon className="h-4 w-4" />,
  },
  {
    id: 'criminals',
    label: 'CRIMINALS',
    subtitle: 'Subject Intelligence',
    icon: <FolderSearch className="h-4 w-4" />,
  },
  {
    id: 'records',
    label: 'RECORDS',
    subtitle: 'Audio Archive',
    icon: <Mic className="h-4 w-4" />,
  },
];

function loadSavedMarkers(): MapMarker[] {
  try {
    const raw = localStorage.getItem(MARKERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const LiveClock: React.FC = () => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const timeString = now.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const dateString = now.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="text-right font-mono leading-tight">
      <p className="text-xs font-semibold tabular-nums tracking-[0.12em] text-white sm:text-sm">
        {timeString}
      </p>
      <p className="hidden text-[10px] tracking-[0.1em] text-slate-400 uppercase sm:block">
        {dateString}
      </p>
    </div>
  );
};

export default function App() {
  const [authorized, setAuthorized] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionId>('plan');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // User-managed map markers (strictly EMPTY by default)
  const [markers, setMarkers] = useState<MapMarker[]>(loadSavedMarkers);

  // User-managed audio records (strictly EMPTY by default)
  const [records, setRecords] = useState<AudioRecordMeta[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(MARKERS_STORAGE_KEY, JSON.stringify(markers));
    } catch {
      // Ignore storage quota errors
    }
  }, [markers]);

  const refreshRecords = useCallback(async () => {
    const rows = await listAudioRecords();
    setRecords(rows);
  }, []);

  useEffect(() => {
    refreshRecords();
  }, [refreshRecords]);

  const handleEnter = useCallback(() => {
    setAuthorized(true);
  }, []);

  const handleAddMarker = (draft: Omit<MapMarker, 'id' | 'createdAt'>) => {
    const newMarker: MapMarker = {
      ...draft,
      id: `mk-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
    };
    setMarkers((prev) => [newMarker, ...prev]);
  };

  const handleDeleteMarker = (id: string) => {
    setMarkers((prev) => prev.filter((m) => m.id !== id));
  };

  const handleUpdateMarker = (updated: MapMarker) => {
    setMarkers((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
  };

  const handleNavigate = (section: SectionId) => {
    setActiveSection(section);
    setMobileNavOpen(false);
  };

  const activeMeta = NAV_ITEMS.find((n) => n.id === activeSection) || NAV_ITEMS[0];

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence mode="wait">
        {!authorized ? (
          <motion.div
            key="portal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, filter: 'blur(6px)' }}
            transition={{ duration: 0.45 }}
          >
            <AccessPortal onEnter={handleEnter} />
          </motion.div>
        ) : (
          <motion.div
            key="platform"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex min-h-screen w-full bg-[#05080d] text-[#e8eef7]"
          >
            {/* Subtle background grid texture */}
            <div
              aria-hidden="true"
              className="sf-grid-fine pointer-events-none fixed inset-0 opacity-60"
            />

            {/* Desktop Left Tactical Sidebar (Sovereign AI Command Center inspired) */}
            <aside className="sticky top-0 z-30 hidden h-screen w-64 shrink-0 flex-col border-r border-sky-400/16 bg-[#070d16]/95 backdrop-blur-md lg:flex">
              {/* Brand Emblem & Identity */}
              <div className="flex items-center gap-3 border-b border-sky-400/15 px-5 py-4">
                <div className="h-11 w-11 shrink-0">
                  <ResilientImage
                    src={SHADOW_FORCE_IDENTITY.emblemUrl}
                    alt="SHADOW FORCE Seal"
                    fallbackLabel="SF"
                    className="sf-emblem-white h-full w-full object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <h1 className="truncate font-display text-xl font-bold tracking-[0.1em] text-white uppercase">
                    {SHADOW_FORCE_IDENTITY.organization}
                  </h1>
                  <p className="truncate font-mono text-[9px] tracking-[0.18em] text-sky-300/80 uppercase">
                    {SHADOW_FORCE_IDENTITY.city}
                  </p>
                </div>
              </div>

              {/* Four Main Navigation Categories */}
              <nav className="flex flex-1 flex-col gap-1.5 px-3 py-5" aria-label="Main navigation">
                {NAV_ITEMS.map((item) => {
                  const isActive = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavigate(item.id)}
                      className={`group relative flex cursor-pointer items-center gap-3 px-3.5 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-sky-400 ${
                        isActive
                          ? 'text-white'
                          : 'text-slate-400 hover:bg-sky-500/[0.06] hover:text-slate-100'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="sf-active-nav"
                          transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                          className="absolute inset-0 border border-sky-400/35 bg-sky-500/12"
                        />
                      )}
                      <span
                        className={`relative z-10 transition-colors ${
                          isActive ? 'text-sky-300' : 'text-slate-500 group-hover:text-sky-300'
                        }`}
                      >
                        {item.icon}
                      </span>
                      <div className="relative z-10 min-w-0">
                        <p className="font-display text-base font-bold tracking-[0.1em] uppercase">
                          {item.label}
                        </p>
                        <p className="truncate text-[11px] text-slate-400">
                          {item.subtitle}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </nav>

              {/* Bottom System Status & Lock Portal */}
              <div className="border-t border-sky-400/15 px-5 py-4">
                <div className="space-y-1.5 font-mono text-[10px] tracking-[0.14em] uppercase">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">System</span>
                    <span className="text-emerald-400">OPERATIONAL</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Sector</span>
                    <span className="text-sky-300">{SHADOW_FORCE_IDENTITY.city}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setAuthorized(false)}
                  className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 border border-sky-400/20 bg-[#0b1320] py-2 font-mono text-[10px] tracking-[0.16em] text-slate-300 uppercase transition-colors hover:border-sky-400/45 hover:text-white"
                >
                  <Lock className="h-3.5 w-3.5 text-sky-400" />
                  <span>Lock Portal</span>
                </button>
              </div>
            </aside>

            {/* Mobile Slide-Over Navigation Drawer */}
            <AnimatePresence>
              {mobileNavOpen && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-50 flex lg:hidden"
                >
                  <div
                    className="fixed inset-0 bg-black/75 backdrop-blur-sm"
                    onClick={() => setMobileNavOpen(false)}
                  />
                  <motion.aside
                    initial={{ x: -280 }}
                    animate={{ x: 0 }}
                    exit={{ x: -280 }}
                    transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                    className="relative z-10 flex h-full w-72 flex-col border-r border-sky-400/25 bg-[#070d16] p-4"
                  >
                    <div className="flex items-center justify-between border-b border-sky-400/15 pb-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={SHADOW_FORCE_IDENTITY.emblemUrl}
                          alt="SHADOW FORCE"
                          referrerPolicy="no-referrer"
                          className="sf-emblem-white h-10 w-10 object-contain"
                        />
                        <div>
                          <p className="font-display text-lg font-bold tracking-[0.1em] text-white uppercase">
                            {SHADOW_FORCE_IDENTITY.organization}
                          </p>
                          <p className="font-mono text-[9px] tracking-[0.16em] text-sky-300 uppercase">
                            {SHADOW_FORCE_IDENTITY.city}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setMobileNavOpen(false)}
                        aria-label="Close navigation"
                        className="cursor-pointer p-1.5 text-slate-400 hover:text-white"
                      >
                        <X className="h-5 w-5" />
                      </button>
                    </div>

                    <nav className="mt-4 flex flex-1 flex-col gap-1.5">
                      {NAV_ITEMS.map((item) => {
                        const isActive = activeSection === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => handleNavigate(item.id)}
                            className={`flex cursor-pointer items-center gap-3 border px-3.5 py-3 text-left ${
                              isActive
                                ? 'border-sky-400/45 bg-sky-500/15 text-white'
                                : 'border-transparent text-slate-300 hover:bg-sky-500/8'
                            }`}
                          >
                            <span className={isActive ? 'text-sky-300' : 'text-slate-500'}>
                              {item.icon}
                            </span>
                            <div>
                              <p className="font-display text-base font-bold tracking-[0.1em] uppercase">
                                {item.label}
                              </p>
                              <p className="text-[11px] text-slate-400">{item.subtitle}</p>
                            </div>
                          </button>
                        );
                      })}
                    </nav>

                    <button
                      type="button"
                      onClick={() => {
                        setMobileNavOpen(false);
                        setAuthorized(false);
                      }}
                      className="flex items-center justify-center gap-2 border border-sky-400/25 py-2.5 font-mono text-xs tracking-[0.16em] text-slate-200 uppercase"
                    >
                      <Lock className="h-3.5 w-3.5 text-sky-400" />
                      <span>Lock Portal</span>
                    </button>
                  </motion.aside>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Right Main Viewport: Classified Header + Active Module + Footer */}
            <div className="relative z-10 flex min-h-screen flex-1 flex-col overflow-x-hidden">
              {/* Top Classified System Header */}
              <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-sky-400/16 bg-[#070d16]/92 px-4 backdrop-blur-md sm:px-6">
                <div className="flex min-w-0 items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setMobileNavOpen(true)}
                    aria-label="Open navigation menu"
                    className="flex h-9 w-9 cursor-pointer items-center justify-center border border-sky-400/22 bg-[#0b1524] text-sky-200 lg:hidden"
                  >
                    <Menu className="h-4 w-4" />
                  </button>

                  <div className="min-w-0">
                    <h2 className="truncate font-display text-xl font-bold tracking-[0.1em] text-white uppercase sm:text-2xl">
                      {activeMeta.label}
                    </h2>
                    <p className="hidden truncate font-mono text-[10px] tracking-[0.16em] text-slate-400 uppercase sm:block">
                      {SHADOW_FORCE_IDENTITY.city} · {activeMeta.subtitle}
                    </p>
                  </div>
                </div>

                {/* Live Digital Clock & Secure System Status */}
                <div className="flex shrink-0 items-center gap-4 sm:gap-6">
                  <LiveClock />

                  <div className="hidden items-center gap-1.5 border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-[10px] font-medium tracking-[0.16em] text-emerald-300 uppercase sm:inline-flex">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>SECURE</span>
                  </div>
                </div>
              </header>

              {/* Animated Module Router */}
              <main className="flex flex-1 flex-col">
                <AnimatePresence mode="wait">
                  {activeSection === 'plan' && (
                    <motion.div
                      key="section-plan"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                      className="flex-1"
                    >
                      <PlanSection
                        onNavigate={handleNavigate}
                        markerCount={markers.length}
                        recordCount={records.length}
                      />
                    </motion.div>
                  )}

                  {activeSection === 'shadow' && (
                    <motion.div
                      key="section-shadow"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.26 }}
                      className="flex-1"
                    >
                      <ShadowMapSection
                        markers={markers}
                        onAddMarker={handleAddMarker}
                        onDeleteMarker={handleDeleteMarker}
                        onUpdateMarker={handleUpdateMarker}
                      />
                    </motion.div>
                  )}

                  {activeSection === 'criminals' && (
                    <motion.div
                      key="section-criminals"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                      className="flex-1"
                    >
                      <CriminalsSection />
                    </motion.div>
                  )}

                  {activeSection === 'records' && (
                    <motion.div
                      key="section-records"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                      className="flex-1"
                    >
                      <RecordsSection
                        records={records}
                        onRefreshRecords={refreshRecords}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </main>

              {/* Quiet Classified Footer (hidden on full-bleed map view so map stays immersive) */}
              {activeSection !== 'shadow' && (
                <footer className="mt-auto border-t border-sky-400/12 bg-[#060b12]/90 px-6 py-4">
                  <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.2em] text-slate-500 uppercase">
                    <span className="text-slate-300">
                      {SHADOW_FORCE_IDENTITY.organization}
                    </span>
                    <span>{SHADOW_FORCE_IDENTITY.motto}</span>
                    <span>{SHADOW_FORCE_IDENTITY.city}</span>
                  </div>
                </footer>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
