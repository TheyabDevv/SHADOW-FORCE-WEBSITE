import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, ShieldCheck, ChevronRight } from 'lucide-react';
import { SHADOW_FORCE_IDENTITY } from '../data/intelligenceData';
import { ResilientImage } from './TacticalFrame';

interface AccessPortalProps {
  onEnter: () => void;
}

const BOOT_SEQUENCE = [
  'Establishing secure channel',
  'Loading DEEP TOWN sector framework',
  'Mounting PLAN, SHADOW, CRIMINALS, RECORDS modules',
  'Clearance verified — opening terminal',
];

export const AccessPortal: React.FC<AccessPortalProps> = ({ onEnter }) => {
  const [phase, setPhase] = useState<'gate' | 'loading'>('gate');
  const [progress, setProgress] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);
  const onEnterRef = useRef(onEnter);

  useEffect(() => {
    onEnterRef.current = onEnter;
  }, [onEnter]);

  useEffect(() => {
    if (phase !== 'loading') return;

    const startTime = performance.now();
    const duration = 1500;
    let rafId = 0;
    let finishTimer = 0;
    let cancelled = false;

    const tick = (now: number) => {
      if (cancelled) return;
      const elapsed = now - startTime;
      const pct = Math.min(100, (elapsed / duration) * 100);
      setProgress(pct);
      setStepIndex(
        Math.min(
          BOOT_SEQUENCE.length - 1,
          Math.floor((pct / 100) * BOOT_SEQUENCE.length),
        ),
      );

      if (elapsed < duration) {
        rafId = requestAnimationFrame(tick);
      } else {
        finishTimer = window.setTimeout(() => {
          if (!cancelled) {
            onEnterRef.current();
          }
        }, 180);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      if (finishTimer) window.clearTimeout(finishTimer);
    };
  }, [phase]);

  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-[#04070c] px-6 py-10 text-[#e8eef7]">
      {/* Subtle animated grid & atmospheric vignette */}
      <div aria-hidden="true" className="sf-grid-bg pointer-events-none absolute inset-0 opacity-70" />
      <div aria-hidden="true" className="sf-scanlines pointer-events-none absolute inset-0 opacity-60" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(29,78,216,0.16)_0%,rgba(5,8,13,0.92)_58%,#03050a_100%)]"
      />

      {/* Ambient sweeping vertical scan */}
      <div
        aria-hidden="true"
        className="animate-scan-beam pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-transparent via-sky-400/12 to-transparent"
      />

      {/* Outer viewport corner reticle marks */}
      <div aria-hidden="true" className="pointer-events-none absolute top-5 left-5 h-6 w-6 border-t border-l border-sky-400/35 sm:top-8 sm:left-8" />
      <div aria-hidden="true" className="pointer-events-none absolute top-5 right-5 h-6 w-6 border-t border-r border-sky-400/35 sm:top-8 sm:right-8" />
      <div aria-hidden="true" className="pointer-events-none absolute bottom-5 left-5 h-6 w-6 border-b border-l border-sky-400/35 sm:bottom-8 sm:left-8" />
      <div aria-hidden="true" className="pointer-events-none absolute bottom-5 right-5 h-6 w-6 border-b border-r border-sky-400/35 sm:bottom-8 sm:right-8" />

      {/* Quiet top classification strip */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="absolute top-6 inset-x-0 flex items-center justify-center gap-3 font-mono text-[11px] tracking-[0.22em] text-sky-300/75 uppercase sm:top-8"
      >
        <Lock className="h-3.5 w-3.5 text-sky-400/80" />
        <span>Restricted Access · {SHADOW_FORCE_IDENTITY.city}</span>
      </motion.div>

      <AnimatePresence mode="wait">
        {phase === 'gate' ? (
          <motion.div
            key="gate"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.04, filter: 'blur(6px)' }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex w-full max-w-lg flex-col items-center text-center"
          >
            {/* Rotating concentric targeting rings + Shadow Force Emblem */}
            <div className="relative mb-8 flex h-56 w-56 items-center justify-center sm:h-64 sm:w-64">
              <div
                aria-hidden="true"
                className="animate-radar-spin-slow absolute inset-0 rounded-full border border-dashed border-sky-400/25"
              />
              <div
                aria-hidden="true"
                className="animate-radar-spin-reverse absolute inset-3 rounded-full border border-sky-500/18"
              >
                <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-sky-400/70" />
                <span className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-sky-400/40" />
              </div>
              <div
                aria-hidden="true"
                className="absolute inset-6 rounded-full border border-sky-300/15 bg-sky-500/[0.03]"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.82 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
                className="relative h-40 w-40 sm:h-44 sm:w-44"
              >
                <ResilientImage
                  src={SHADOW_FORCE_IDENTITY.emblemUrl}
                  alt="SHADOW FORCE Official Seal"
                  fallbackLabel="SHADOW FORCE"
                  className="sf-emblem-white-glow h-full w-full object-contain"
                />
              </motion.div>
            </div>

            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.2 }}
              className="font-display text-5xl font-bold tracking-[0.14em] text-white uppercase sm:text-6xl"
              style={{ textWrap: 'balance' }}
            >
              {SHADOW_FORCE_IDENTITY.organization}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.3 }}
              className="mt-2 font-mono text-xs tracking-[0.28em] text-sky-300 uppercase sm:text-sm"
            >
              {SHADOW_FORCE_IDENTITY.motto}
            </motion.p>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.55, delay: 0.42 }}
              className="mt-5 max-w-md text-xs tracking-[0.14em] text-slate-400 uppercase"
            >
              {SHADOW_FORCE_IDENTITY.systemTitle} · {SHADOW_FORCE_IDENTITY.city}
            </motion.p>

            {/* Primary CTA: CLICK TO VIEW */}
            <motion.button
              type="button"
              onClick={() => setPhase('loading')}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="group relative mt-9 inline-flex cursor-pointer items-center gap-3 overflow-hidden border border-sky-400/60 bg-sky-500/12 px-10 py-4 font-display text-xl font-semibold tracking-[0.2em] text-white uppercase shadow-[0_0_30px_rgba(56,189,248,0.18)] transition-colors duration-200 hover:border-sky-300 hover:bg-sky-500/22 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <span
                aria-hidden="true"
                className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-sky-300/20 to-transparent transition-transform duration-700 group-hover:translate-x-full"
              />
              <span className="relative z-10">CLICK TO VIEW</span>
              <ChevronRight className="relative z-10 h-5 w-5 text-sky-300 transition-transform duration-200 group-hover:translate-x-1" />
            </motion.button>
          </motion.div>
        ) : (
          <motion.div
            key="loading"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex w-full max-w-md flex-col items-center text-center"
          >
            <div className="relative mb-6 h-24 w-24">
              <div
                aria-hidden="true"
                className="animate-radar-spin absolute -inset-3 rounded-full border-t-2 border-r border-sky-400/70"
              />
              <ResilientImage
                src={SHADOW_FORCE_IDENTITY.emblemUrl}
                alt="SHADOW FORCE Seal"
                fallbackLabel="SF"
                className="sf-emblem-white h-full w-full object-contain"
              />
            </div>

            <div className="flex items-center gap-2 font-mono text-xs tracking-[0.2em] text-sky-300 uppercase">
              <ShieldCheck className="h-4 w-4" />
              <span>Initializing Intelligence Terminal</span>
            </div>

            {/* Tactical progress bar */}
            <div className="mt-5 h-1.5 w-full overflow-hidden border border-sky-400/25 bg-[#0a1220]">
              <motion.div
                className="h-full bg-gradient-to-r from-blue-600 via-sky-400 to-cyan-300"
                style={{ width: `${progress}%` }}
                transition={{ duration: 0.08 }}
              />
            </div>

            <div className="mt-3 flex w-full items-center justify-between font-mono text-xs text-slate-400">
              <span className="truncate pr-3 text-left">{BOOT_SEQUENCE[stepIndex]}</span>
              <span className="tabular-nums text-sky-300">{Math.round(progress)}%</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom motto footer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.55 }}
        className="absolute bottom-6 inset-x-0 text-center font-mono text-[10px] tracking-[0.26em] text-slate-500 uppercase sm:bottom-8"
      >
        {SHADOW_FORCE_IDENTITY.organization} · {SHADOW_FORCE_IDENTITY.motto}
      </motion.div>
    </div>
  );
};
