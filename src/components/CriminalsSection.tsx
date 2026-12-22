import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  Maximize2,
  X,
  ChevronLeft,
  ChevronRight,
  FileSearch,
  ShieldAlert,
  Image as ImageIcon,
} from 'lucide-react';
import { CRIMINAL_PROFILES, SHADOW_FORCE_IDENTITY } from '../data/intelligenceData';
import { CriminalProfile, VerificationStatus } from '../types';
import { ResilientImage, TacticalFrame } from './TacticalFrame';

type FilterOption = 'ALL' | VerificationStatus;

const STATUS_STYLE: Record<VerificationStatus, string> = {
  'UNVERIFIED INFORMATION': 'text-amber-300',
  'PENDING VERIFICATION': 'text-amber-300',
  'UNDER INVESTIGATION': 'text-sky-300',
  'INTELLIGENCE REPORT': 'text-cyan-300',
};

const FILTER_OPTIONS: { value: FilterOption; label: string }[] = [
  { value: 'ALL', label: 'All Profiles' },
  { value: 'UNDER INVESTIGATION', label: 'Under Investigation' },
  { value: 'UNVERIFIED INFORMATION', label: 'Unverified' },
  { value: 'PENDING VERIFICATION', label: 'Pending Verification' },
  { value: 'INTELLIGENCE REPORT', label: 'Intelligence Report' },
];

export const CriminalsSection: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState<FilterOption>('ALL');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeMediaId, setActiveMediaId] = useState<string>('primary');

  const filteredProfiles = useMemo(() => {
    if (activeFilter === 'ALL') return CRIMINAL_PROFILES;
    return CRIMINAL_PROFILES.filter(
      (p) => p.primaryStatus === activeFilter || p.secondaryStatus === activeFilter,
    );
  }, [activeFilter]);

  const selectedIndex = CRIMINAL_PROFILES.findIndex((p) => p.id === selectedId);
  const selectedProfile: CriminalProfile | null =
    selectedIndex >= 0 ? CRIMINAL_PROFILES[selectedIndex] : null;

  const activeAttachment =
    selectedProfile?.attachments?.find((a) => a.id === activeMediaId) || null;

  const selectProfile = (id: string) => {
    setSelectedId(id);
    setActiveMediaId('primary');
  };

  const goPrev = () => {
    if (selectedIndex < 0) return;
    const prev = (selectedIndex - 1 + CRIMINAL_PROFILES.length) % CRIMINAL_PROFILES.length;
    selectProfile(CRIMINAL_PROFILES[prev].id);
  };

  const goNext = () => {
    if (selectedIndex < 0) return;
    const next = (selectedIndex + 1) % CRIMINAL_PROFILES.length;
    selectProfile(CRIMINAL_PROFILES[next].id);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.45 }}
      className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
    >
      {/* Header & Clarity Disclaimer */}
      <div className="flex flex-col gap-4 border-b border-sky-400/15 pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="font-mono text-[11px] tracking-[0.2em] text-sky-300/80 uppercase">
            {SHADOW_FORCE_IDENTITY.city} · Subject Intelligence Database
          </p>
          <h2 className="mt-1 font-display text-3xl font-bold tracking-[0.08em] text-white uppercase sm:text-4xl">
            Investigation Profiles
          </h2>
        </div>
        <span className="font-mono text-xs tabular-nums tracking-[0.16em] text-slate-400 uppercase">
          {filteredProfiles.length} of {CRIMINAL_PROFILES.length} Files Shown
        </span>
      </div>

      {/* Explicit Unverified Intelligence Notice */}
      <div className="flex items-start gap-3 border border-amber-400/28 bg-amber-500/[0.06] px-4 py-3.5">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
        <p className="text-xs leading-relaxed text-amber-100/90 sm:text-sm">
          <strong className="font-semibold text-amber-300">
            Unverified Intelligence Notice:
          </strong>{' '}
          All profiles below represent active suspicions and investigative theories — not
          confirmed facts or determinations of guilt. Treat all entries as pending
          verification.
        </p>
      </div>

      {/* Functional Filter Segmented Control */}
      <div className="flex flex-wrap items-center gap-1.5">
        {FILTER_OPTIONS.map((opt) => {
          const isActive = activeFilter === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => setActiveFilter(opt.value)}
              className={`cursor-pointer border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                isActive
                  ? 'border-sky-400 bg-sky-500/18 text-white'
                  : 'border-sky-400/15 bg-[#0a111c] text-slate-400 hover:border-sky-400/35 hover:text-slate-100'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* 4 Investigation Dossier Cards (N.T.4 Records inspired) */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {filteredProfiles.map((profile, idx) => (
          <motion.article
            key={profile.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.48,
              delay: idx * 0.08,
              ease: [0.16, 1, 0.3, 1],
            }}
            whileHover={{ y: -3 }}
            className="group cursor-pointer"
            onClick={() => selectProfile(profile.id)}
          >
            <TacticalFrame className="flex h-full flex-col transition-colors duration-200 group-hover:border-sky-400/55">
              {/* Top Dossier Strip */}
              <div className="flex items-center justify-between border-b border-sky-400/14 px-5 py-3">
                <span className="font-mono text-xs font-semibold tabular-nums tracking-[0.2em] text-sky-300 uppercase">
                  PROFILE {profile.number}
                </span>
                <span className="font-mono text-[10px] tracking-[0.16em] text-slate-400 uppercase">
                  {SHADOW_FORCE_IDENTITY.city}
                </span>
              </div>

              {/* Unaltered Submitted Photograph */}
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#060b12]">
                <ResilientImage
                  src={profile.image}
                  alt={profile.imageAlt}
                  fallbackLabel={`PROFILE ${profile.number}`}
                  className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08101c] via-transparent to-transparent opacity-55"
                />

                {/* Corner hover affordance */}
                <div className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 border border-sky-400/45 bg-[#060e1a]/90 px-2.5 py-1 font-mono text-[10px] tracking-[0.14em] text-sky-200 uppercase opacity-90 transition-opacity group-hover:opacity-100">
                  <Maximize2 className="h-3 w-3" />
                  <span>Open File</span>
                </div>
              </div>

              {/* Intelligence Title & Unverified Status Metadata */}
              <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                <div>
                  <h3 className="font-display text-2xl font-bold leading-snug tracking-[0.03em] text-white">
                    {profile.title}
                  </h3>
                  <p className="mt-2.5 text-xs leading-relaxed text-slate-400">
                    {profile.classificationNote}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 border-t border-sky-400/12 pt-3.5 font-mono text-[11px] tracking-[0.1em] uppercase">
                  <span className={STATUS_STYLE[profile.primaryStatus]}>
                    {profile.primaryStatus}
                  </span>
                  <span aria-hidden="true" className="text-slate-600">
                    ·
                  </span>
                  <span className={STATUS_STYLE[profile.secondaryStatus]}>
                    {profile.secondaryStatus}
                  </span>
                </div>
              </div>
            </TacticalFrame>
          </motion.article>
        ))}
      </div>

      {/* Full File Viewer Modal (Closely inspired by Reference 3 — N.T.4 RECORDS) */}
      <AnimatePresence>
        {selectedProfile && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4 backdrop-blur-md sm:p-6"
            onClick={() => setSelectedId(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden border border-sky-400/40 bg-[#07111e] shadow-[0_0_60px_rgba(2,12,27,0.95)]"
            >
              {/* Modal Top Bar */}
              <div className="flex items-center justify-between border-b border-sky-400/20 bg-[#0a1626] px-5 py-3">
                <div className="flex items-center gap-2.5 font-mono text-xs tracking-[0.18em] text-sky-300 uppercase">
                  <FileSearch className="h-4 w-4" />
                  <span>
                    File Viewer · {SHADOW_FORCE_IDENTITY.organization} · PROFILE{' '}
                    {selectedProfile.number}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  aria-label="Close file viewer"
                  className="cursor-pointer p-1.5 text-slate-400 transition-colors hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Main Body: Image + Structured Intelligence Details + Side Thumbnail Strip */}
              <div className="grid flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-12">
                <div className="flex flex-col gap-6 p-6 lg:col-span-9">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-sky-400/18 pb-3">
                    <h3 className="font-display text-2xl font-bold tracking-[0.06em] text-white uppercase sm:text-3xl">
                      PROFILE {selectedProfile.number}
                    </h3>
                    <span className="font-mono text-xs tracking-[0.16em] text-amber-300 uppercase">
                      {selectedProfile.primaryStatus}
                    </span>
                  </div>

                  {/* Sub-category tabs when profile includes linked evidence images */}
                  {selectedProfile.attachments && selectedProfile.attachments.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveMediaId('primary')}
                        className={`inline-flex cursor-pointer items-center gap-1.5 border px-3 py-1.5 font-mono text-[11px] tracking-[0.12em] uppercase transition-colors ${
                          !activeAttachment
                            ? 'border-sky-400 bg-sky-500/20 text-white'
                            : 'border-sky-400/18 bg-[#091321] text-slate-400 hover:border-sky-400/40 hover:text-slate-100'
                        }`}
                      >
                        <ImageIcon className="h-3.5 w-3.5" />
                        <span>Profile Sketch</span>
                      </button>
                      {selectedProfile.attachments.map((att) => {
                        const isAttActive = activeAttachment?.id === att.id;
                        return (
                          <button
                            key={att.id}
                            type="button"
                            onClick={() => setActiveMediaId(att.id)}
                            className={`inline-flex cursor-pointer items-center gap-1.5 border px-3 py-1.5 font-mono text-[11px] tracking-[0.12em] uppercase transition-colors ${
                              isAttActive
                                ? 'border-sky-400 bg-sky-500/20 text-white'
                                : 'border-sky-400/28 bg-sky-500/[0.06] text-sky-200 hover:border-sky-300 hover:text-white'
                            }`}
                          >
                            <ImageIcon className="h-3.5 w-3.5" />
                            <span>{att.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Full Uncropped Photograph Inside Reticle Frame */}
                  <TacticalFrame className="bg-[#050b13] p-2">
                    <div className="relative flex max-h-[50vh] w-full items-center justify-center overflow-hidden bg-[#050a12]">
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={activeAttachment ? activeAttachment.id : `${selectedProfile.id}-primary`}
                          initial={{ opacity: 0, scale: 0.98 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.98 }}
                          transition={{ duration: 0.2 }}
                          className="flex w-full items-center justify-center"
                        >
                          <ResilientImage
                            src={activeAttachment ? activeAttachment.image : selectedProfile.image}
                            alt={
                              activeAttachment
                                ? activeAttachment.imageAlt
                                : selectedProfile.imageAlt
                            }
                            fallbackLabel={
                              activeAttachment
                                ? activeAttachment.label
                                : `PROFILE ${selectedProfile.number}`
                            }
                            className="max-h-[50vh] w-full object-contain"
                          />
                        </motion.div>
                      </AnimatePresence>
                    </div>
                  </TacticalFrame>

                  {/* Structured Dossier Information Grid */}
                  <div className="grid grid-cols-1 gap-4 border-t border-sky-400/15 pt-5 sm:grid-cols-2">
                    <div>
                      <p className="font-mono text-[10px] tracking-[0.18em] text-slate-400 uppercase">
                        Investigation Title / Description
                      </p>
                      <p className="mt-1.5 text-base font-medium leading-relaxed text-white">
                        {selectedProfile.title}
                      </p>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <p className="font-mono text-[10px] tracking-[0.18em] text-slate-400 uppercase">
                          Status Classification
                        </p>
                        <p className="mt-1 font-mono text-xs tracking-wider uppercase text-sky-300">
                          {selectedProfile.primaryStatus} ·{' '}
                          <span className="text-amber-300">
                            {selectedProfile.secondaryStatus}
                          </span>
                        </p>
                      </div>
                      <div className="flex items-start gap-2 text-xs text-slate-300">
                        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                        <span>{selectedProfile.classificationNote}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Thumbnail Filmstrip (matching N.T.4 Records Reference 3) */}
                <aside className="border-t border-sky-400/15 bg-[#050c16] p-4 lg:col-span-3 lg:border-t-0 lg:border-l">
                  <p className="mb-3 font-mono text-[10px] tracking-[0.2em] text-slate-400 uppercase">
                    All Files ({String(CRIMINAL_PROFILES.length).padStart(2, '0')})
                  </p>
                  <div className="grid grid-cols-4 gap-2 lg:grid-cols-1">
                    {CRIMINAL_PROFILES.map((item) => {
                      const active = item.id === selectedProfile.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => selectProfile(item.id)}
                          className={`group flex cursor-pointer items-center gap-3 border p-1.5 text-left transition-colors ${
                            active
                              ? 'border-sky-400 bg-sky-500/16'
                              : 'border-sky-400/12 bg-[#091321] hover:border-sky-400/40'
                          }`}
                        >
                          <div className="h-12 w-16 shrink-0 overflow-hidden bg-black">
                            <ResilientImage
                              src={item.image}
                              alt={item.imageAlt}
                              fallbackLabel={item.number}
                              className="h-full w-full object-cover object-top"
                            />
                          </div>
                          <div className="hidden min-w-0 lg:block">
                            <p className="font-mono text-xs tabular-nums text-sky-300">
                              PROFILE {item.number}
                            </p>
                            <p className="truncate text-[11px] text-slate-400">
                              {item.primaryStatus}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </aside>
              </div>

              {/* Footer Prev / Next Controls */}
              <div className="flex items-center justify-between border-t border-sky-400/18 bg-[#0a1626] px-5 py-3">
                <button
                  type="button"
                  onClick={goPrev}
                  className="inline-flex cursor-pointer items-center gap-1.5 border border-sky-400/25 px-3.5 py-1.5 text-xs font-medium text-sky-200 transition-colors hover:border-sky-300 hover:text-white"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>Previous Profile</span>
                </button>
                <span className="font-mono text-xs tabular-nums text-slate-400">
                  {selectedProfile.number} / {String(CRIMINAL_PROFILES.length).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  onClick={goNext}
                  className="inline-flex cursor-pointer items-center gap-1.5 border border-sky-400/25 px-3.5 py-1.5 text-xs font-medium text-sky-200 transition-colors hover:border-sky-300 hover:text-white"
                >
                  <span>Next Profile</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
