import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mic,
  Volume2,
  Play,
  Pause,
  Upload,
  Trash2,
  X,
  Radio,
  FolderLock,
  Calendar,
} from 'lucide-react';
import { AudioCategory, AudioRecordMeta } from '../types';
import { SHADOW_FORCE_IDENTITY } from '../data/intelligenceData';
import {
  deleteAudioRecord,
  getAudioBlob,
  saveAudioRecord,
} from '../utils/audioStore';
import { ResilientImage, TacticalFrame } from './TacticalFrame';

interface RecordsSectionProps {
  records: AudioRecordMeta[];
  onRefreshRecords: () => Promise<void>;
}

const CATEGORIES: { id: 'all' | AudioCategory; label: string }[] = [
  { id: 'all', label: 'ALL AUDIO LOGS' },
  { id: 'intercepts', label: 'INTERCEPTS' },
  { id: 'field', label: 'FIELD AUDIO' },
  { id: 'debriefings', label: 'DEBRIEFINGS' },
];

function formatDuration(sec: number) {
  if (!Number.isFinite(sec) || sec <= 0) return '00:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

const EMPTY_SLOT_COUNT = 6;

export const RecordsSection: React.FC<RecordsSectionProps> = ({
  records,
  onRefreshRecords,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | AudioCategory>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);

  // Audio playback state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.85);

  // Upload form state
  const [title, setTitle] = useState('');
  const [recordedDate, setRecordedDate] = useState(() =>
    new Date().toISOString().slice(0, 10),
  );
  const [category, setCategory] = useState<AudioCategory>('intercepts');
  const [notes, setNotes] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const filteredRecords = useMemo(() => {
    if (selectedCategory === 'all') return records;
    return records.filter((r) => r.category === selectedCategory);
  }, [records, selectedCategory]);

  const activeRecord =
    filteredRecords.find((r) => r.id === selectedId) || filteredRecords[0] || null;

  useEffect(() => {
    let active = true;
    let createdUrl: string | null = null;

    async function loadAudio() {
      setIsPlaying(false);
      setCurrentTime(0);
      if (!activeRecord) {
        setAudioUrl(null);
        setDuration(0);
        return;
      }
      const blob = await getAudioBlob(activeRecord.id);
      if (!active) return;
      if (blob) {
        createdUrl = URL.createObjectURL(blob);
        setAudioUrl(createdUrl);
        setDuration(activeRecord.durationSec);
      } else {
        setAudioUrl(null);
      }
    }

    loadAudio();

    return () => {
      active = false;
      if (createdUrl) {
        URL.revokeObjectURL(createdUrl);
      }
    };
  }, [activeRecord]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  const togglePlay = () => {
    const el = audioRef.current;
    if (!el || !audioUrl) return;
    if (isPlaying) {
      el.pause();
    } else {
      el.play().catch(() => {});
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    setCurrentTime(val);
    if (audioRef.current) {
      audioRef.current.currentTime = val;
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadError(null);
    if (!file) {
      setUploadError('Please select an audio file.');
      return;
    }
    if (!title.trim()) {
      setUploadError('Please provide a recording title.');
      return;
    }

    setSaving(true);
    try {
      // Read real duration from selected file
      const tempUrl = URL.createObjectURL(file);
      const measuredDuration = await new Promise<number>((resolve) => {
        const probe = new Audio(tempUrl);
        probe.onloadedmetadata = () => {
          const d = Number.isFinite(probe.duration) ? probe.duration : 0;
          URL.revokeObjectURL(tempUrl);
          resolve(d);
        };
        probe.onerror = () => {
          URL.revokeObjectURL(tempUrl);
          resolve(0);
        };
      });

      const id = `rec-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const meta: AudioRecordMeta = {
        id,
        title: title.trim(),
        recordedDate,
        category,
        durationSec: measuredDuration,
        notes: notes.trim(),
        mimeType: file.type || 'audio/mpeg',
        fileName: file.name,
        addedAt: new Date().toISOString(),
      };

      await saveAudioRecord(meta, file);
      await onRefreshRecords();
      setSelectedId(id);
      setUploadOpen(false);
      setTitle('');
      setNotes('');
      setFile(null);
    } catch {
      setUploadError('Unable to store the audio recording locally.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await deleteAudioRecord(id);
    if (selectedId === id) setSelectedId(null);
    await onRefreshRecords();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.45 }}
      className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
    >
      {/* Top Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-sky-400/18 pb-5">
        <div>
          <p className="font-mono text-[11px] tracking-[0.2em] text-sky-300/80 uppercase">
            {SHADOW_FORCE_IDENTITY.city} · Audio Intelligence Archive
          </p>
          <h2 className="mt-1 font-display text-3xl font-bold tracking-[0.08em] text-white uppercase sm:text-4xl">
            Records
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setUploadOpen(true)}
          className="inline-flex cursor-pointer items-center gap-2 border border-sky-400/45 bg-sky-500/12 px-4 py-2 text-xs font-semibold tracking-wider text-sky-100 uppercase transition-colors hover:border-sky-300 hover:bg-sky-500/24"
        >
          <Upload className="h-3.5 w-3.5" />
          <span>Add Recording</span>
        </button>
      </div>

      {/* Main 3-Column Halo Infinite Database Inspired Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Category Rail */}
        <aside className="flex flex-col gap-2 lg:col-span-3">
          {CATEGORIES.map((cat) => {
            const count =
              cat.id === 'all'
                ? records.length
                : records.filter((r) => r.category === cat.id).length;
            const active = selectedCategory === cat.id;

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex cursor-pointer items-center justify-between border px-4 py-3 text-left transition-colors ${
                  active
                    ? 'border-sky-400/70 bg-sky-500/22 text-white'
                    : 'border-sky-400/14 bg-[#091220] text-slate-300 hover:border-sky-400/38 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5 font-display text-base font-semibold tracking-[0.08em] uppercase">
                  <Radio className={`h-4 w-4 ${active ? 'text-sky-300' : 'text-slate-500'}`} />
                  {cat.label}
                </span>
                <span className="font-mono text-xs tabular-nums text-sky-300/80">
                  {String(count).padStart(2, '0')}
                </span>
              </button>
            );
          })}

          <p className="mt-3 px-1 text-xs leading-relaxed text-slate-400">
            Audio recordings uploaded by the team are indexed here with playback controls
            and recording dates.
          </p>
        </aside>

        {/* Center Archive Grid (Empty State by Default) */}
        <section className="flex flex-col gap-4 lg:col-span-5">
          <TacticalFrame className="flex h-full min-h-[420px] flex-col p-5">
            <div className="flex items-center justify-between border-b border-sky-400/18 pb-2.5">
              <span className="font-mono text-xs tracking-[0.18em] text-sky-300 uppercase">
                {filteredRecords.length === 0 ? 'Awaiting Data' : 'Indexed Recordings'}
              </span>
              <span className="font-mono text-xs tabular-nums text-slate-400">
                {String(filteredRecords.length).padStart(2, '0')} /{' '}
                {String(Math.max(EMPTY_SLOT_COUNT, filteredRecords.length)).padStart(2, '0')}
              </span>
            </div>

            {filteredRecords.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center py-8 text-center">
                <div className="flex h-14 w-14 items-center justify-center border border-sky-400/25 bg-sky-500/8">
                  <FolderLock className="h-7 w-7 text-sky-400/70" />
                </div>

                <h3 className="mt-5 font-display text-2xl font-bold tracking-[0.12em] text-white uppercase">
                  NO RECORDS AVAILABLE
                </h3>
                <p className="mt-2 font-mono text-[11px] tracking-[0.18em] text-sky-300/75 uppercase">
                  CLASSIFIED AUDIO ARCHIVE — AWAITING DATA
                </p>

                {/* Subtle empty slot matrix inspired by Reference 4 */}
                <div className="mt-8 grid w-full max-w-sm grid-cols-3 gap-3">
                  {Array.from({ length: EMPTY_SLOT_COUNT }).map((_, i) => (
                    <div
                      key={i}
                      aria-hidden="true"
                      className="relative flex aspect-[4/3] items-center justify-center border border-dashed border-sky-400/16 bg-[#07101c]"
                    >
                      <span className="h-px w-full -rotate-25 bg-sky-400/10" />
                      <Mic className="absolute h-4 w-4 text-sky-400/25" />
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mt-4 flex flex-col gap-2.5 overflow-y-auto">
                {filteredRecords.map((rec, idx) => {
                  const isActive = activeRecord?.id === rec.id;
                  return (
                    <button
                      key={rec.id}
                      type="button"
                      onClick={() => setSelectedId(rec.id)}
                      className={`flex cursor-pointer items-center justify-between border p-3.5 text-left transition-colors ${
                        isActive
                          ? 'border-sky-400 bg-sky-500/18'
                          : 'border-sky-400/14 bg-[#07101c] hover:border-sky-400/40'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-sky-400/28 bg-sky-500/10 font-mono text-xs font-semibold tabular-nums text-sky-300">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-white">
                            {rec.title}
                          </p>
                          <p className="mt-0.5 font-mono text-[10px] tracking-wider text-slate-400 uppercase">
                            {rec.recordedDate} · {rec.category}
                          </p>
                        </div>
                      </div>
                      <span className="ml-3 shrink-0 font-mono text-xs tabular-nums text-sky-300">
                        {formatDuration(rec.durationSec)}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </TacticalFrame>
        </section>

        {/* Right Detail / Playback Inspector Panel + Circular Seal (Reference 4) */}
        <aside className="flex flex-col items-center gap-6 lg:col-span-4">
          {/* Circular Emblem Frame */}
          <div className="relative flex h-44 w-44 items-center justify-center">
            <div
              aria-hidden="true"
              className="animate-radar-spin-slow absolute inset-0 rounded-full border-2 border-dashed border-sky-400/30"
            />
            <div
              aria-hidden="true"
              className="absolute inset-2.5 rounded-full border border-sky-400/20 bg-sky-500/[0.04]"
            />
            <ResilientImage
              src={SHADOW_FORCE_IDENTITY.emblemUrl}
              alt="SHADOW FORCE Seal"
              fallbackLabel="SHADOW"
              className="sf-emblem-white h-32 w-32 object-contain"
            />
          </div>

          {/* Playback & Record Metadata Readout */}
          <TacticalFrame className="w-full p-5">
            {activeRecord ? (
              <div className="flex flex-col gap-4">
                <div className="flex items-start justify-between gap-2 border-b border-sky-400/16 pb-3">
                  <div>
                    <p className="font-mono text-[10px] tracking-[0.18em] text-sky-300 uppercase">
                      {activeRecord.category}
                    </p>
                    <h4 className="mt-1 font-display text-2xl font-bold tracking-wide text-white">
                      {activeRecord.title}
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(activeRecord.id)}
                    aria-label="Delete recording"
                    className="cursor-pointer border border-rose-500/30 p-1.5 text-rose-300 transition-colors hover:bg-rose-500/15"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex items-center gap-2 font-mono text-xs text-slate-400">
                  <Calendar className="h-3.5 w-3.5 text-sky-400" />
                  <span>{activeRecord.recordedDate}</span>
                </div>

                {activeRecord.notes && (
                  <p className="text-xs leading-relaxed text-slate-300">
                    {activeRecord.notes}
                  </p>
                )}

                {/* Real Audio Playback Controls */}
                <audio
                  ref={audioRef}
                  src={audioUrl ?? undefined}
                  onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                  onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  onEnded={() => setIsPlaying(false)}
                />

                <div className="border border-sky-400/20 bg-[#060f1b] p-3.5">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={togglePlay}
                      disabled={!audioUrl}
                      aria-label={isPlaying ? 'Pause recording' : 'Play recording'}
                      className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center border border-sky-400/60 bg-sky-500/18 text-white transition-colors hover:bg-sky-500/30 disabled:opacity-40"
                    >
                      {isPlaying ? (
                        <Pause className="h-4 w-4" />
                      ) : (
                        <Play className="h-4 w-4 pl-0.5" />
                      )}
                    </button>

                    <div className="flex-1">
                      <input
                        type="range"
                        min={0}
                        max={duration || 1}
                        step={0.1}
                        value={Math.min(currentTime, duration || 1)}
                        onChange={handleSeek}
                        className="w-full cursor-pointer accent-sky-400"
                      />
                      <div className="mt-1 flex justify-between font-mono text-[10px] tabular-nums text-slate-400">
                        <span>{formatDuration(currentTime)}</span>
                        <span>{formatDuration(duration)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-2 border-t border-sky-400/12 pt-2.5">
                    <Volume2 className="h-3.5 w-3.5 text-sky-400" />
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={volume}
                      onChange={(e) => setVolume(Number(e.target.value))}
                      aria-label="Volume"
                      className="w-28 cursor-pointer accent-sky-400"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3 text-center">
                <p className="font-display text-xl font-bold tracking-[0.1em] text-white uppercase">
                  Audio Playback Ready
                </p>
                <p className="text-xs leading-relaxed text-slate-400">
                  No audio recordings are currently stored in the{' '}
                  {SHADOW_FORCE_IDENTITY.organization} archive. Select Add Recording to
                  upload a real audio file when ready.
                </p>
                <div className="flex items-center justify-center gap-2 border-t border-sky-400/14 pt-3 font-mono text-[10px] tracking-[0.16em] text-slate-500 uppercase">
                  <Mic className="h-3.5 w-3.5 text-sky-400/50" />
                  <span>00:00 / 00:00 · STANDBY</span>
                </div>
              </div>
            )}
          </TacticalFrame>
        </aside>
      </div>

      {/* Add Real Audio Recording Modal */}
      <AnimatePresence>
        {uploadOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/78 p-4 backdrop-blur-sm"
            onClick={() => setUploadOpen(false)}
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleUploadSubmit}
              className="w-full max-w-md border border-sky-400/35 bg-[#081220] p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-sky-400/15 pb-3">
                <h3 className="font-display text-xl font-bold tracking-[0.08em] text-white uppercase">
                  Add Audio Recording
                </h3>
                <button
                  type="button"
                  onClick={() => setUploadOpen(false)}
                  aria-label="Close modal"
                  className="cursor-pointer p-1 text-slate-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 space-y-4">
                <div>
                  <label className="mb-1 block font-mono text-[11px] tracking-[0.14em] text-slate-400 uppercase">
                    Recording Title
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Enter title"
                    className="w-full border border-sky-400/22 bg-[#0b1729] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block font-mono text-[11px] tracking-[0.14em] text-slate-400 uppercase">
                      Date
                    </label>
                    <input
                      type="date"
                      value={recordedDate}
                      onChange={(e) => setRecordedDate(e.target.value)}
                      className="w-full border border-sky-400/22 bg-[#0b1729] px-3 py-2 text-xs text-white focus:border-sky-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block font-mono text-[11px] tracking-[0.14em] text-slate-400 uppercase">
                      Category
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as AudioCategory)}
                      className="w-full border border-sky-400/22 bg-[#0b1729] px-3 py-2 text-xs text-white focus:border-sky-400 focus:outline-none"
                    >
                      <option value="intercepts">Intercepts</option>
                      <option value="field">Field Audio</option>
                      <option value="debriefings">Debriefings</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block font-mono text-[11px] tracking-[0.14em] text-slate-400 uppercase">
                    Audio File
                  </label>
                  <input
                    type="file"
                    accept="audio/*"
                    onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                    className="w-full cursor-pointer border border-dashed border-sky-400/28 bg-[#0b1729] px-3 py-2.5 text-xs text-slate-300 file:mr-3 file:border-0 file:bg-sky-500/20 file:px-3 file:py-1 file:text-xs file:font-medium file:text-sky-200 hover:file:bg-sky-500/30"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-mono text-[11px] tracking-[0.14em] text-slate-400 uppercase">
                    Notes
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Optional notes"
                    className="w-full resize-none border border-sky-400/22 bg-[#0b1729] px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                  />
                </div>

                {uploadError && (
                  <p className="text-xs text-rose-400">{uploadError}</p>
                )}
              </div>

              <div className="mt-5 flex items-center justify-end gap-3 border-t border-sky-400/15 pt-4">
                <button
                  type="button"
                  onClick={() => setUploadOpen(false)}
                  className="cursor-pointer border border-sky-400/18 px-4 py-2 text-xs font-medium text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="cursor-pointer border border-sky-300/70 bg-sky-500/20 px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-sky-500/32 disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Recording'}
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
