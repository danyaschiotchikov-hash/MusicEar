import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PlaybackSettings } from '../types';
import { audioEngine } from '../audio/audioEngine';
import {
  RealizedMelodicDictation,
  realizeMelodicDictation,
  RealizedDictationNote,
  DictationTopic,
  DICTATION_TOPICS,
  DEGREE_META,
} from '../audio/melodicDictationData';
import {
  DictationStaffScore,
  StaffPaperTheme,
} from './DictationStaffScore';
import {
  Play,
  Square,
  Sparkles,
  CheckCircle2,
  Eye,
  EyeOff,
  Volume2,
  Music,
  ListRestart,
  Clock,
  BookOpen,
  Headphones,
  FileMusic,
  Layers,
  ArrowRight,
  ListOrdered,
  LayoutGrid,
  BarChart2,
} from 'lucide-react';

interface MelodicDictationModeCardProps {
  settings: PlaybackSettings;
  onSettingsChange?: (updated: Partial<PlaybackSettings>) => void;
  onPlayCadence: (tonic: string, mode: 'major' | 'minor') => void;
}

const RUSSIAN_NOTE_MAP: Record<string, string> = {
  C: 'До',
  'C#': 'До♯',
  Db: 'Ре♭',
  D: 'Ре',
  'D#': 'Ре♯',
  Eb: 'Ми♭',
  E: 'Ми',
  F: 'Фа',
  'F#': 'Фа♯',
  Gb: 'Соль♭',
  G: 'Соль',
  'G#': 'Соль♯',
  Ab: 'Ля♭',
  A: 'Ля',
  'A#': 'Ля♯',
  Bb: 'Си♭',
  B: 'Си',
  H: 'Си',
};

const OCTAVE_SUPERSCRIPTS: Record<number, string> = {
  2: '²',
  3: '³',
  4: '⁴',
  5: '⁵',
  6: '⁶',
};

const DURATION_RU_MAP: Record<string, string> = {
  '♩': 'Четверть',
  '♪': 'Восьмая',
  '𝅗𝅥': 'Половинная',
  '𝅗𝅥.': 'Половинная с точкой',
  '♩.': 'Четверть с точкой',
  '♪.': 'Восьмая с точкой',
  '𝅝': 'Целая',
  '𝅘𝅥𝅯': 'Шестнадцатая',
};

function formatRussianNoteWithOctave(noteName: string, octave: number): {
  ruBase: string;
  ruWithOct: string;
  latinWithOct: string;
} {
  const ruBase = RUSSIAN_NOTE_MAP[noteName] || noteName;
  const octSup = OCTAVE_SUPERSCRIPTS[octave] || `(${octave})`;
  return {
    ruBase,
    ruWithOct: `${ruBase}${octSup}`,
    latinWithOct: `${noteName}${octave}`,
  };
}

function getDegreeInfo(degCode: string, mode: 'major' | 'minor'): {
  roman: string;
  nameRu: string;
  isStable: boolean;
  tendency: string;
  isChromatic?: boolean;
} {
  const meta = DEGREE_META[degCode];
  const roman = meta?.roman || degCode;
  const cleanCode = degCode.replace('.1', '').replace('.2', '');
  const isStable = cleanCode === '1' || cleanCode === '3' || cleanCode === '5' || cleanCode === '8';

  let tendency = isStable ? 'Опора лада' : '→ Устой';
  if (cleanCode === '7' || degCode === '7.1') tendency = '→ I (вводный)';
  else if (cleanCode === '2' || degCode === '2.2') tendency = '→ I / III';
  else if (cleanCode === '4') tendency = '→ III';
  else if (cleanCode === '6' || degCode === '6.1') tendency = '→ V';
  else if (degCode === 'b2') tendency = '→ I (неаполит.)';
  else if (degCode === '#4') tendency = '→ V (к доминанте)';
  else if (degCode === 'b6') tendency = '→ V (гарм. VI♭)';

  let nameRu = meta?.ru || 'Ступень';
  if (cleanCode === '1' || cleanCode === '8') nameRu = 'I ст. Тоника';
  else if (cleanCode === '2') nameRu = 'II ст. Вводная';
  else if (cleanCode === '3') nameRu = mode === 'major' ? 'III ст. Медианта' : 'III ст. Терция';
  else if (cleanCode === '4') nameRu = 'IV ст. Субдоминанта';
  else if (cleanCode === '5') nameRu = 'V ст. Доминанта';
  else if (cleanCode === '6') nameRu = 'VI ст. Субмедианта';
  else if (cleanCode === '7') nameRu = 'VII ст. Вводный тон';
  else if (degCode === 'b2') nameRu = '♭II ст. Неаполит.';
  else if (degCode === '#4') nameRu = '♯IV ст. Альтерация';
  else if (degCode === 'b6') nameRu = '♭VI ст. Гармонич.';

  return {
    roman,
    nameRu,
    isStable,
    tendency,
    isChromatic: meta?.isChromatic || false,
  };
}

interface UnifiedDictationNoteCardProps {
  note: RealizedDictationNote;
  isCurrentPlaying: boolean;
  scaleMode: 'major' | 'minor';
  onClick: () => void;
  showMeasureBadge?: boolean;
}

const UnifiedDictationNoteCard: React.FC<UnifiedDictationNoteCardProps> = ({
  note,
  isCurrentPlaying,
  scaleMode,
  onClick,
  showMeasureBadge = true,
}) => {
  const noteFmt = formatRussianNoteWithOctave(note.noteName, note.octave);
  const degInfo = getDegreeInfo(note.degreeCode, scaleMode);
  const durRu = DURATION_RU_MAP[note.rhythmSymbol] || `${note.beats} д.`;

  return (
    <div
      onClick={onClick}
      className={`p-3 rounded-2xl border flex flex-col justify-between transition-all duration-150 cursor-pointer select-none group relative h-full min-h-[225px] ${
        isCurrentPlaying
          ? 'bg-indigo-950/95 border-indigo-400 ring-2 ring-indigo-400 shadow-lg shadow-indigo-500/25 scale-[1.03] z-10'
          : degInfo.isStable
          ? 'bg-slate-900/90 border-slate-750 hover:border-indigo-400/80 hover:bg-slate-850 hover:shadow-md'
          : 'bg-slate-900/70 border-slate-800 hover:border-indigo-400/80 hover:bg-slate-850 hover:shadow-md'
      }`}
      title={`Нажмите, чтобы прослушать ноту #${note.index + 1}: ${noteFmt.ruWithOct} (${degInfo.nameRu}, ${durRu})`}
    >
      {/* 1. TOP HEADER: ORDER NUMBER + MEASURE + DURATION */}
      <div className="flex items-center justify-between w-full pb-2 border-b border-white/5 text-xs font-mono">
        <div className="flex items-center gap-1.5">
          <span
            className={`px-2 py-0.5 rounded-lg text-xs font-black tracking-tight flex items-center gap-0.5 ${
              isCurrentPlaying
                ? 'bg-indigo-500 text-white shadow-xs'
                : 'bg-slate-800 text-slate-200 group-hover:bg-indigo-600 group-hover:text-white transition-colors'
            }`}
          >
            <span>№</span>
            <span>{note.index + 1}</span>
          </span>
          {showMeasureBadge && (
            <span className="text-[11px] font-sans font-medium text-slate-400">
              Т.{note.measure}
            </span>
          )}
        </div>

        {/* Duration Symbol and Beats */}
        <div
          className="flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-slate-950/80 border border-slate-800 text-[11px] font-mono text-slate-300"
          title={`${durRu} (${note.beats} доли)`}
        >
          <span className="font-serif text-sm leading-none text-indigo-300">
            {note.rhythmSymbol}
          </span>
          <span className="text-[10px] text-slate-400">
            {note.beats}д.
          </span>
        </div>
      </div>

      {/* 2. CENTER: NOTE PITCH IN SOLFEGE & SCIENTIFIC NOTATION */}
      <div className="py-2 flex flex-col items-center justify-center text-center">
        <div className="flex items-baseline gap-0.5">
          <span className="text-2xl font-black text-white font-sans tracking-tight">
            {noteFmt.ruBase}
          </span>
          <span className="text-sm font-extrabold text-indigo-400 font-mono">
            {OCTAVE_SUPERSCRIPTS[note.octave] || note.octave}
          </span>
        </div>
        <div className="flex items-center gap-1 mt-0.5">
          <span className="text-xs font-mono font-semibold text-slate-300">
            {noteFmt.latinWithOct}
          </span>
          <span className="text-[10px] text-slate-400 font-sans">
            • {durRu}
          </span>
        </div>
      </div>

      {/* 3. BOTTOM: SCALE DEGREE & MODAL CONTEXT (UNIFIED SCHEME) */}
      <div className="pt-2 border-t border-white/10 flex flex-col gap-1.5">
        {/* Row 3A: Roman degree and Stability Tag */}
        <div className="flex items-center justify-between gap-1">
          <div className="flex items-center gap-1">
            <span className="text-[10px] text-slate-400 font-sans">Ст:</span>
            <span
              className={`text-base font-black font-mono leading-none ${
                degInfo.isStable
                  ? 'text-emerald-400'
                  : degInfo.isChromatic
                  ? 'text-amber-300'
                  : 'text-indigo-300'
              }`}
            >
              {degInfo.roman}
            </span>
          </div>

          <span
            className={`text-[9px] px-1.5 py-0.5 rounded-md font-sans font-semibold tracking-wide ${
              degInfo.isStable
                ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800/60'
                : degInfo.isChromatic
                ? 'bg-amber-950/80 text-amber-300 border border-amber-800/60'
                : 'bg-slate-800 text-slate-300 border border-slate-700'
            }`}
          >
            {degInfo.isStable ? 'Устой' : degInfo.isChromatic ? 'Хром.' : 'Неустой'}
          </span>
        </div>

        {/* Row 3B: Degree Function & Tendency (Standardized uniform slot) */}
        <div className="flex items-center justify-between px-2 py-1 rounded-lg bg-slate-950/60 border border-slate-800 text-[10px] font-sans">
          <span className="truncate max-w-[85px] text-slate-300 font-medium" title={degInfo.nameRu}>
            {degInfo.nameRu}
          </span>
          <span className="font-mono text-[10px] font-bold text-indigo-300/90 shrink-0">
            {degInfo.tendency}
          </span>
        </div>

        {/* Row 3C: Harmonic Hint (Fixed slot, placeholder if absent) */}
        <div className="flex items-center justify-between px-1 text-[10px] text-slate-400 font-mono">
          <span className="text-slate-500">Гармония:</span>
          <span className="font-bold text-amber-400/90 truncate max-w-[90px]">
            {note.harmonicHint ? `[${note.harmonicHint}]` : '—'}
          </span>
        </div>
      </div>

      {/* Pulse / Playing indicator */}
      {isCurrentPlaying && (
        <span className="absolute top-2 right-2 flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-indigo-500" />
        </span>
      )}
    </div>
  );
};

export const MelodicDictationModeCard: React.FC<MelodicDictationModeCardProps> = ({
  settings,
  onPlayCadence,
}) => {
  // Filters & Parameters
  const [measuresFilter, setMeasuresFilter] = useState<4 | 8 | 12 | 16>(8);
  const [topicFilter, setTopicFilter] = useState<DictationTopic | 'all'>('all');
  const [keyTonic, setKeyTonic] = useState<string>('any');
  const [scaleMode, setScaleMode] = useState<'major' | 'minor'>('major');

  // Input & Visual State
  const [withCountIn, setWithCountIn] = useState<boolean>(true);
  const [listenCount, setListenCount] = useState<number>(0);

  // Active dictation
  const [dictation, setDictation] = useState<RealizedMelodicDictation>(() =>
    realizeMelodicDictation(undefined, 2, 'any', 'major', undefined, 8)
  );

  // Whether answer is revealed
  const [isRevealed, setIsRevealed] = useState<boolean>(false);
  const [showStaffScoreAlso, setShowStaffScoreAlso] = useState<boolean>(false);
  const [paperTheme, setPaperTheme] = useState<StaffPaperTheme>('parchment');
  const [cardsViewLayout, setCardsViewLayout] = useState<'measures' | 'continuous'>('measures');

  // Computed pedagogical metrics of the dictation for quick comprehension
  const dictationStats = useMemo(() => {
    if (!dictation || !dictation.notes.length) return null;
    const midis = dictation.notes.map((n) => n.midi);
    const minMidi = Math.min(...midis);
    const maxMidi = Math.max(...midis);
    const minNote = dictation.notes.find((n) => n.midi === minMidi);
    const maxNote = dictation.notes.find((n) => n.midi === maxMidi);
    const stableCount = dictation.notes.filter((n) => n.isStable).length;
    const unstableCount = dictation.notes.length - stableCount;

    const minFmt = minNote
      ? formatRussianNoteWithOctave(minNote.noteName, minNote.octave).ruWithOct
      : '';
    const maxFmt = maxNote
      ? formatRussianNoteWithOctave(maxNote.noteName, maxNote.octave).ruWithOct
      : '';

    return {
      totalNotes: dictation.notes.length,
      ambitus: `${minFmt} — ${maxFmt}`,
      stableCount,
      unstableCount,
    };
  }, [dictation]);

  // Playback state
  const [activePlayingIndex, setActivePlayingIndex] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [activePlayingSection, setActivePlayingSection] = useState<string | null>(null);

  // Timers tracker
  const playbackTimersRef = useRef<number[]>([]);

  const clearTimers = () => {
    playbackTimersRef.current.forEach((id) => window.clearTimeout(id));
    playbackTimersRef.current = [];
  };

  useEffect(() => {
    return () => {
      clearTimers();
      audioEngine.stopAll();
    };
  }, []);

  // Play sequence of notes
  const playNotesSequence = useCallback(
    (
      notesToPlay: RealizedDictationNote[],
      includeCountIn = false,
      sectionLabel?: string,
      onComplete?: () => void
    ) => {
      clearTimers();
      audioEngine.stopAll();
      setIsPlaying(true);
      if (sectionLabel) setActivePlayingSection(sectionLabel);

      const tempoFactor = settings.tempo || 1.0;
      const currentBpm = Math.round(dictation.bpm * tempoFactor);
      const beatSec = 60 / currentBpm;

      const ctx = audioEngine.getContext();
      let startTime = ctx.currentTime + 0.05;

      // 1-measure count-in metronome click
      if (includeCountIn && withCountIn) {
        let beatsPerBar = 4;
        if (dictation.timeSignature === '2/4') beatsPerBar = 2;
        else if (dictation.timeSignature === '3/4' || dictation.timeSignature === '3/8') beatsPerBar = 3;
        else if (dictation.timeSignature === '6/8') beatsPerBar = 2;

        for (let b = 0; b < beatsPerBar; b++) {
          const clickTime = startTime + b * beatSec;
          audioEngine.playMetronomeClick(clickTime, b === 0, 0.65);
        }
        startTime += beatsPerBar * beatSec;
      }

      let cumulativeTime = 0;
      notesToPlay.forEach((note, idx) => {
        const noteTime = startTime + cumulativeTime;
        const isLast = idx === notesToPlay.length - 1;
        const durSec = Math.max(0.12, note.beats * beatSec);

        // Sound note
        audioEngine.playSingleNote(note.midi, noteTime, durSec, 1.25, settings, true, isLast);

        // Schedule visual note highlight
        const highlightTimer = window.setTimeout(() => {
          setActivePlayingIndex(note.index);
        }, Math.max(0, (noteTime - ctx.currentTime) * 1000));
        playbackTimersRef.current.push(highlightTimer);

        cumulativeTime += durSec;
      });

      const totalMs = (startTime + cumulativeTime - ctx.currentTime + 0.4) * 1000;
      const finishTimer = window.setTimeout(() => {
        setActivePlayingIndex(null);
        setIsPlaying(false);
        setActivePlayingSection(null);
        if (onComplete) onComplete();
      }, Math.max(100, totalMs));
      playbackTimersRef.current.push(finishTimer);
    },
    [dictation, settings, withCountIn]
  );

  // Generate new dictation
  const handleGenerateNew = useCallback(
    (
      mCount = measuresFilter,
      topic = topicFilter,
      tonic = keyTonic,
      mode = scaleMode
    ) => {
      clearTimers();
      audioEngine.stopAll();
      setIsPlaying(false);
      setActivePlayingIndex(null);
      setActivePlayingSection(null);

      const resolvedTopic = topic === 'all' ? undefined : topic;
      const newDict = realizeMelodicDictation(undefined, 2, tonic, mode, resolvedTopic, mCount);
      setDictation(newDict);
      setIsRevealed(false);
      setShowStaffScoreAlso(false);
      setListenCount(0);

      // Automatically play cadence and initial playback after slight delay
      const autoTimer = window.setTimeout(() => {
        playNotesSequence(newDict.notes, true, 'Целиком');
        setListenCount(1);
      }, 350);
      playbackTimersRef.current.push(autoTimer);
    },
    [measuresFilter, topicFilter, keyTonic, scaleMode, playNotesSequence]
  );

  // Play Full Dictation
  const handlePlayFull = () => {
    if (isPlaying) {
      clearTimers();
      audioEngine.stopAll();
      setIsPlaying(false);
      setActivePlayingIndex(null);
      setActivePlayingSection(null);
      return;
    }
    setListenCount((prev) => prev + 1);
    playNotesSequence(dictation.notes, withCountIn, 'Целиком');
  };

  // Play specific phrase or section
  const handlePlayMeasureRange = (startM: number, endM: number, label: string) => {
    if (isPlaying) {
      clearTimers();
      audioEngine.stopAll();
      setIsPlaying(false);
      setActivePlayingIndex(null);
      setActivePlayingSection(null);
      return;
    }
    const filteredNotes = dictation.notes.filter(
      (n) => n.measure >= startM && n.measure <= endM
    );
    if (filteredNotes.length > 0) {
      setListenCount((prev) => prev + 1);
      playNotesSequence(filteredNotes, false, label);
    }
  };

  // Play individual measure
  const handlePlaySingleMeasure = (mNum: number) => {
    const mNotes = dictation.notes.filter((n) => n.measure === mNum);
    if (mNotes.length > 0) {
      playNotesSequence(mNotes, false, `Такт ${mNum}`);
    }
  };

  // Play single note preview on card click
  const handlePlaySingleNote = (note: RealizedDictationNote) => {
    audioEngine.stopAll();
    setActivePlayingIndex(note.index);
    const now = audioEngine.getContext().currentTime + 0.02;
    audioEngine.playSingleNote(note.midi, now, 0.75, 1.25, settings);
    setTimeout(() => setActivePlayingIndex(null), 700);
  };

  // Available measure groupings for playback navigation
  const phraseButtons = useMemo(() => {
    const m = dictation.measuresCount;
    if (m === 4) {
      return [
        { label: 'Т. 1-2', start: 1, end: 2 },
        { label: 'Т. 3-4', start: 3, end: 4 },
      ];
    } else if (m === 8) {
      return [
        { label: 'Предложение 1 (т. 1-4)', start: 1, end: 4 },
        { label: 'Предложение 2 (т. 5-8)', start: 5, end: 8 },
      ];
    } else if (m === 12) {
      return [
        { label: 'Экспозиция (т. 1-4)', start: 1, end: 4 },
        { label: 'Развитие (т. 5-8)', start: 5, end: 8 },
        { label: 'Реприза (т. 9-12)', start: 9, end: 12 },
      ];
    } else {
      return [
        { label: 'Раздел A: т. 1-4', start: 1, end: 4 },
        { label: 'Раздел A: т. 5-8', start: 5, end: 8 },
        { label: 'Раздел B: т. 9-12', start: 9, end: 12 },
        { label: 'Раздел B: т. 13-16', start: 13, end: 16 },
      ];
    }
  }, [dictation.measuresCount]);

  const TONIC_OPTIONS = [
    { value: 'any', label: 'Любая (по умолчанию)' },
    { value: 'C', label: 'C (До)' },
    { value: 'G', label: 'G (Соль)' },
    { value: 'D', label: 'D (Ре)' },
    { value: 'A', label: 'A (Ля)' },
    { value: 'E', label: 'E (Ми)' },
    { value: 'F', label: 'F (Фа)' },
    { value: 'Bb', label: 'B♭ (Си♭)' },
  ];

  return (
    <div className="w-full flex flex-col items-center gap-4 max-w-5xl mx-auto text-slate-100">
      {/* ============================================================ */}
      {/* 1. TOP HEADER: PARAMETERS & FILTERS                           */}
      {/* ============================================================ */}
      <div className="w-full bg-slate-900/90 border border-slate-800 rounded-2xl p-3 sm:p-4 shadow-sm flex flex-col gap-3">
        {/* Row 1: Measures Count Selector (4, 8, 12, 16 тактов) */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pb-2.5 border-b border-white/5">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-semibold text-slate-400 mr-1 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-indigo-400" /> Объём диктанта:
            </span>
            <div className="flex items-center bg-slate-950/90 p-1 rounded-xl border border-slate-800">
              {([4, 8, 12, 16] as const).map((mCount) => (
                <button
                  key={mCount}
                  onClick={() => {
                    setMeasuresFilter(mCount);
                    handleGenerateNew(mCount, topicFilter, keyTonic, scaleMode);
                  }}
                  className={`px-2.5 py-1 text-xs font-bold rounded-lg transition cursor-pointer ${
                    measuresFilter === mCount
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {mCount === 16 ? '16 тактов (Макс.)' : `${mCount} такта`}
                </button>
              ))}
            </div>
          </div>

          {/* Tuning Cadence Button & Metronome Count-in */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => onPlayCadence(dictation.keyTonic, dictation.keyScaleMode)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-amber-300 border border-amber-500/30 text-xs font-semibold transition cursor-pointer active:scale-95 shadow-xs"
              title="Сыграть каданс настройки (T-S-D-T) для ощущения ладовой опоры"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Каданс настройки</span>
            </button>

            <button
              onClick={() => setWithCountIn(!withCountIn)}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                withCountIn
                  ? 'bg-indigo-950/70 border-indigo-500/60 text-indigo-300'
                  : 'bg-slate-950 border-slate-800 text-slate-500'
              }`}
              title="Отсчет 1 такта метрономом перед началом мелодии"
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Отсчет {withCountIn ? 'Вкл' : 'Выкл'}</span>
            </button>
          </div>
        </div>

        {/* Row 2: Topic & Key Parameters */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 text-xs">
          {/* Topic Selector */}
          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-medium">Тема сольфеджио:</span>
            <select
              value={topicFilter}
              onChange={(e) => {
                const newTopic = e.target.value as DictationTopic | 'all';
                setTopicFilter(newTopic);
                handleGenerateNew(measuresFilter, newTopic, keyTonic, scaleMode);
              }}
              className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1 text-slate-100 font-medium text-xs focus:outline-hidden focus:border-indigo-500 cursor-pointer max-w-[210px] sm:max-w-none truncate"
            >
              <option value="all">Все темы училища</option>
              {DICTATION_TOPICS.map((top) => (
                <option key={top.id} value={top.id}>
                  {top.nameRu}
                </option>
              ))}
            </select>
          </div>

          {/* Key and Mode Selectors */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-slate-400 font-medium">Тональность:</span>
            <select
              value={keyTonic}
              onChange={(e) => {
                const newTonic = e.target.value;
                setKeyTonic(newTonic);
                handleGenerateNew(measuresFilter, topicFilter, newTonic, scaleMode);
              }}
              className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-slate-100 font-mono text-xs focus:outline-hidden focus:border-indigo-500 cursor-pointer"
            >
              {TONIC_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <div className="flex items-center rounded-lg bg-slate-950 border border-slate-800 p-0.5">
              <button
                onClick={() => {
                  setScaleMode('major');
                  handleGenerateNew(measuresFilter, topicFilter, keyTonic, 'major');
                }}
                className={`px-2 py-0.5 rounded text-xs font-semibold transition cursor-pointer ${
                  scaleMode === 'major' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Мажор
              </button>
              <button
                onClick={() => {
                  setScaleMode('minor');
                  handleGenerateNew(measuresFilter, topicFilter, keyTonic, 'minor');
                }}
                className={`px-2 py-0.5 rounded text-xs font-semibold transition cursor-pointer ${
                  scaleMode === 'minor' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Минор
              </button>
            </div>
          </div>
        </div>

        {/* Info Banner: Current Dictation announced conditions */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-slate-950/70 border border-slate-800 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-indigo-300 flex items-center gap-1.5">
              <Music className="w-3.5 h-3.5 text-indigo-400" /> {dictation.title}
            </span>
            <span className="px-2 py-0.5 rounded-md bg-indigo-950 text-indigo-300 border border-indigo-800/60 text-xs font-mono font-bold">
              {dictation.timeSignature}
            </span>
            <span className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-200 text-xs font-semibold">
              {dictation.keyNameRu}
            </span>
            <span className="px-2 py-0.5 rounded-md bg-slate-850 text-slate-300 text-xs font-mono">
              {dictation.measuresCount} тактов
            </span>
            <span className="px-2 py-0.5 rounded-md bg-amber-950/70 text-amber-300 border border-amber-800/40 text-[11px]">
              {dictation.topicNameRu}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] text-slate-400 font-mono">
              Прослушано: <strong className="text-indigo-300">{listenCount}</strong> раз(а)
            </span>
          </div>
        </div>
      </div>

      {/* ============================================================ */}
      {/* 2. PLAYBACK TRANSPORT & MEASURE-BY-MEASURE CONTROLS           */}
      {/* ============================================================ */}
      <div className="w-full bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-lg flex flex-col gap-3.5">
        <div className="w-full flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/5">
          {/* Main Playback Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handlePlayFull}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-xs sm:text-sm transition cursor-pointer active:scale-95 shadow-sm ${
                isPlaying && activePlayingSection === 'Целиком'
                  ? 'bg-rose-600 text-white animate-pulse'
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white'
              }`}
            >
              {isPlaying && activePlayingSection === 'Целиком' ? (
                <>
                  <Square className="w-4 h-4 fill-current" />
                  <span>Остановить</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  <span>Слушать целиком ({dictation.measuresCount} тактов)</span>
                </>
              )}
            </button>

            {/* Phrases Playback */}
            {phraseButtons.map((phr) => {
              const isThisActive = isPlaying && activePlayingSection === phr.label;
              return (
                <button
                  key={phr.label}
                  onClick={() => handlePlayMeasureRange(phr.start, phr.end, phr.label)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                    isThisActive
                      ? 'bg-rose-600 text-white animate-pulse'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                  }`}
                  title={`Слушать ${phr.label}`}
                >
                  {phr.label}
                </button>
              );
            })}
          </div>

          {/* New Dictation Refresh Button */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleGenerateNew()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition cursor-pointer active:scale-95"
              title="Сгенерировать другой диктант с текущими параметрами"
            >
              <ListRestart className="w-3.5 h-3.5" />
              <span>Новый диктант</span>
            </button>
          </div>
        </div>

        {/* Measure Navigation: pure audio buttons (NO note count or spoilers) */}
        <div className="w-full flex items-center gap-1.5 overflow-x-auto pb-1.5 text-xs font-mono scrollbar-thin">
          <span className="text-slate-400 text-[11px] font-sans mr-1 whitespace-nowrap">
            Такты (слушать):
          </span>
          {dictation.measures.map((m) => {
            const isPlayingThisM = isPlaying && activePlayingSection === `Такт ${m.measureNumber}`;
            return (
              <button
                key={m.measureNumber}
                onClick={() => handlePlaySingleMeasure(m.measureNumber)}
                className={`px-2.5 py-1 rounded-lg border text-xs font-semibold transition cursor-pointer whitespace-nowrap flex items-center gap-1 ${
                  isPlayingThisM
                    ? 'bg-rose-600 border-rose-400 text-white animate-pulse'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
                title={`Слушать такт ${m.measureNumber}`}
              >
                <Play className="w-2.5 h-2.5 fill-current" />
                <span>Т.{m.measureNumber}</span>
              </button>
            );
          })}
        </div>

        {/* ============================================================ */}
        {/* 3. MAIN WORKSPACE                                            */}
        {/* BEFORE REVEAL: NO CARDS AT ALL (TO AVOID ANY SPOILERS/HINTS) */}
        {/* AFTER REVEAL: CARDS WITH NOTES AND SCALE DEGREES SIGNED UNDER */}
        {/* ============================================================ */}
        {!isRevealed ? (
          /* ---------------------------------------------------------- */
          /* NO CARDS BEFORE REVEAL (Слуховая комната без подсказок)   */
          /* ---------------------------------------------------------- */
          <div className="w-full py-8 px-4 sm:px-6 rounded-2xl bg-slate-950/80 border border-slate-800/90 flex flex-col items-center justify-center text-center gap-5 my-1">
            <div className="w-16 h-16 rounded-2xl bg-indigo-950/70 border border-indigo-700/50 flex items-center justify-center text-indigo-400 shadow-md">
              <Headphones className="w-8 h-8" />
            </div>

            <div className="max-w-xl flex flex-col gap-2">
              <h3 className="text-lg font-bold text-slate-100 font-sans">
                Слуховой диктант: запись на слух
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed font-sans">
                Возьмите нотную тетрадь и карандаш. Прослушайте каданс настройки для ощущения тоники,
                затем прослушайте диктант целиком и по предложениям.
              </p>
              <div className="inline-flex items-center justify-center gap-2 mt-1 px-3 py-1.5 rounded-xl bg-amber-950/40 border border-amber-500/30 text-amber-300 text-xs font-medium">
                <span>🛡️</span>
                <span>До показа ответа карточки с нотами и ритмом скрыты, чтобы исключить подсказки.</span>
              </div>
            </div>

            {/* BIG PROMINENT ACTION BUTTON: ПОКАЗАТЬ ОТВЕТ */}
            <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
              <button
                onClick={() => setIsRevealed(true)}
                className="flex items-center gap-2.5 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm sm:text-base shadow-lg hover:shadow-indigo-500/25 active:scale-95 transition cursor-pointer"
              >
                <Eye className="w-5 h-5" />
                <span>Показать ответ (карточки с нотами и ступенями)</span>
              </button>

              <button
                onClick={handlePlayFull}
                className="flex items-center gap-2 px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs sm:text-sm border border-slate-700 transition cursor-pointer active:scale-95"
              >
                <Volume2 className="w-4 h-4 text-indigo-400" />
                <span>Ещё раз послушать целиком</span>
              </button>
            </div>
          </div>
        ) : (
          /* ---------------------------------------------------------- */
          /* ANSWER VIEW: CARDS WITH NOTES & SCALE DEGREES UNDERNEATH   */
          /* ---------------------------------------------------------- */
          <div className="w-full flex flex-col gap-4 pt-1">
            {/* Answer Control Banner */}
            <div className="w-full flex flex-wrap items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl bg-emerald-950/50 border border-emerald-600/40 text-xs">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="flex items-center gap-1.5 font-bold text-emerald-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Ответ: карточки в единой схеме по порядку</span>
                </span>
                <span className="text-[11px] text-emerald-200/80 font-mono">
                  ({dictation.notes.length} нот по порядку, {dictation.measuresCount} тактов)
                </span>
              </div>

              {/* View Layout Toggle & Controls */}
              <div className="flex items-center gap-2 flex-wrap">
                {/* Segmented layout switcher: By measures vs Continuous timeline */}
                <div className="flex items-center bg-slate-900 border border-slate-700 rounded-lg p-0.5 text-xs font-semibold">
                  <button
                    onClick={() => setCardsViewLayout('measures')}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition cursor-pointer text-[11px] ${
                      cardsViewLayout === 'measures'
                        ? 'bg-indigo-600 text-white font-bold shadow-xs'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                    title="Сгруппировать карточки по тактам (в строгом порядке)"
                  >
                    <LayoutGrid className="w-3 h-3" />
                    <span>По тактам</span>
                  </button>

                  <button
                    onClick={() => setCardsViewLayout('continuous')}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition cursor-pointer text-[11px] ${
                      cardsViewLayout === 'continuous'
                        ? 'bg-indigo-600 text-white font-bold shadow-xs'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                    title="Сплошная лента: все ноты по порядку от 1 до N"
                  >
                    <ListOrdered className="w-3 h-3" />
                    <span>Сплошная лента (1 → {dictation.notes.length})</span>
                  </button>
                </div>

                {/* Toggle Staff Score View also */}
                <button
                  onClick={() => setShowStaffScoreAlso(!showStaffScoreAlso)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold transition cursor-pointer ${
                    showStaffScoreAlso
                      ? 'bg-indigo-600 text-white border-indigo-400'
                      : 'bg-slate-900 text-slate-300 border-slate-700 hover:text-white'
                  }`}
                  title="Показать также классический нотный стан VexFlow"
                >
                  <FileMusic className="w-3.5 h-3.5" />
                  <span>{showStaffScoreAlso ? 'Скрыть стан' : 'Нотный стан'}</span>
                </button>

                {/* Hide Answer back */}
                <button
                  onClick={() => setIsRevealed(false)}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 text-xs font-medium transition cursor-pointer"
                  title="Скрыть карточки и вернуться к режиму тренировки на слух"
                >
                  <EyeOff className="w-3.5 h-3.5" />
                  <span>Скрыть ответ</span>
                </button>
              </div>
            </div>

            {/* Quick Educational Overview / Metrics Banner */}
            {dictationStats && (
              <div className="w-full grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col gap-0.5">
                  <span className="text-[10px] text-slate-400 font-sans">Последовательность:</span>
                  <span className="font-mono font-bold text-indigo-300 text-xs flex items-center gap-1">
                    <ListOrdered className="w-3.5 h-3.5 text-indigo-400" />
                    <span>{dictationStats.totalNotes} нот по порядку</span>
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col gap-0.5">
                  <span className="text-[10px] text-slate-400 font-sans">Диапазон (Амбитус):</span>
                  <span className="font-mono font-bold text-amber-300 text-xs">
                    {dictationStats.ambitus}
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col gap-0.5">
                  <span className="text-[10px] text-slate-400 font-sans">Ладовая опора:</span>
                  <span className="font-mono font-bold text-emerald-300 text-xs">
                    {dictationStats.stableCount} устоев • {dictationStats.unstableCount} неустоев
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col gap-0.5">
                  <span className="text-[10px] text-slate-400 font-sans">Структура диктанта:</span>
                  <span className="font-mono font-bold text-slate-200 text-xs truncate">
                    {dictation.keyNameRu} • {dictation.timeSignature}
                  </span>
                </div>
              </div>
            )}

            {/* ========================================================= */}
            {/* PRIMARY ANSWER VIEW: UNIFIED SCHEME CARDS IN ORDER        */}
            {/* ========================================================= */}
            {cardsViewLayout === 'measures' ? (
              /* VIEW MODE A: GROUPED BY MEASURES (WITH ORDER BADGES № 1..N) */
              <div className="w-full flex flex-col gap-3">
                {dictation.measures.map((meas) => {
                  const isPlayingThisM = isPlaying && activePlayingSection === `Такт ${meas.measureNumber}`;
                  const firstNoteNum = meas.notes[0]?.index + 1;
                  const lastNoteNum = meas.notes[meas.notes.length - 1]?.index + 1;

                  return (
                    <div
                      key={`meas-answer-${meas.measureNumber}`}
                      className={`w-full p-3 sm:p-3.5 rounded-2xl border transition-all ${
                        isPlayingThisM
                          ? 'bg-slate-900/95 border-indigo-500/70 shadow-md ring-1 ring-indigo-500/40'
                          : 'bg-slate-950/90 border-slate-800/90'
                      }`}
                    >
                      {/* Measure Header */}
                      <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-white/5 text-xs font-mono">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-slate-100 text-sm">
                            Такт {meas.measureNumber}
                          </span>
                          <span className="text-[11px] text-indigo-300 font-mono font-semibold px-2 py-0.5 rounded-md bg-indigo-950/80 border border-indigo-800/50">
                            ноты № {firstNoteNum}{lastNoteNum !== firstNoteNum ? `–${lastNoteNum}` : ''}
                          </span>
                          <span className="text-[11px] text-slate-400 font-sans hidden sm:inline">
                            ({meas.notes.length} {meas.notes.length === 1 ? 'нота' : meas.notes.length < 5 ? 'ноты' : 'нот'})
                          </span>
                        </div>

                        <button
                          onClick={() => handlePlaySingleMeasure(meas.measureNumber)}
                          className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-indigo-950/70 hover:bg-indigo-900 text-indigo-300 border border-indigo-700/50 text-[11px] font-sans font-semibold transition cursor-pointer active:scale-95"
                          title={`Слушать такт ${meas.measureNumber}`}
                        >
                          <Play className="w-3 h-3 fill-current" />
                          <span>Слушать такт</span>
                        </button>
                      </div>

                      {/* UNIFORM GRID OF CARDS IN THIS MEASURE */}
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
                        {meas.notes.map((note) => (
                          <UnifiedDictationNoteCard
                            key={`note-m-${note.index}`}
                            note={note}
                            isCurrentPlaying={activePlayingIndex === note.index}
                            scaleMode={dictation.keyScaleMode}
                            onClick={() => handlePlaySingleNote(note)}
                            showMeasureBadge={false}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* VIEW MODE B: CONTINUOUS ORDERED STREAM (1 → N) */
              <div className="w-full p-3.5 sm:p-4 rounded-2xl bg-slate-950/90 border border-slate-800/90 flex flex-col gap-3">
                <div className="flex items-center justify-between pb-2 border-b border-white/5 text-xs">
                  <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                    <ListOrdered className="w-4 h-4 text-indigo-400" />
                    <span>Сплошная лента диктанта (ноты от № 1 до № {dictation.notes.length} по порядку)</span>
                  </span>
                  <span className="text-slate-400 text-[11px] hidden sm:inline">
                    Единая схема: номер, длительность, нота, ступень, тяготение
                  </span>
                </div>

                {/* UNIFORM GRID OF ALL NOTES IN CONTINUOUS ORDER */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
                  {dictation.notes.map((note) => (
                    <UnifiedDictationNoteCard
                      key={`note-c-${note.index}`}
                      note={note}
                      isCurrentPlaying={activePlayingIndex === note.index}
                      scaleMode={dictation.keyScaleMode}
                      onClick={() => handlePlaySingleNote(note)}
                      showMeasureBadge={true}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* OPTIONAL ACADEMIC STAFF SCORE ON REVEAL */}
            {showStaffScoreAlso && (
              <div className="w-full flex flex-col gap-2 p-3 rounded-2xl bg-slate-950/90 border border-slate-800">
                <div className="flex items-center justify-between px-1 text-xs text-slate-400">
                  <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                    <Music className="w-3.5 h-3.5 text-indigo-400" /> Нотный стан (VexFlow)
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setPaperTheme('parchment')}
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold cursor-pointer ${
                        paperTheme === 'parchment' ? 'bg-amber-800/70 text-amber-100' : 'text-slate-400'
                      }`}
                    >
                      Пергамент
                    </button>
                    <button
                      onClick={() => setPaperTheme('dark')}
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold cursor-pointer ${
                        paperTheme === 'dark' ? 'bg-slate-800 text-slate-100' : 'text-slate-400'
                      }`}
                    >
                      Тёмная
                    </button>
                  </div>
                </div>

                <DictationStaffScore
                  dictation={dictation}
                  userDegrees={dictation.notes.map((n) => n.degreeCode)}
                  selectedSlotIndex={activePlayingIndex ?? 0}
                  activePlayingIndex={activePlayingIndex}
                  isChecked={true}
                  isRevealed={true}
                  paperTheme={paperTheme}
                  scoreViewMode="master"
                  showRomanDegrees={true}
                  showNoteNames={true}
                  showRestsForEmpty={false}
                  onSelectSlot={(idx) => {
                    if (dictation.notes[idx]) handlePlaySingleNote(dictation.notes[idx]);
                  }}
                  onPlayMeasure={handlePlaySingleMeasure}
                  onPlayNote={handlePlaySingleNote}
                  onToggleTheme={(thm) => setPaperTheme(thm)}
                />
              </div>
            )}

            {/* Solfeggio Pedagogical & Harmonic Analysis Card */}
            <div className="w-full mt-1 p-3.5 rounded-xl bg-slate-950/90 border border-indigo-900/50 flex flex-col gap-2 text-xs">
              <div className="flex items-center gap-2 font-bold text-indigo-300">
                <BookOpen className="w-4 h-4" />
                <span>Теоретический анализ диктанта (Курс музыкального училища)</span>
              </div>
              <p className="text-slate-300 leading-relaxed font-sans">
                {dictation.pedagogicalNotes}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
