import React from 'react';
import { motion } from 'framer-motion';
import {
  Crosshair,
  Eye,
  Shield,
  Radar,
  ArrowUpRight,
  Map,
  FolderSearch,
  Mic,
  FileText,
} from 'lucide-react';
import {
  CRIMINAL_PROFILES,
  DIVISIONS,
  MISSION_STATEMENT_EXACT,
  SHADOW_FORCE_IDENTITY,
} from '../data/intelligenceData';
import { DivisionItem, SectionId } from '../types';
import { TacticalFrame } from './TacticalFrame';

interface PlanSectionProps {
  onNavigate: (section: SectionId) => void;
  markerCount: number;
  recordCount: number;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] as const },
  },
};

function DivisionIcon({ icon }: { icon: DivisionItem['icon'] }) {
  switch (icon) {
    case 'crosshair':
      return <Crosshair className="h-6 w-6 text-sky-400" />;
    case 'eye':
      return <Eye className="h-6 w-6 text-sky-400" />;
    case 'shield':
      return <Shield className="h-6 w-6 text-sky-400" />;
    case 'radar':
      return <Radar className="h-6 w-6 text-sky-400" />;
  }
}

export const PlanSection: React.FC<PlanSectionProps> = ({
  onNavigate,
  markerCount,
  recordCount,
}) => {
  const quickModules: {
    id: SectionId;
    label: string;
    value: string;
    hint: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'shadow',
      label: 'SHADOW MAP',
      value: `${markerCount} Markers`,
      hint: markerCount === 0 ? 'Map clear · Ready for input' : 'Active field markers logged',
      icon: <Map className="h-5 w-5 text-sky-400" />,
    },
    {
      id: 'criminals',
      label: 'CRIMINALS DATABASE',
      value: `${CRIMINAL_PROFILES.length} Profiles`,
      hint: 'Unverified · Under investigation',
      icon: <FolderSearch className="h-5 w-5 text-amber-400" />,
    },
    {
      id: 'records',
      label: 'AUDIO RECORDS',
      value: recordCount === 0 ? 'Empty' : `${recordCount} Files`,
      hint: recordCount === 0 ? 'Awaiting data upload' : 'Stored in archive',
      icon: <Mic className="h-5 w-5 text-sky-400" />,
    },
  ];

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
    >
      {/* Top command overview cards inspired by Sovereign AI dashboard */}
      <motion.div
        variants={itemVariants}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <div className="border border-sky-400/16 bg-[#0a111c]/90 px-5 py-4">
          <p className="font-mono text-[11px] tracking-[0.16em] text-slate-400 uppercase">
            System Status
          </p>
          <p className="mt-2 font-display text-2xl font-bold tracking-wider text-emerald-400 uppercase">
            OPERATIONAL
          </p>
        </div>
        <div className="border border-sky-400/16 bg-[#0a111c]/90 px-5 py-4">
          <p className="font-mono text-[11px] tracking-[0.16em] text-slate-400 uppercase">
            Jurisdiction
          </p>
          <p className="mt-2 font-display text-2xl font-bold tracking-wider text-sky-300 uppercase">
            {SHADOW_FORCE_IDENTITY.city}
          </p>
        </div>
        <div className="border border-sky-400/16 bg-[#0a111c]/90 px-5 py-4">
          <p className="font-mono text-[11px] tracking-[0.16em] text-slate-400 uppercase">
            Divisions
          </p>
          <p className="mt-2 font-display text-2xl font-bold tabular-nums tracking-wider text-white uppercase">
            04 ACTIVE
          </p>
        </div>
        <div className="border border-sky-400/16 bg-[#0a111c]/90 px-5 py-4">
          <p className="font-mono text-[11px] tracking-[0.16em] text-slate-400 uppercase">
            Clearance
          </p>
          <p className="mt-2 font-display text-2xl font-bold tracking-wider text-sky-400 uppercase">
            CLASSIFIED
          </p>
        </div>
      </motion.div>

      {/* Primary Classified Intelligence Briefing Panel */}
      <motion.div variants={itemVariants}>
        <TacticalFrame showScanBeam className="p-6 sm:p-8 lg:p-10">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-sky-400/15 pb-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center border border-sky-400/30 bg-sky-500/10">
                <FileText className="h-5 w-5 text-sky-400" />
              </div>
              <div>
                <h2 className="font-display text-2xl font-bold tracking-[0.08em] text-white uppercase sm:text-3xl">
                  Operational Objectives
                </h2>
                <p className="font-mono text-[11px] tracking-[0.18em] text-sky-300/80 uppercase">
                  {SHADOW_FORCE_IDENTITY.organization} · {SHADOW_FORCE_IDENTITY.city}
                </p>
              </div>
            </div>
            <div className="font-mono text-[11px] tracking-[0.18em] text-slate-400 uppercase">
              Classified Briefing · {SHADOW_FORCE_IDENTITY.motto}
            </div>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-9">
              <p className="font-sans text-base leading-[1.8] tracking-[0.01em] text-slate-100 sm:text-lg lg:text-[19px]">
                {MISSION_STATEMENT_EXACT}
              </p>
            </div>

            <div className="flex flex-col items-center justify-center border-t border-sky-400/12 pt-6 lg:col-span-3 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
              <div className="relative flex h-28 w-28 items-center justify-center">
                <div
                  aria-hidden="true"
                  className="animate-radar-spin-slow absolute inset-0 rounded-full border border-dashed border-sky-400/25"
                />
                <img
                  src={SHADOW_FORCE_IDENTITY.emblemUrl}
                  alt="SHADOW FORCE Emblem"
                  referrerPolicy="no-referrer"
                  className="sf-emblem-white h-22 w-22 object-contain"
                />
              </div>
              <p className="mt-3 text-center font-mono text-[10px] tracking-[0.2em] text-sky-300/75 uppercase">
                {SHADOW_FORCE_IDENTITY.motto}
              </p>
            </div>
          </div>
        </TacticalFrame>
      </motion.div>

      {/* Four Specialized Divisions — strictly titles & tactical icons only */}
      <motion.section variants={itemVariants} aria-labelledby="divisions-heading">
        <div className="mb-4 flex items-center justify-between">
          <h3
            id="divisions-heading"
            className="font-display text-xl font-semibold tracking-[0.1em] text-white uppercase sm:text-2xl"
          >
            Specialized Divisions
          </h3>
          <span className="font-mono text-xs tabular-nums tracking-[0.16em] text-slate-400 uppercase">
            04 Units
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {DIVISIONS.map((division, idx) => (
            <motion.div
              key={division.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.45,
                delay: 0.16 + idx * 0.08,
                ease: [0.16, 1, 0.3, 1],
              }}
              whileHover={{ y: -4 }}
              className="group relative flex min-h-[176px] flex-col justify-between overflow-hidden border border-sky-400/18 bg-[#0a111c]/90 p-5 transition-colors duration-200 hover:border-sky-400/50 hover:bg-[#0d1726]"
            >
              {/* Subtle corner ticks */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 right-0 h-3 w-3 border-t border-r border-sky-400/40 transition-colors group-hover:border-sky-300"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 left-0 h-3 w-3 border-b border-l border-sky-400/40 transition-colors group-hover:border-sky-300"
              />

              <div className="flex items-start justify-between">
                <div className="flex h-12 w-12 items-center justify-center border border-sky-400/25 bg-sky-500/10 transition-transform duration-200 group-hover:scale-105 group-hover:border-sky-300/60">
                  <DivisionIcon icon={division.icon} />
                </div>
                <span className="font-mono text-xs tabular-nums tracking-[0.2em] text-sky-400/75">
                  {division.number}
                </span>
              </div>

              <div className="mt-6">
                <h4 className="font-display text-xl font-bold leading-tight tracking-[0.06em] text-white uppercase">
                  {division.name}
                </h4>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* Functional Module Directory — quick navigation to the other 3 sections */}
      <motion.section variants={itemVariants} aria-labelledby="directory-heading">
        <h3
          id="directory-heading"
          className="mb-4 font-display text-xl font-semibold tracking-[0.1em] text-white uppercase sm:text-2xl"
        >
          Platform Modules
        </h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {quickModules.map((mod) => (
            <motion.button
              key={mod.id}
              type="button"
              onClick={() => onNavigate(mod.id)}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.99 }}
              className="group flex cursor-pointer items-center justify-between border border-sky-400/16 bg-[#0a111c]/80 p-5 text-left transition-colors duration-200 hover:border-sky-400/45 hover:bg-[#0d1726] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <div className="flex items-start gap-4">
                <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center border border-sky-400/20 bg-sky-500/8">
                  {mod.icon}
                </div>
                <div>
                  <p className="font-display text-lg font-semibold tracking-[0.08em] text-white uppercase">
                    {mod.label}
                  </p>
                  <p className="mt-0.5 font-mono text-xs tabular-nums text-sky-300">
                    {mod.value}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">{mod.hint}</p>
                </div>
              </div>
              <ArrowUpRight className="h-5 w-5 shrink-0 text-slate-500 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-sky-300" />
            </motion.button>
          ))}
        </div>
      </motion.section>
    </motion.div>
  );
};
