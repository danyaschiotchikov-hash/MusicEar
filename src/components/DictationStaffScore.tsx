import React, { useEffect, useRef, useState, useMemo } from 'react';
import {
  Renderer,
  Stave,
  StaveNote,
  Voice,
  Formatter,
  Beam,
  Accidental,
  Annotation,
  Dot,
  Barline,
} from 'vexflow';
import {
  RealizedMelodicDictation,
  RealizedDictationNote,
  DEGREE_META,
} from '../audio/melodicDictationData';
import {
  Play,
  CheckCircle2,
  XCircle,
  Volume2,
  Sparkles,
  Eye,
  BookOpen,
  Palette,
  Layers,
  HelpCircle,
  Check,
  Music,
} from 'lucide-react';

export type StaffPaperTheme = 'parchment' | 'dark';
export type StaffScoreViewMode = 'student' | 'master' | 'comparison';

export interface DictationStaffScoreProps {
  dictation: RealizedMelodicDictation;
  userDegrees: (string | null)[];
  selectedSlotIndex: number;
  activePlayingIndex: number | null;
  isChecked: boolean;
  isRevealed: boolean;
  paperTheme?: StaffPaperTheme;
  scoreViewMode?: StaffScoreViewMode;
  showRomanDegrees?: boolean;
  showNoteNames?: boolean;
  showRestsForEmpty?: boolean;
  onSelectSlot: (index: number) => void;
  onPlayMeasure: (measureNumber: number) => void;
  onPlayNote: (note: RealizedDictationNote) => void;
  onToggleTheme?: (theme: StaffPaperTheme) => void;
  onToggleViewMode?: (mode: StaffScoreViewMode) => void;
  onToggleRomanDegrees?: () => void;
  onToggleNoteNames?: () => void;
  onToggleRestsForEmpty?: () => void;
}

const LETTERS = ['c', 'd', 'e', 'f', 'g', 'a', 'b'] as const;
const NATURAL_SEMITONES = [0, 2, 4, 5, 7, 9, 11] as const; // C, D, E, F, G, A, B

const TONIC_LETTER_INDICES: Record<string, number> = {
  C: 0,
  'C#': 0,
  Cb: 0,
  D: 1,
  'D#': 1,
  Db: 1,
  E: 2,
  'E#': 2,
  Eb: 2,
  F: 3,
  'F#': 3,
  G: 4,
  'G#': 4,
  Gb: 4,
  A: 5,
  'A#': 5,
  Ab: 5,
  B: 6,
  Bb: 6,
};

const DEGREE_LETTER_STEPS: Record<string, number> = {
  '1': 0,
  '#1': 0,
  'b2': 1,
  '2': 1,
  '#2': 1,
  '3': 2,
  '4': 3,
  '#4': 3,
  '5': 4,
  '#5': 4,
  'b6': 5,
  '6': 5,
  '#6': 5,
  'b7': 6,
  '7': 6,
  '8': 7,
  '2.2': 8,
  '3.2': 9,
  '7.1': -1,
  '6.1': -2,
  '5.1': -3,
};

const RUSSIAN_NOTE_NAMES: Record<string, string> = {
  c: 'До',
  'c#': 'До♯',
  cb: 'До♭',
  d: 'Ре',
  'd#': 'Ре♯',
  db: 'Ре♭',
  e: 'Ми',
  'e#': 'Ми♯',
  eb: 'Ми♭',
  f: 'Фа',
  'f#': 'Фа♯',
  fb: 'Фа♭',
  g: 'Соль',
  'g#': 'Соль♯',
  gb: 'Соль♭',
  a: 'Ля',
  'a#': 'Ля♯',
  ab: 'Ля♭',
  b: 'Си',
  'b#': 'Си♯',
  bb: 'Си♭',
};

export function getVexKey(tonic: string, scaleMode: 'major' | 'minor'): string {
  let clean = (tonic || 'C').trim();
  if (clean === 'H') clean = 'B';
  else if (clean === 'B') clean = 'Bb';
  else if (clean.toLowerCase() === 'fis' || clean === 'Fis') clean = 'F#';
  else if (clean.toLowerCase() === 'cis' || clean === 'Cis') clean = 'C#';
  else if (clean.toLowerCase() === 'gis' || clean === 'Gis') clean = 'G#';
  else if (clean.toLowerCase() === 'dis' || clean === 'Dis') clean = 'D#';
  else if (clean.toLowerCase() === 'ais' || clean === 'Ais') clean = 'A#';
  else if (clean.toLowerCase() === 'es' || clean === 'Es') clean = 'Eb';
  else if (clean.toLowerCase() === 'as' || clean === 'As') clean = 'Ab';
  else if (clean.toLowerCase() === 'des' || clean === 'Des') clean = 'Db';
  else if (clean.toLowerCase() === 'ges' || clean === 'Ges') clean = 'Gb';

  let letter = clean.charAt(0).toUpperCase();
  if (clean.length > 1) {
    letter += clean.slice(1);
  }

  const validVexMajor = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'F', 'Bb', 'Eb', 'Ab', 'Db', 'Gb'];
  const validVexMinor = ['Am', 'Em', 'Bm', 'F#m', 'C#m', 'G#m', 'Dm', 'Gm', 'Cm', 'Fm', 'Bbm', 'Ebm'];

  if (scaleMode === 'minor') {
    const candidate = `${letter}m`;
    return validVexMinor.includes(candidate) ? candidate : 'Am';
  }
  return validVexMajor.includes(letter) ? letter : 'C';
}

/**
 * Calculates academic pitch letter, accidental, and octave for VexFlow.
 */
export function getVexPitchAndMeta(
  tonic: string,
  scaleMode: 'major' | 'minor',
  degreeCode: string,
  baseTonicMidi: number
): {
  vexKeyNote: string;
  midi: number;
  noteNameRu: string;
  degreeRoman: string;
} {
  const isMinor = scaleMode === 'minor';
  const thirdSemis = isMinor ? 3 : 4;
  const sixthSemis = isMinor ? 8 : 9;
  const seventhSemis = 11; // default to leading tone in academic solfeggio

  const DEGREE_SEMITONES: Record<string, number> = {
    '1': 0,
    '2': 2,
    'b2': 1,
    '#1': 1,
    '#2': 3,
    '3': thirdSemis,
    '4': 5,
    '#4': 6,
    '5': 7,
    '#5': 8,
    'b6': 8,
    '6': sixthSemis,
    '#6': 9,
    'b7': 10,
    '7': seventhSemis,
    '8': 12,
    '2.2': 14,
    '3.2': 12 + thirdSemis,
    '7.1': -1,
    '6.1': isMinor ? -4 : -3,
    '5.1': -5,
  };

  const semis = DEGREE_SEMITONES[degreeCode] ?? 0;
  const midi = baseTonicMidi + semis;

  const cleanTonic = tonic || 'C';
  const tonicLetterIdx = TONIC_LETTER_INDICES[cleanTonic] ?? 0;
  const letterStep = DEGREE_LETTER_STEPS[degreeCode] ?? 0;
  const targetLetterIdx = ((tonicLetterIdx + letterStep) % 7 + 7) % 7;
  const letter = LETTERS[targetLetterIdx];

  const natSemi = NATURAL_SEMITONES[targetLetterIdx];
  const approxOct = Math.round((midi - natSemi) / 12) - 1;
  const natMidi = (approxOct + 1) * 12 + natSemi;
  const diff = midi - natMidi;

  let acc = '';
  if (diff === 1) acc = '#';
  else if (diff === -1) acc = 'b';
  else if (diff === 2) acc = '##';
  else if (diff === -2) acc = 'bb';

  const vexKeyNote = `${letter}${acc}/${approxOct}`;
  const baseRu = RUSSIAN_NOTE_NAMES[`${letter}${acc}`] || letter.toUpperCase();
  const noteNameRu = `${baseRu}${approxOct}`;
  const degreeRoman = DEGREE_META[degreeCode]?.roman || degreeCode;

  return {
    vexKeyNote,
    midi,
    noteNameRu,
    degreeRoman,
  };
}

export function getVexDuration(beats: number): {
  duration: string;
  hasDot: boolean;
  symbol: string;
  labelRu: string;
} {
  if (beats >= 3.8) return { duration: 'w', hasDot: false, symbol: '𝅝', labelRu: 'Целая' };
  if (beats >= 2.8) return { duration: 'h', hasDot: true, symbol: '𝅗𝅥.', labelRu: 'Половинная с точкой' };
  if (beats >= 1.8) return { duration: 'h', hasDot: false, symbol: '𝅗𝅥', labelRu: 'Половинная' };
  if (beats >= 1.3) return { duration: 'q', hasDot: true, symbol: '♩.', labelRu: 'Четверть с точкой' };
  if (beats >= 0.9) return { duration: 'q', hasDot: false, symbol: '♩', labelRu: 'Четверть' };
  if (beats >= 0.65) return { duration: '8', hasDot: true, symbol: '♪.', labelRu: 'Восьмая с точкой' };
  if (beats >= 0.4) return { duration: '8', hasDot: false, symbol: '♪', labelRu: 'Восьмая' };
  return { duration: '16', hasDot: false, symbol: '𝅘𝅥𝅯', labelRu: 'Шестнадцатая' };
}

function parseTimeSig(timeSig: string): { numerator: number; denominator: number } {
  const parts = (timeSig || '4/4').split('/');
  const numerator = parseInt(parts[0], 10) || 4;
  const denominator = parseInt(parts[1], 10) || 4;
  return { numerator, denominator };
}

export const DictationStaffScore: React.FC<DictationStaffScoreProps> = React.memo(({
  dictation,
  userDegrees,
  selectedSlotIndex,
  activePlayingIndex,
  isChecked,
  isRevealed,
  paperTheme = 'parchment',
  scoreViewMode = 'student',
  showRomanDegrees = true,
  showNoteNames = true,
  showRestsForEmpty = true,
  onSelectSlot,
  onPlayMeasure,
  onPlayNote,
  onToggleTheme,
  onToggleViewMode,
  onToggleRomanDegrees,
  onToggleNoteNames,
  onToggleRestsForEmpty,
}) => {
  const { keyTonic, keyScaleMode, timeSignature, measures, notes } = dictation;
  const vexKey = useMemo(() => getVexKey(keyTonic, keyScaleMode), [keyTonic, keyScaleMode]);
  const { numerator, denominator } = useMemo(() => parseTimeSig(timeSignature), [timeSignature]);

  // Base tonic MIDI (used to realize user's input notes accurately)
  const baseTonicMidi = useMemo(() => {
    const tonicRef = notes.find((n) => n.degreeCode === '1');
    if (tonicRef) return tonicRef.midi;
    const tonicLetterIdx = TONIC_LETTER_INDICES[keyTonic] ?? 0;
    let base = 60 + tonicLetterIdx;
    if (base > 67) base -= 12;
    return base;
  }, [notes, keyTonic]);

  // Group measures into systems of 4 bars (standard music sheet layout)
  const systems = useMemo(() => {
    const list: typeof measures[] = [];
    const barsPerSystem = 4;
    for (let i = 0; i < measures.length; i += barsPerSystem) {
      list.push(measures.slice(i, i + barsPerSystem));
    }
    return list;
  }, [measures]);

  const containerRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Active theme color styling constants
  const isParchment = paperTheme === 'parchment';
  const colors = useMemo(() => {
    if (isParchment) {
      return {
        bg: '#faf7ee',
        border: '#e2d9c8',
        staveLines: '#27272a',
        ledgerLines: '#27272a',
        stemsAndNotes: '#09090b',
        beam: '#09090b',
        rests: '#52525b',
        emptyPlaceholder: '#a1a1aa',
        selectedHalo: '#4f46e5',
        activePlaying: '#0284c7',
        correct: '#059669',
        incorrect: '#dc2626',
        textPrimary: '#18181b',
        textSecondary: '#52525b',
        textMuted: '#71717a',
      };
    }
    return {
      bg: '#090d16',
      border: '#1e293b',
      staveLines: '#475569',
      ledgerLines: '#64748b',
      stemsAndNotes: '#f8fafc',
      beam: '#f8fafc',
      rests: '#94a3b8',
      emptyPlaceholder: '#475569',
      selectedHalo: '#818cf8',
      activePlaying: '#38bdf8',
      correct: '#10b981',
      incorrect: '#fb7185',
      textPrimary: '#f8fafc',
      textSecondary: '#cbd5e1',
      textMuted: '#64748b',
    };
  }, [isParchment]);

  // Actual effective view mode
  const effectiveViewMode = useMemo(() => {
    if (!isChecked && !isRevealed) return 'student';
    return scoreViewMode;
  }, [isChecked, isRevealed, scoreViewMode]);

  useEffect(() => {
    systems.forEach((systemMeasures, systemIndex) => {
      const container = containerRefs.current[systemIndex];
      if (!container) return;

      container.innerHTML = '';

      const isFirstSystem = systemIndex === 0;
      const totalMeasuresInPiece = dictation.measuresCount;
      const totalWidth = 860;
      const totalHeight = 168; // Plenty of headroom and footroom for annotations & ledger lines
      const startX = 14;
      const endPadding = 16;
      const availableWidth = totalWidth - startX - endPadding;

      // Prefix width for Clef + Key Signature (+ Time Signature on line 1)
      const prefixWidth = isFirstSystem ? 116 : 84;
      const noteAvailableWidth = availableWidth - prefixWidth;
      const count = systemMeasures.length;
      const standardNoteWidth = noteAvailableWidth / Math.max(1, count);

      const renderer = new Renderer(container, Renderer.Backends.SVG);
      renderer.resize(totalWidth, totalHeight);
      const context = renderer.getContext();

      context.setFont('Bravura, "Academic Music", "Times New Roman", serif', 11);
      context.setFillStyle(colors.textPrimary);
      context.setStrokeStyle(colors.staveLines);

      let currentX = startX;

      systemMeasures.forEach((meas, mIdx) => {
        const isFirstInSystem = mIdx === 0;
        const isLastInPiece = meas.measureNumber === totalMeasuresInPiece;
        const staveWidth = isFirstInSystem
          ? standardNoteWidth + prefixWidth
          : standardNoteWidth;

        // Position stave vertically in center of system card
        const stave = new Stave(currentX, 24, staveWidth);

        if (isFirstInSystem) {
          stave.addClef('treble');
          stave.addKeySignature(vexKey);
          if (isFirstSystem) {
            stave.addTimeSignature(timeSignature);
          }
        }

        // Measure number indicator on barline (academic conservatory standard)
        stave.setMeasure(meas.measureNumber);

        if (isLastInPiece) {
          // Double final barline according to classical engraving rules
          stave.setEndBarType(Barline.type.END);
        }

        stave.setDefaultLedgerLineStyle({
          strokeStyle: colors.ledgerLines,
          lineWidth: 1.35,
        });

        stave.setContext(context).draw();

        // Process notes for this measure
        const measureStaveNotes: StaveNote[] = [];
        const measureRealizedNotes = meas.notes;

        measureRealizedNotes.forEach((refNote) => {
          const userDeg = userDegrees[refNote.index];
          const hasUserNote = userDeg !== null;
          const isSlotSelected = selectedSlotIndex === refNote.index;
          const isCurrentPlaying = activePlayingIndex === refNote.index;
          const isCorrect = userDeg === refNote.degreeCode;
          const { duration: vexDur, hasDot } = getVexDuration(refNote.beats);

          // Determine what pitch to render based on effectiveViewMode:
          // In 'master' mode: always render the canonical reference note.
          // In 'student' or 'comparison' mode: render the student's note if entered,
          // or if empty: render an academic rest or placeholder.
          const renderMasterNote = effectiveViewMode === 'master';

          let targetVexKey = '';
          let isRestNote = false;
          let noteDegreeRoman = '';
          let noteNameLabel = '';

          if (renderMasterNote) {
            // Master score mode
            const pMeta = getVexPitchAndMeta(keyTonic, keyScaleMode, refNote.degreeCode, baseTonicMidi);
            targetVexKey = pMeta.vexKeyNote;
            noteDegreeRoman = refNote.degreeRoman;
            noteNameLabel = pMeta.noteNameRu;
          } else if (hasUserNote) {
            // Student entered note
            const pMeta = getVexPitchAndMeta(keyTonic, keyScaleMode, userDeg, baseTonicMidi);
            targetVexKey = pMeta.vexKeyNote;
            noteDegreeRoman = pMeta.degreeRoman;
            noteNameLabel = pMeta.noteNameRu;
          } else {
            // Slot is empty (student has not yet written a note)
            if (showRestsForEmpty) {
              // Classical rest: on middle line B4
              isRestNote = true;
              targetVexKey = 'b/4';
              noteDegreeRoman = `? (${refNote.index + 1})`;
              noteNameLabel = 'пауза';
            } else {
              // Ghosted placeholder note at tonic
              const pMeta = getVexPitchAndMeta(keyTonic, keyScaleMode, '1', baseTonicMidi);
              targetVexKey = pMeta.vexKeyNote;
              noteDegreeRoman = `[${refNote.index + 1}]`;
              noteNameLabel = 'слот';
            }
          }

          // Build VexFlow StaveNote
          const staveNote = new StaveNote({
            clef: 'treble',
            keys: [targetVexKey],
            duration: isRestNote ? `${vexDur}r` : vexDur,
          });

          if (hasDot) {
            staveNote.addModifier(new Dot(), 0);
          }

          // -------------------------------------------------------------
          // ACADEMIC ANNOTATIONS: Scale Degrees & Note Names
          // -------------------------------------------------------------
          // 1. Scale degree Roman numeral below note
          if (showRomanDegrees) {
            let degreeText = noteDegreeRoman;
            if (isChecked && effectiveViewMode === 'comparison' && hasUserNote) {
              degreeText = isCorrect
                ? noteDegreeRoman
                : `${noteDegreeRoman} ➔ ${refNote.degreeRoman}`;
            }

            const degAnnot = new Annotation(degreeText);
            degAnnot.setVerticalJustification(Annotation.VerticalJustify.BOTTOM);
            degAnnot.setFont({ family: 'JetBrains Mono, monospace', size: 10, weight: 'bold' });
            staveNote.addModifier(degAnnot, 0);
          }

          // 2. Note Name in Russian solfeggio (До, Ре, Ми...) or comparison status
          if (showNoteNames) {
            let subText = noteNameLabel;
            if (isChecked && hasUserNote && !isCorrect && effectiveViewMode !== 'master') {
              subText = `ошиб. (эт: ${refNote.noteName})`;
            } else if (!hasUserNote && !isRestNote) {
              subText = `доля ${refNote.beats}д`;
            }

            const subAnnot = new Annotation(subText);
            subAnnot.setVerticalJustification(Annotation.VerticalJustify.BOTTOM);
            subAnnot.setFont({ family: 'system-ui, sans-serif', size: 8.5, weight: '600' });
            staveNote.addModifier(subAnnot, 0);
          }

          // 3. Active Slot Cursor Marker (Academic Pointer)
          if (isSlotSelected && !isChecked) {
            const cursorAnnot = new Annotation('▼');
            cursorAnnot.setVerticalJustification(Annotation.VerticalJustify.TOP);
            cursorAnnot.setFont({ family: 'system-ui, sans-serif', size: 12, weight: 'bold' });
            staveNote.addModifier(cursorAnnot, 0);
          }

          // -------------------------------------------------------------
          // STYLING & COLORATION: Academic Ink, Selection, Playing, Audit
          // -------------------------------------------------------------
          if (isCurrentPlaying) {
            // Actively sounding note in audio playback
            staveNote.setStyle({
              fillStyle: colors.activePlaying,
              strokeStyle: colors.activePlaying,
            });
          } else if (isSlotSelected && !isChecked) {
            // Selected slot being edited
            staveNote.setStyle({
              fillStyle: colors.selectedHalo,
              strokeStyle: colors.selectedHalo,
            });
          } else if (isChecked && hasUserNote) {
            // Evaluated answers
            if (isCorrect) {
              staveNote.setStyle({
                fillStyle: colors.correct,
                strokeStyle: colors.correct,
              });
            } else {
              staveNote.setStyle({
                fillStyle: colors.incorrect,
                strokeStyle: colors.incorrect,
              });
            }
          } else if (isRevealed || effectiveViewMode === 'master') {
            // Master reference score view
            staveNote.setStyle({
              fillStyle: colors.stemsAndNotes,
              strokeStyle: colors.stemsAndNotes,
            });
          } else if (hasUserNote) {
            // Student entered note (in progress)
            staveNote.setStyle({
              fillStyle: colors.stemsAndNotes,
              strokeStyle: colors.stemsAndNotes,
            });
          } else {
            // Empty rest or placeholder
            staveNote.setStyle({
              fillStyle: colors.rests,
              strokeStyle: colors.rests,
            });
          }

          measureStaveNotes.push(staveNote);
        });

        // Format voice and draw measure
        if (measureStaveNotes.length > 0) {
          try {
            const voice = new Voice({
              numBeats: numerator,
              beatValue: denominator,
            }).setMode(Voice.Mode.SOFT);

            voice.addTickables(measureStaveNotes);
            Accidental.applyAccidentals([voice], vexKey);

            new Formatter().formatToStave([voice], stave);
            voice.draw(context, stave);

            // Academic Beaming for eighth and sixteenth notes
            try {
              const beams = Beam.generateBeams(measureStaveNotes);
              beams.forEach((beam) => {
                beam.setStyle({ fillStyle: colors.beam, strokeStyle: colors.beam });
                beam.setContext(context).draw();
              });
            } catch {
              // Safe fallback if beam generation is not applicable
            }

            // Bind click & hover interactions to rendered SVG note elements
            measureRealizedNotes.forEach((rNote, nIdx) => {
              const sNote = measureStaveNotes[nIdx];
              const noteSvgId = sNote.getAttribute('id');
              if (noteSvgId) {
                const noteGroup = container.querySelector(`#${noteSvgId}`) as SVGGElement | null;
                if (noteGroup) {
                  noteGroup.style.cursor = 'pointer';
                  const uDeg = userDegrees[rNote.index];
                  const titleHint = uDeg
                    ? `Слот #${rNote.index + 1}: Ступень ${uDeg}. Клик для выбора и прослушивания.`
                    : `Слот #${rNote.index + 1} (Пусто): Клик для записи ступени.`;
                  noteGroup.setAttribute('title', titleHint);

                  noteGroup.onclick = (e) => {
                    e.stopPropagation();
                    onSelectSlot(rNote.index);
                    if (uDeg) {
                      const pMeta = getVexPitchAndMeta(keyTonic, keyScaleMode, uDeg, baseTonicMidi);
                      onPlayNote({
                        ...rNote,
                        midi: pMeta.midi,
                        degreeCode: uDeg,
                      });
                    } else {
                      onPlayNote(rNote);
                    }
                  };
                }
              }
            });
          } catch (vErr) {
            console.warn('VexFlow measure voice formatting warning:', vErr);
          }
        }

        currentX += staveWidth;
      });

      // Post-process SVG elements for crisp, authentic paper sheet aesthetics
      const svgEl = container.querySelector('svg');
      if (svgEl) {
        svgEl.style.width = '100%';
        svgEl.style.height = 'auto';
        svgEl.style.display = 'block';

        svgEl.querySelectorAll('path, rect, line').forEach((node) => {
          const el = node as SVGElement;
          const currentStroke = el.getAttribute('stroke');
          const currentFill = el.getAttribute('fill');

          if (currentStroke === '#64748b' || currentStroke === '#000000' || currentStroke === 'black') {
            el.setAttribute('stroke', colors.staveLines);
            el.setAttribute('stroke-width', '1.15');
          } else if (currentStroke === '#cbd5e1') {
            el.setAttribute('stroke', colors.ledgerLines);
            el.setAttribute('stroke-width', '1.35');
          }

          if (currentFill === '#000000' || currentFill === 'black') {
            el.setAttribute('fill', colors.stemsAndNotes);
          }
        });

        svgEl.querySelectorAll('text').forEach((textNode) => {
          const txt = textNode.textContent || '';
          if (txt.includes('ошиб.')) {
            textNode.setAttribute('fill', colors.incorrect);
            textNode.style.fontWeight = 'bold';
          } else if (txt.includes('▼')) {
            textNode.setAttribute('fill', colors.selectedHalo);
            textNode.style.fontWeight = 'bold';
          } else if (isChecked && textNode.getAttribute('fill') === colors.incorrect) {
            textNode.setAttribute('fill', colors.incorrect);
          } else {
            textNode.setAttribute('fill', colors.textPrimary);
          }
        });
      }
    });
  }, [
    systems,
    dictation,
    vexKey,
    numerator,
    denominator,
    timeSignature,
    userDegrees,
    selectedSlotIndex,
    activePlayingIndex,
    isChecked,
    isRevealed,
    effectiveViewMode,
    paperTheme,
    showRomanDegrees,
    showNoteNames,
    showRestsForEmpty,
    colors,
    baseTonicMidi,
    onSelectSlot,
    onPlayNote,
  ]);

  // Overall accuracy statistics
  const filledCount = userDegrees.filter((d) => d !== null).length;
  const correctCount = userDegrees.filter((d, i) => d === dictation.notes[i].degreeCode).length;
  const percentAccuracy = Math.round((correctCount / Math.max(1, dictation.notes.length)) * 100);

  return (
    <div
      className={`w-full rounded-2xl border transition-all duration-300 shadow-md select-none flex flex-col gap-3 p-3 sm:p-4 ${
        isParchment
          ? 'bg-[#faf7ee] border-[#dfd4c0] text-[#1c1917]'
          : 'bg-slate-950/95 border-slate-800 text-slate-100'
      }`}
    >
      {/* ============================================================ */}
      {/* 1. ACADEMIC SCORE HEADER BAR & ENGRAVING OPTIONS             */}
      {/* ============================================================ */}
      <div
        className={`w-full flex flex-wrap items-center justify-between gap-2.5 pb-2.5 border-b text-xs ${
          isParchment ? 'border-[#e4dac9]' : 'border-slate-800/80'
        }`}
      >
        {/* Left: Score Title, Key, Time Signature */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 font-bold">
            <Music className={`w-4 h-4 ${isParchment ? 'text-indigo-700' : 'text-indigo-400'}`} />
            <span className="font-serif tracking-wide text-sm">{dictation.title}</span>
          </div>

          <span
            className={`px-2 py-0.5 rounded-md font-mono text-[11px] font-bold border ${
              isParchment
                ? 'bg-amber-100/80 text-amber-900 border-amber-300/80'
                : 'bg-indigo-950/80 text-indigo-300 border-indigo-800/60'
            }`}
          >
            {dictation.keyNameRu} ({dictation.timeSignature})
          </span>

          <span
            className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${
              isParchment ? 'bg-stone-200/80 text-stone-700' : 'bg-slate-800 text-slate-300'
            }`}
          >
            {dictation.measuresCount} тактов / {dictation.notes.length} нот
          </span>
        </div>

        {/* Right: Engraving Controls & Theme Switcher */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          {/* View Mode Tabs (When Checked or Revealed) */}
          {(isChecked || isRevealed) && onToggleViewMode && (
            <div
              className={`flex items-center p-0.5 rounded-lg border text-[11px] font-semibold ${
                isParchment ? 'bg-[#ede5d4] border-[#dfd4c0]' : 'bg-slate-900 border-slate-800'
              }`}
            >
              <button
                onClick={() => onToggleViewMode('student')}
                className={`px-2 py-0.5 rounded-md transition cursor-pointer ${
                  effectiveViewMode === 'student'
                    ? isParchment
                      ? 'bg-indigo-700 text-white shadow-xs'
                      : 'bg-indigo-600 text-white shadow-xs'
                    : 'text-stone-600 hover:text-stone-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                Мой вариант
              </button>
              <button
                onClick={() => onToggleViewMode('master')}
                className={`px-2 py-0.5 rounded-md transition cursor-pointer ${
                  effectiveViewMode === 'master'
                    ? isParchment
                      ? 'bg-indigo-700 text-white shadow-xs'
                      : 'bg-indigo-600 text-white shadow-xs'
                    : 'text-stone-600 hover:text-stone-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                Эталон (Оригинал)
              </button>
              <button
                onClick={() => onToggleViewMode('comparison')}
                className={`px-2 py-0.5 rounded-md transition cursor-pointer ${
                  effectiveViewMode === 'comparison'
                    ? isParchment
                      ? 'bg-indigo-700 text-white shadow-xs'
                      : 'bg-indigo-600 text-white shadow-xs'
                    : 'text-stone-600 hover:text-stone-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                Сравнение
              </button>
            </div>
          )}

          {/* Toggle Roman Degree Numerals */}
          {onToggleRomanDegrees && (
            <button
              onClick={onToggleRomanDegrees}
              className={`px-2 py-1 rounded-lg border text-[10px] font-mono transition cursor-pointer ${
                showRomanDegrees
                  ? isParchment
                    ? 'bg-indigo-100 text-indigo-900 border-indigo-300 font-bold'
                    : 'bg-indigo-950 text-indigo-300 border-indigo-700 font-bold'
                  : isParchment
                  ? 'bg-stone-100 text-stone-500 border-stone-300'
                  : 'bg-slate-900 text-slate-500 border-slate-800'
              }`}
              title="Показывать римские цифры ступеней (I, II, III...) под нотами"
            >
              Ступени: {showRomanDegrees ? 'Вкл' : 'Выкл'}
            </button>
          )}

          {/* Toggle Solfeggio Note Names */}
          {onToggleNoteNames && (
            <button
              onClick={onToggleNoteNames}
              className={`px-2 py-1 rounded-lg border text-[10px] transition cursor-pointer ${
                showNoteNames
                  ? isParchment
                    ? 'bg-indigo-100 text-indigo-900 border-indigo-300 font-bold'
                    : 'bg-indigo-950 text-indigo-300 border-indigo-700 font-bold'
                  : isParchment
                  ? 'bg-stone-100 text-stone-500 border-stone-300'
                  : 'bg-slate-900 text-slate-500 border-slate-800'
              }`}
              title="Показывать слоговые названия нот (До, Ре, Ми...) под станом"
            >
              Ноты: {showNoteNames ? 'Вкл' : 'Выкл'}
            </button>
          )}

          {/* Paper Theme Toggle: Parchment vs Dark */}
          {onToggleTheme && (
            <button
              onClick={() => onToggleTheme(isParchment ? 'dark' : 'parchment')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition cursor-pointer ${
                isParchment
                  ? 'bg-[#ede5d4] hover:bg-[#e4dac9] text-stone-800 border-[#dfd4c0]'
                  : 'bg-slate-900 hover:bg-slate-800 text-slate-200 border-slate-800'
              }`}
              title="Переключить оформление: Академическая бумага / Тёмная студия"
            >
              <Palette className="w-3.5 h-3.5" />
              <span>{isParchment ? 'Бумага' : 'Тёмная'}</span>
            </button>
          )}
        </div>
      </div>

      {/* ============================================================ */}
      {/* 2. ENGRAVED MUSIC SCORE SYSTEMS (VEXFLOW STAVES)             */}
      {/* ============================================================ */}
      <div className="w-full flex flex-col gap-3">
        {systems.map((systemMeasures, systemIndex) => {
          const startMeasureNum = systemMeasures[0]?.measureNumber ?? 1;
          const endMeasureNum = systemMeasures[systemMeasures.length - 1]?.measureNumber ?? startMeasureNum;

          return (
            <div
              key={`system-line-${systemIndex}`}
              className={`w-full rounded-xl border p-2 sm:p-3 flex flex-col gap-1.5 transition-all ${
                isParchment
                  ? 'bg-[#fcfaf4] border-[#e6dcce] shadow-xs'
                  : 'bg-slate-950/70 border-slate-800/80 shadow-xs'
              }`}
            >
              {/* System Header: Measure Quick Play and Line Index */}
              <div
                className={`w-full flex items-center justify-between text-xs pb-1 border-b ${
                  isParchment ? 'border-[#ebe1d3]' : 'border-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`font-serif font-bold text-xs tracking-wide ${
                      isParchment ? 'text-stone-700' : 'text-slate-300'
                    }`}
                  >
                    Строка {systemIndex + 1}: Такты {startMeasureNum}–{endMeasureNum}
                  </span>
                  <span
                    className={`text-[10px] hidden sm:inline-block ${
                      isParchment ? 'text-stone-500' : 'text-slate-500'
                    }`}
                  >
                    (Клик по ноте — выбор и звучание)
                  </span>
                </div>

                {/* Measure Play Buttons for this line */}
                <div className="flex items-center gap-1">
                  {systemMeasures.map((meas) => (
                    <button
                      key={`meas-btn-${meas.measureNumber}`}
                      onClick={() => onPlayMeasure(meas.measureNumber)}
                      className={`flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-mono transition cursor-pointer active:scale-95 ${
                        isParchment
                          ? 'bg-[#f4efe4] hover:bg-amber-100 text-stone-800 border-[#dfd4c0] hover:border-amber-400'
                          : 'bg-slate-900 hover:bg-indigo-950 text-indigo-300 border-slate-800 hover:border-indigo-600/50'
                      }`}
                      title={`Слушать такт ${meas.measureNumber}`}
                    >
                      <Play className="w-2.5 h-2.5 fill-current" />
                      <span>Т.{meas.measureNumber}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* VexFlow Canvas Container */}
              <div className="w-full overflow-x-auto scrollbar-thin py-0.5 flex justify-center">
                <div
                  ref={(el) => {
                    containerRefs.current[systemIndex] = el;
                  }}
                  className="w-full min-w-[720px] max-w-[880px] flex justify-center"
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* ============================================================ */}
      {/* 3. FOOTER LEGEND & STATUS BAR                                */}
      {/* ============================================================ */}
      <div
        className={`w-full flex flex-wrap items-center justify-between gap-2 pt-2 border-t text-xs ${
          isParchment ? 'border-[#e4dac9] text-stone-600' : 'border-slate-800/80 text-slate-400'
        }`}
      >
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 inline-block" />
            <span>Активный слот: #{selectedSlotIndex + 1}</span>
          </span>

          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-400 inline-block" />
            <span>Звучание ноты</span>
          </span>

          {isChecked && (
            <>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                  Верно: {correctCount} из {dictation.notes.length} ({percentAccuracy}%)
                </span>
              </span>

              {correctCount < dictation.notes.length && (
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" />
                  <span className="font-semibold text-rose-600 dark:text-rose-400">
                    Ошибок: {dictation.notes.length - correctCount}
                  </span>
                </span>
              )}
            </>
          )}
        </div>

        <div className="text-[11px] font-mono">
          Заполнено: <strong className={isParchment ? 'text-indigo-900' : 'text-indigo-300'}>{filledCount}</strong> / {dictation.notes.length}
        </div>
      </div>
    </div>
  );
});
