import { CHROMATIC_NOTES_UP } from '../data/musicData';

export type DictationTopic =
  | 'diatonic'        // Диатоника и устойчивость
  | 'minor_modes'     // Гармонический и мелодический лад, гармонический мажор
  | 'folk_modes'      // Лады народной музыки (дорийский, фригийский, лидийский, миксолидийский)
  | 'chromatic'       // Хроматизм и альтерация (♯IV, ♭II, ♯II, ♭VI, ♯I)
  | 'deviation'       // Отклонения в тональности I степени (D, S, параллель)
  | 'modulation'      // Модуляции I степени родства (в D, vi, III)
  | 'sequences'       // Мелодические секвенции (диатонические и хроматические)
  | 'complex_rhythm'; // Сложные ритмические фигуры (пунктир, синкопы, триоли, шестнадцатые)

export type TimeSignature = '2/4' | '3/4' | '4/4' | '3/8' | '6/8';

export interface DictationTopicInfo {
  id: DictationTopic;
  nameRu: string;
  badgeRu: string;
  description: string;
}

export const DICTATION_TOPICS: DictationTopicInfo[] = [
  {
    id: 'diatonic',
    nameRu: 'Диатоника и устойчивость',
    badgeRu: 'Диатоника',
    description: 'Опевания тоники и медианты, движение по аккордовым звукам, скачки на устойчивые ступени с заполнением.',
  },
  {
    id: 'minor_modes',
    nameRu: 'Гармонический и мелодический лад',
    badgeRu: 'Ладовые обороты',
    description: 'Гармонический минор с VII♯, мелодический с VI♯ и VII♯, гармонический мажор с пониженной VI♭ ступенью.',
  },
  {
    id: 'folk_modes',
    nameRu: 'Лады народной музыки',
    badgeRu: 'Модальность',
    description: 'Старинные церковные и фольклорные лады: дорийский (VI♯), фригийский (II♭), лидийский (IV♯), миксолидийский (VII♭).',
  },
  {
    id: 'chromatic',
    nameRu: 'Хроматизм и альтерация',
    badgeRu: 'Альтерация',
    description: 'Хроматические вспомогательные и проходящие звуки: ♯IV к доминанте, неаполитанская ♭II, ♯II, ♭VI, ♯I.',
  },
  {
    id: 'deviation',
    nameRu: 'Отклонения в тональности I степени',
    badgeRu: 'Отклонения',
    description: 'Кратковременный переход в сферу Доминанты (через ♯IV), Субдоминанты (через ♭VII) или параллели с возвращением.',
  },
  {
    id: 'modulation',
    nameRu: 'Модуляции I степени родства',
    badgeRu: 'Модуляция',
    description: 'Полноценная модуляция в тональность Доминанты, параллельный мажор/минор с закреплением новой тоники и кадансом.',
  },
  {
    id: 'sequences',
    nameRu: 'Мелодические секвенции',
    badgeRu: 'Секвенции',
    description: 'Восходящие и нисходящие звенья диатонических и хроматических секвенций с шагом на секунду или терцию.',
  },
  {
    id: 'complex_rhythm',
    nameRu: 'Сложный ритм и синкопация',
    badgeRu: 'Сложный ритм',
    description: 'Пунктирный ритм (♩. ♪, ♪. 𝅘𝅥𝅯), внутритактовые и межтактовые синкопы, триоли восьмыми, группы шестнадцатых в 2/4, 3/4, 6/8.',
  },
];

export interface DictationTemplateNote {
  degree: string;       // '1', '2', '3', '4', '5', '6', '7', '8', '7.1', '6.1', '5.1', '2.2', '3.2', '#4', 'b2', '#2', 'b6', '#6', 'b7', '#1', '#5'
  beats: number;        // In quarter-note beat units (1.0 = ♩, 0.5 = ♪, 0.25 = 𝅘𝅥𝅯, 1.5 = ♩., 0.75 = ♪., 2.0 = 𝅗𝅥, 3.0 = 𝅗𝅥., 4.0 = 𝅝, 0.333 = 1/3)
  measure: number;      // 1-based measure index (1 to 16)
  rhythmSymbol?: string;// '♩', '♪', '𝅗𝅥', '𝅘𝅥𝅯', '♩.', '♪.', '𝅗𝅥.', '𝅝', '3'
  harmonicHint?: string;// 'T', 'D7', '♯IV к V', 'S', 'bII неаполитанская'
}

export interface DictationTemplate {
  id: string;
  name: string;
  topic: DictationTopic;
  level: 1 | 2 | 3 | 4; // 1: 4 такта, 2: 8 тактов, 3: 12 тактов, 4: 16 тактов
  measuresCount: 4 | 8 | 12 | 16;
  timeSignature: TimeSignature;
  mode: 'major' | 'minor' | 'both';
  bpm: number;
  description: string;
  pedagogicalNotes: string;
  notes: DictationTemplateNote[];
}

export interface RealizedDictationNote {
  index: number;
  measure: number;
  degreeCode: string;
  degreeRoman: string;
  degreeLabelRu: string;
  midi: number;
  noteName: string;
  octave: number;
  beats: number;
  rhythmSymbol: string;
  harmonicHint?: string;
  isStable: boolean;
}

export interface RealizedMelodicDictation {
  id: string;
  templateId: string;
  title: string;
  topic: DictationTopic;
  topicNameRu: string;
  level: 1 | 2 | 3 | 4;
  measuresCount: 4 | 8 | 12 | 16;
  timeSignature: TimeSignature;
  bpm: number;
  description: string;
  pedagogicalNotes: string;
  keyTonic: string;
  keyScaleMode: 'major' | 'minor';
  keyNameRu: string;
  notes: RealizedDictationNote[];
  measures: {
    measureNumber: number;
    notes: RealizedDictationNote[];
  }[];
  phraseSplitIndex: number;
}

// -------------------------------------------------------------
// ROMAN & SOLFEGE STEP NAMES
// -------------------------------------------------------------
export const DEGREE_META: Record<string, { roman: string; ru: string; isChromatic?: boolean }> = {
  '1': { roman: 'I', ru: 'Тоника' },
  '2': { roman: 'II', ru: 'Вводная вниз' },
  'b2': { roman: '♭II', ru: 'Неаполитанская / фриг.', isChromatic: true },
  '#1': { roman: '♯I', ru: 'Хром. I♯', isChromatic: true },
  '#2': { roman: '♯II', ru: 'Хром. II♯', isChromatic: true },
  '3': { roman: 'III', ru: 'Медианта' },
  '4': { roman: 'IV', ru: 'Субдоминанта' },
  '#4': { roman: '♯IV', ru: 'Вводная к V', isChromatic: true },
  '5': { roman: 'V', ru: 'Доминанта' },
  'b6': { roman: '♭VI', ru: 'Гарм. мажор / VI♭', isChromatic: true },
  '6': { roman: 'VI', ru: 'Субмедианта' },
  '#6': { roman: '♯VI', ru: 'Мелодическая / дорийская', isChromatic: true },
  'b7': { roman: '♭VII', ru: 'Натур. минор / миксол.', isChromatic: true },
  '#5': { roman: '♯V', ru: 'Хром. V♯', isChromatic: true },
  '7': { roman: 'VII', ru: 'Вводная вверх' },
  '8': { roman: 'I⁸', ru: 'Верхняя тоника' },
  '2.2': { roman: 'II⁸', ru: 'Вторая ступень (вв)' },
  '3.2': { roman: 'III⁸', ru: 'Третья ступень (вв)' },
  '7.1': { roman: 'VII₁', ru: 'Вводная (нз)' },
  '6.1': { roman: 'VI₁', ru: 'Субмедианта (нз)' },
  '5.1': { roman: 'V₁', ru: 'Доминанта (нз)' },
};

// Standard diatonic buttons
export const DIATONIC_DEGREES = ['5.1', '6.1', '7.1', '1', '2', '3', '4', '5', '6', '7', '8', '2.2'];

// Altered and chromatic buttons
export const CHROMATIC_DEGREES = ['b2', '#1', '#2', '#4', 'b6', '#6', 'b7', '#5'];

const KEY_SEMITONE_OFFSETS: Record<string, number> = {
  C: 0,
  G: 7,
  D: 2,
  A: 9,
  E: 4,
  B: 11,
  F: 5,
  Bb: 10,
  Eb: 3,
};

// -------------------------------------------------------------
// MUSIC COLLEGE DICTATION LIBRARY (УЧИЛИЩНЫЙ КУРС СОЛЬФЕДЖИО)
// -------------------------------------------------------------
export const DICTATION_TEMPLATES: DictationTemplate[] = [
  // ============================================================
  // РАЗМЕР: 4 ТАКТА (Малый период / Вводный уровень училища)
  // ============================================================
  {
    id: 'd4_waltz_diatonic',
    name: 'Диатонический вальс в 3/4',
    topic: 'diatonic',
    level: 1,
    measuresCount: 4,
    timeSignature: '3/4',
    mode: 'major',
    bpm: 96,
    description: 'Певучая фраза в трехдольном размере с мягким спуском к тонике.',
    pedagogicalNotes: '4 такта. Размер 3/4. Мягкое опевание медианты III и плавный кадансовый спуск V-IV-III-II-I.',
    notes: [
      { degree: '1', beats: 1.0, measure: 1, rhythmSymbol: '♩' },
      { degree: '3', beats: 1.0, measure: 1, rhythmSymbol: '♩' },
      { degree: '5', beats: 1.0, measure: 1, rhythmSymbol: '♩' },
      { degree: '6', beats: 2.0, measure: 2, rhythmSymbol: '𝅗𝅥' },
      { degree: '5', beats: 1.0, measure: 2, rhythmSymbol: '♩' },
      { degree: '4', beats: 1.0, measure: 3, rhythmSymbol: '♩' },
      { degree: '3', beats: 1.0, measure: 3, rhythmSymbol: '♩' },
      { degree: '2', beats: 1.0, measure: 3, rhythmSymbol: '♩' },
      { degree: '1', beats: 3.0, measure: 4, rhythmSymbol: '𝅗𝅥.' },
    ],
  },
  {
    id: 'd4_dotted_rhythm_march',
    name: 'Пунктирный запев в 2/4',
    topic: 'complex_rhythm',
    level: 1,
    measuresCount: 4,
    timeSignature: '2/4',
    mode: 'major',
    bpm: 80,
    description: 'Четкий маршеобразный пунктирный ритм ♩. ♪ и опевание доминанты.',
    pedagogicalNotes: '4 такта. Размер 2/4. Пунктирная фигура ♩. ♪ требует точной слуховой фиксации удлиненной доли.',
    notes: [
      { degree: '1', beats: 1.5, measure: 1, rhythmSymbol: '♩.' },
      { degree: '3', beats: 0.5, measure: 1, rhythmSymbol: '♪' },
      { degree: '5', beats: 1.5, measure: 2, rhythmSymbol: '♩.' },
      { degree: '6', beats: 0.5, measure: 2, rhythmSymbol: '♪' },
      { degree: '5', beats: 1.0, measure: 3, rhythmSymbol: '♩' },
      { degree: '2', beats: 1.0, measure: 3, rhythmSymbol: '♩' },
      { degree: '1', beats: 2.0, measure: 4, rhythmSymbol: '𝅗𝅥' },
    ],
  },
  {
    id: 'd4_harmonic_minor_turn',
    name: 'Оборот в гармоническом миноре',
    topic: 'minor_modes',
    level: 1,
    measuresCount: 4,
    timeSignature: '2/4',
    mode: 'minor',
    bpm: 76,
    description: 'Ход через характерный увеличенный интервал (ув.2) и VII♯ ступень.',
    pedagogicalNotes: '4 такта. Гармонический минор. Интонация ув.2 между VI и VII♯ ступенями, вводный тон VII₁ в нижнем регистре.',
    notes: [
      { degree: '1', beats: 1.0, measure: 1, rhythmSymbol: '♩' },
      { degree: '3', beats: 1.0, measure: 1, rhythmSymbol: '♩' },
      { degree: '6', beats: 0.5, measure: 2, rhythmSymbol: '♪' },
      { degree: '7', beats: 0.5, measure: 2, rhythmSymbol: '♪', harmonicHint: 'VII♯' },
      { degree: '8', beats: 1.0, measure: 2, rhythmSymbol: '♩' },
      { degree: '5', beats: 1.0, measure: 3, rhythmSymbol: '♩' },
      { degree: '7.1', beats: 1.0, measure: 3, rhythmSymbol: '♩', harmonicHint: 'VII₁' },
      { degree: '1', beats: 2.0, measure: 4, rhythmSymbol: '𝅗𝅥' },
    ],
  },
  {
    id: 'd4_chromatic_passing_lead',
    name: 'Хроматический вводный тон ♯IV',
    topic: 'chromatic',
    level: 1,
    measuresCount: 4,
    timeSignature: '2/4',
    mode: 'major',
    bpm: 80,
    description: 'Повышенная ♯IV ступень как хроматический вводный звук к доминанте.',
    pedagogicalNotes: '4 такта. ♯IV ступень обостряет тяготение к доминанте V, классический оборот русской и венской школы.',
    notes: [
      { degree: '1', beats: 1.0, measure: 1, rhythmSymbol: '♩' },
      { degree: '3', beats: 1.0, measure: 1, rhythmSymbol: '♩' },
      { degree: '4', beats: 0.5, measure: 2, rhythmSymbol: '♪' },
      { degree: '#4', beats: 0.5, measure: 2, rhythmSymbol: '♪', harmonicHint: '♯IV' },
      { degree: '5', beats: 1.0, measure: 2, rhythmSymbol: '♩' },
      { degree: '4', beats: 0.5, measure: 3, rhythmSymbol: '♪' },
      { degree: '2', beats: 0.5, measure: 3, rhythmSymbol: '♪' },
      { degree: '7.1', beats: 1.0, measure: 3, rhythmSymbol: '♩' },
      { degree: '1', beats: 2.0, measure: 4, rhythmSymbol: '𝅗𝅥' },
    ],
  },
  {
    id: 'd4_syncopated_etude',
    name: 'Внутритактовая синкопа в 2/4',
    topic: 'complex_rhythm',
    level: 1,
    measuresCount: 4,
    timeSignature: '2/4',
    mode: 'major',
    bpm: 84,
    description: 'Ритмическая синкопа ♪ ♩ ♪ с акцентом на слабой доле.',
    pedagogicalNotes: '4 такта. В тактах 1 и 2 синкопа восьмая-четверть-восьмая. Развивает ощущение внутренней метрономической сетки.',
    notes: [
      { degree: '1', beats: 0.5, measure: 1, rhythmSymbol: '♪' },
      { degree: '3', beats: 1.0, measure: 1, rhythmSymbol: '♩', harmonicHint: 'Синкопа' },
      { degree: '5', beats: 0.5, measure: 1, rhythmSymbol: '♪' },
      { degree: '6', beats: 0.5, measure: 2, rhythmSymbol: '♪' },
      { degree: '5', beats: 1.0, measure: 2, rhythmSymbol: '♩', harmonicHint: 'Синкопа' },
      { degree: '3', beats: 0.5, measure: 2, rhythmSymbol: '♪' },
      { degree: '4', beats: 0.5, measure: 3, rhythmSymbol: '♪' },
      { degree: '3', beats: 0.5, measure: 3, rhythmSymbol: '♪' },
      { degree: '2', beats: 1.0, measure: 3, rhythmSymbol: '♩' },
      { degree: '1', beats: 2.0, measure: 4, rhythmSymbol: '𝅗𝅥' },
    ],
  },
  {
    id: 'd4_neapolitan_phrygian',
    name: 'Неаполитанская секунда ♭II',
    topic: 'chromatic',
    level: 1,
    measuresCount: 4,
    timeSignature: '3/4',
    mode: 'minor',
    bpm: 72,
    description: 'Пониженная ♭II ступень как выразительная плачевная гармоническая краска.',
    pedagogicalNotes: '4 такта. ♭II ступень разрешается в вводный тон VII₁ или прямо в тонику. Образец романтической гармонии.',
    notes: [
      { degree: '1', beats: 1.0, measure: 1, rhythmSymbol: '♩' },
      { degree: '3', beats: 1.0, measure: 1, rhythmSymbol: '♩' },
      { degree: '4', beats: 1.0, measure: 1, rhythmSymbol: '♩' },
      { degree: 'b2', beats: 2.0, measure: 2, rhythmSymbol: '𝅗𝅥', harmonicHint: '♭II неапол.' },
      { degree: '1', beats: 1.0, measure: 2, rhythmSymbol: '♩' },
      { degree: '7.1', beats: 2.0, measure: 3, rhythmSymbol: '𝅗𝅥', harmonicHint: 'VII₁' },
      { degree: '2', beats: 1.0, measure: 3, rhythmSymbol: '♩' },
      { degree: '1', beats: 3.0, measure: 4, rhythmSymbol: '𝅗𝅥.' },
    ],
  },

  // ============================================================
  // РАЗМЕР: 8 ТАКТОВ (Классический академический период училища)
  // ============================================================
  {
    id: 'd8_classical_double_phrase',
    name: 'Классический период (Способин / Фридкин)',
    topic: 'diatonic',
    level: 2,
    measuresCount: 8,
    timeSignature: '4/4',
    mode: 'major',
    bpm: 84,
    description: 'Период повторного строения: 1-е предложение с полукадансом на V, 2-е с полным совершенным кадансом.',
    pedagogicalNotes: '8 тактов. 4+4 такта. Т. 4: остановка на доминанте (половинный каданс). Т. 8: полный каданс на тонике.',
    notes: [
      // Предложение 1 (такты 1-4)
      { degree: '1', beats: 1.0, measure: 1, rhythmSymbol: '♩' },
      { degree: '2', beats: 1.0, measure: 1, rhythmSymbol: '♩' },
      { degree: '3', beats: 1.0, measure: 1, rhythmSymbol: '♩' },
      { degree: '4', beats: 1.0, measure: 1, rhythmSymbol: '♩' },
      { degree: '5', beats: 2.0, measure: 2, rhythmSymbol: '𝅗𝅥' },
      { degree: '3', beats: 2.0, measure: 2, rhythmSymbol: '𝅗𝅥' },
      { degree: '4', beats: 1.0, measure: 3, rhythmSymbol: '♩' },
      { degree: '3', beats: 1.0, measure: 3, rhythmSymbol: '♩' },
      { degree: '2', beats: 1.0, measure: 3, rhythmSymbol: '♩' },
      { degree: '1', beats: 1.0, measure: 3, rhythmSymbol: '♩' },
      { degree: '5.1', beats: 2.0, measure: 4, rhythmSymbol: '𝅗𝅥' },
      { degree: '5', beats: 2.0, measure: 4, rhythmSymbol: '𝅗𝅥', harmonicHint: 'Полукаданс на V' },

      // Предложение 2 (такты 5-8)
      { degree: '1', beats: 1.0, measure: 5, rhythmSymbol: '♩' },
      { degree: '2', beats: 1.0, measure: 5, rhythmSymbol: '♩' },
      { degree: '3', beats: 1.0, measure: 5, rhythmSymbol: '♩' },
      { degree: '5', beats: 1.0, measure: 5, rhythmSymbol: '♩' },
      { degree: '6', beats: 1.5, measure: 6, rhythmSymbol: '♩.' },
      { degree: '5', beats: 0.5, measure: 6, rhythmSymbol: '♪' },
      { degree: '4', beats: 2.0, measure: 6, rhythmSymbol: '𝅗𝅥' },
      { degree: '3', beats: 1.0, measure: 7, rhythmSymbol: '♩' },
      { degree: '2', beats: 1.0, measure: 7, rhythmSymbol: '♩' },
      { degree: '7.1', beats: 2.0, measure: 7, rhythmSymbol: '𝅗𝅥' },
      { degree: '1', beats: 4.0, measure: 8, rhythmSymbol: '𝅝', harmonicHint: 'Полный каданс' },
    ],
  },
  {
    id: 'd8_deviation_to_dominant',
    name: 'Период с отклонением в тональность Доминанты',
    topic: 'deviation',
    level: 2,
    measuresCount: 8,
    timeSignature: '2/4',
    mode: 'major',
    bpm: 80,
    description: 'В 1-м предложении возникает ♯IV ступень (вводный тон к тональности Доминанты), каданс на V.',
    pedagogicalNotes: '8 тактов. Размер 2/4. Т. 3-4: отклонение в доминанту через ♯IV. Т. 5-8: возвращение в основную тональность.',
    notes: [
      { degree: '1', beats: 1.0, measure: 1, rhythmSymbol: '♩' },
      { degree: '3', beats: 0.5, measure: 1, rhythmSymbol: '♪' },
      { degree: '5', beats: 0.5, measure: 1, rhythmSymbol: '♪' },
      { degree: '6', beats: 1.0, measure: 2, rhythmSymbol: '♩' },
      { degree: '5', beats: 1.0, measure: 2, rhythmSymbol: '♩' },
      { degree: '#4', beats: 1.0, measure: 3, rhythmSymbol: '♩', harmonicHint: '♯IV (откл. в D)' },
      { degree: '2', beats: 0.5, measure: 3, rhythmSymbol: '♪' },
      { degree: '7.1', beats: 0.5, measure: 3, rhythmSymbol: '♪' },
      { degree: '5', beats: 2.0, measure: 4, rhythmSymbol: '𝅗𝅥', harmonicHint: 'Каданс на V' },

      { degree: '5', beats: 0.5, measure: 5, rhythmSymbol: '♪' },
      { degree: '4', beats: 0.5, measure: 5, rhythmSymbol: '♪' },
      { degree: '3', beats: 0.5, measure: 5, rhythmSymbol: '♪' },
      { degree: '2', beats: 0.5, measure: 5, rhythmSymbol: '♪' },
      { degree: '3', beats: 1.0, measure: 6, rhythmSymbol: '♩' },
      { degree: '1', beats: 1.0, measure: 6, rhythmSymbol: '♩' },
      { degree: '4', beats: 0.5, measure: 7, rhythmSymbol: '♪' },
      { degree: '3', beats: 0.5, measure: 7, rhythmSymbol: '♪' },
      { degree: '2', beats: 1.0, measure: 7, rhythmSymbol: '♩' },
      { degree: '1', beats: 2.0, measure: 8, rhythmSymbol: '𝅗𝅥', harmonicHint: 'Тоника I' },
    ],
  },
  {
    id: 'd8_melodic_minor_sixteenths',
    name: 'Мелодический минор с шестнадцатыми',
    topic: 'minor_modes',
    level: 2,
    measuresCount: 8,
    timeSignature: '3/4',
    mode: 'minor',
    bpm: 76,
    description: 'Восходящее движение по мелодическому минору (VI♯ и VII♯) и спуск с шестнадцатыми нотами.',
    pedagogicalNotes: '8 тактов. Вверх звучат ♯VI и ♯VII, вниз — натуральные VII♭ и VI. В тактах 3 и 6 группы по 4 шестнадцатых.',
    notes: [
      { degree: '1', beats: 1.0, measure: 1, rhythmSymbol: '♩' },
      { degree: '2', beats: 1.0, measure: 1, rhythmSymbol: '♩' },
      { degree: '3', beats: 1.0, measure: 1, rhythmSymbol: '♩' },
      { degree: '4', beats: 1.0, measure: 2, rhythmSymbol: '♩' },
      { degree: '5', beats: 1.0, measure: 2, rhythmSymbol: '♩' },
      { degree: '#6', beats: 1.0, measure: 2, rhythmSymbol: '♩', harmonicHint: '♯VI мел.' },
      { degree: '7', beats: 1.0, measure: 3, rhythmSymbol: '♩', harmonicHint: 'VII♯' },
      { degree: '8', beats: 1.0, measure: 3, rhythmSymbol: '♩' },
      { degree: 'b7', beats: 0.25, measure: 3, rhythmSymbol: '𝅘𝅥𝅯', harmonicHint: 'Натур. спуск' },
      { degree: '6', beats: 0.25, measure: 3, rhythmSymbol: '𝅘𝅥𝅯' },
      { degree: '5', beats: 0.25, measure: 3, rhythmSymbol: '𝅘𝅥𝅯' },
      { degree: '4', beats: 0.25, measure: 3, rhythmSymbol: '𝅘𝅥𝅯' },
      { degree: '5', beats: 3.0, measure: 4, rhythmSymbol: '𝅗𝅥.', harmonicHint: 'Остановка на V' },

      { degree: '3', beats: 1.0, measure: 5, rhythmSymbol: '♩' },
      { degree: '4', beats: 1.0, measure: 5, rhythmSymbol: '♩' },
      { degree: '5', beats: 1.0, measure: 5, rhythmSymbol: '♩' },
      { degree: '6', beats: 0.25, measure: 6, rhythmSymbol: '𝅘𝅥𝅯' },
      { degree: '5', beats: 0.25, measure: 6, rhythmSymbol: '𝅘𝅥𝅯' },
      { degree: '4', beats: 0.25, measure: 6, rhythmSymbol: '𝅘𝅥𝅯' },
      { degree: '3', beats: 0.25, measure: 6, rhythmSymbol: '𝅘𝅥𝅯' },
      { degree: '2', beats: 2.0, measure: 6, rhythmSymbol: '𝅗𝅥' },
      { degree: '7.1', beats: 2.0, measure: 7, rhythmSymbol: '𝅗𝅥', harmonicHint: 'VII₁' },
      { degree: '2', beats: 1.0, measure: 7, rhythmSymbol: '♩' },
      { degree: '1', beats: 3.0, measure: 8, rhythmSymbol: '𝅗𝅥.' },
    ],
  },
  {
    id: 'd8_compound_meter_barcarolle',
    name: 'Баркарола в размере 6/8',
    topic: 'complex_rhythm',
    level: 2,
    measuresCount: 8,
    timeSignature: '6/8',
    mode: 'minor',
    bpm: 88,
    description: 'Сложный двухдольный размер 6/8 с триольной пульсацией и пунктиром ♪. 𝅘𝅥𝅯 ♪.',
    pedagogicalNotes: '8 тактов. Размер 6/8. В такте 2 пунктир восьмая с точкой и шестнадцатая. Характер романса.',
    notes: [
      { degree: '1', beats: 0.5, measure: 1, rhythmSymbol: '♪' },
      { degree: '3', beats: 0.5, measure: 1, rhythmSymbol: '♪' },
      { degree: '5', beats: 0.5, measure: 1, rhythmSymbol: '♪' },
      { degree: '8', beats: 1.0, measure: 1, rhythmSymbol: '♩' },
      { degree: '7', beats: 0.5, measure: 1, rhythmSymbol: '♪' },
      { degree: '6', beats: 0.75, measure: 2, rhythmSymbol: '♪.' },
      { degree: '5', beats: 0.25, measure: 2, rhythmSymbol: '𝅘𝅥𝅯' },
      { degree: '4', beats: 0.5, measure: 2, rhythmSymbol: '♪' },
      { degree: '5', beats: 1.5, measure: 2, rhythmSymbol: '♩.' },

      { degree: '4', beats: 0.5, measure: 3, rhythmSymbol: '♪' },
      { degree: '3', beats: 0.5, measure: 3, rhythmSymbol: '♪' },
      { degree: '2', beats: 0.5, measure: 3, rhythmSymbol: '♪' },
      { degree: '3', beats: 1.0, measure: 3, rhythmSymbol: '♩' },
      { degree: '1', beats: 0.5, measure: 3, rhythmSymbol: '♪' },
      { degree: '2', beats: 1.5, measure: 4, rhythmSymbol: '♩.' },
      { degree: '5.1', beats: 1.5, measure: 4, rhythmSymbol: '♩.' },

      { degree: '1', beats: 0.5, measure: 5, rhythmSymbol: '♪' },
      { degree: '3', beats: 0.5, measure: 5, rhythmSymbol: '♪' },
      { degree: '5', beats: 0.5, measure: 5, rhythmSymbol: '♪' },
      { degree: '6', beats: 1.0, measure: 5, rhythmSymbol: '♩' },
      { degree: '5', beats: 0.5, measure: 5, rhythmSymbol: '♪' },
      { degree: '#4', beats: 1.0, measure: 6, rhythmSymbol: '♩', harmonicHint: '♯IV' },
      { degree: '5', beats: 0.5, measure: 6, rhythmSymbol: '♪' },
      { degree: '2', beats: 1.5, measure: 6, rhythmSymbol: '♩.' },

      { degree: '3', beats: 0.5, measure: 7, rhythmSymbol: '♪' },
      { degree: '2', beats: 0.5, measure: 7, rhythmSymbol: '♪' },
      { degree: '1', beats: 0.5, measure: 7, rhythmSymbol: '♪' },
      { degree: '7.1', beats: 1.0, measure: 7, rhythmSymbol: '♩' },
      { degree: '2', beats: 0.5, measure: 7, rhythmSymbol: '♪' },
      { degree: '1', beats: 3.0, measure: 8, rhythmSymbol: '𝅗𝅥.' },
    ],
  },
  {
    id: 'd8_harmonic_major_syncopation',
    name: 'Гармонический мажор с синкопами (VI♭)',
    topic: 'minor_modes',
    level: 2,
    measuresCount: 8,
    timeSignature: '2/4',
    mode: 'major',
    bpm: 82,
    description: 'Пониженная VI♭ ступень в мажоре создает мягкий ностальгический колорит.',
    pedagogicalNotes: '8 тактов. VI♭ ступень в т. 3 и 6 разрешается в V. Синкопированные акценты подчеркивают гармонию.',
    notes: [
      { degree: '1', beats: 1.0, measure: 1, rhythmSymbol: '♩' },
      { degree: '3', beats: 0.5, measure: 1, rhythmSymbol: '♪' },
      { degree: '5', beats: 0.5, measure: 1, rhythmSymbol: '♪' },
      { degree: '8', beats: 1.0, measure: 2, rhythmSymbol: '♩' },
      { degree: '7', beats: 1.0, measure: 2, rhythmSymbol: '♩' },
      { degree: 'b6', beats: 1.5, measure: 3, rhythmSymbol: '♩.', harmonicHint: 'VI♭ гарм. мажор' },
      { degree: '5', beats: 0.5, measure: 3, rhythmSymbol: '♪' },
      { degree: '5', beats: 2.0, measure: 4, rhythmSymbol: '𝅗𝅥' },

      { degree: '5', beats: 0.5, measure: 5, rhythmSymbol: '♪' },
      { degree: '6', beats: 0.5, measure: 5, rhythmSymbol: '♪' },
      { degree: '5', beats: 0.5, measure: 5, rhythmSymbol: '♪' },
      { degree: '4', beats: 0.5, measure: 5, rhythmSymbol: '♪' },
      { degree: '3', beats: 0.5, measure: 6, rhythmSymbol: '♪' },
      { degree: 'b6', beats: 1.0, measure: 6, rhythmSymbol: '♩', harmonicHint: 'VI♭' },
      { degree: '5', beats: 0.5, measure: 6, rhythmSymbol: '♪' },
      { degree: '4', beats: 0.5, measure: 7, rhythmSymbol: '♪' },
      { degree: '3', beats: 0.5, measure: 7, rhythmSymbol: '♪' },
      { degree: '2', beats: 1.0, measure: 7, rhythmSymbol: '♩' },
      { degree: '1', beats: 2.0, measure: 8, rhythmSymbol: '𝅗𝅥' },
    ],
  },
  {
    id: 'd8_dorian_folk_ballad',
    name: 'Дорийская баллада с высокой VI♯',
    topic: 'folk_modes',
    level: 2,
    measuresCount: 8,
    timeSignature: '3/4',
    mode: 'minor',
    bpm: 80,
    description: 'Народный дорийский лад с характерной светлой высокой секстой (VI♯).',
    pedagogicalNotes: '8 тактов. Высокая дорийская VI♯ звучит в тактах 2 и 6 без перехода в вводный тон, создавая модальный колорит.',
    notes: [
      { degree: '1', beats: 1.0, measure: 1, rhythmSymbol: '♩' },
      { degree: '2', beats: 1.0, measure: 1, rhythmSymbol: '♩' },
      { degree: '3', beats: 1.0, measure: 1, rhythmSymbol: '♩' },
      { degree: '#6', beats: 2.0, measure: 2, rhythmSymbol: '𝅗𝅥', harmonicHint: 'Дорийская VI♯' },
      { degree: '5', beats: 1.0, measure: 2, rhythmSymbol: '♩' },
      { degree: '4', beats: 1.0, measure: 3, rhythmSymbol: '♩' },
      { degree: '3', beats: 1.0, measure: 3, rhythmSymbol: '♩' },
      { degree: '2', beats: 1.0, measure: 3, rhythmSymbol: '♩' },
      { degree: '1', beats: 3.0, measure: 4, rhythmSymbol: '𝅗𝅥.' },

      { degree: '5', beats: 1.0, measure: 5, rhythmSymbol: '♩' },
      { degree: '#6', beats: 1.0, measure: 5, rhythmSymbol: '♩', harmonicHint: 'VI♯' },
      { degree: '5', beats: 1.0, measure: 5, rhythmSymbol: '♩' },
      { degree: '4', beats: 1.5, measure: 6, rhythmSymbol: '♩.' },
      { degree: '3', beats: 0.5, measure: 6, rhythmSymbol: '♪' },
      { degree: '2', beats: 1.0, measure: 6, rhythmSymbol: '♩' },
      { degree: '1', beats: 1.0, measure: 7, rhythmSymbol: '♩' },
      { degree: '7.1', beats: 1.0, measure: 7, rhythmSymbol: '♩' },
      { degree: '2', beats: 1.0, measure: 7, rhythmSymbol: '♩' },
      { degree: '1', beats: 3.0, measure: 8, rhythmSymbol: '𝅗𝅥.' },
    ],
  },

  // ============================================================
  // РАЗМЕР: 12 ТАКТОВ (Трехчастный или расширенный период)
  // ============================================================
  {
    id: 'd12_three_phrase_sequence',
    name: 'Трехчастный период с восходящей секвенцией',
    topic: 'sequences',
    level: 3,
    measuresCount: 12,
    timeSignature: '2/4',
    mode: 'major',
    bpm: 84,
    description: '12-тактовый период: экспозиция (т. 1-4), двухзвенная секвенция (т. 5-8), кадансовое заключение (т. 9-12).',
    pedagogicalNotes: '12 тактов. Секвенция: 1-е звено в C-dur (I-III-II-IV), 2-е звено шагом выше (II-IV-III-V).',
    notes: [
      // Часть 1 (т. 1-4)
      { degree: '1', beats: 1.0, measure: 1, rhythmSymbol: '♩' },
      { degree: '3', beats: 0.5, measure: 1, rhythmSymbol: '♪' },
      { degree: '2', beats: 0.5, measure: 1, rhythmSymbol: '♪' },
      { degree: '1', beats: 1.0, measure: 2, rhythmSymbol: '♩' },
      { degree: '5', beats: 1.0, measure: 2, rhythmSymbol: '♩' },
      { degree: '6', beats: 0.5, measure: 3, rhythmSymbol: '♪' },
      { degree: '5', beats: 0.5, measure: 3, rhythmSymbol: '♪' },
      { degree: '4', beats: 0.5, measure: 3, rhythmSymbol: '♪' },
      { degree: '3', beats: 0.5, measure: 3, rhythmSymbol: '♪' },
      { degree: '2', beats: 2.0, measure: 4, rhythmSymbol: '𝅗𝅥' },

      // Часть 2: Секвенция (т. 5-8)
      { degree: '1', beats: 0.5, measure: 5, rhythmSymbol: '♪', harmonicHint: 'Звено 1' },
      { degree: '3', beats: 0.5, measure: 5, rhythmSymbol: '♪' },
      { degree: '2', beats: 0.5, measure: 5, rhythmSymbol: '♪' },
      { degree: '4', beats: 0.5, measure: 5, rhythmSymbol: '♪' },
      { degree: '3', beats: 2.0, measure: 6, rhythmSymbol: '𝅗𝅥' },
      { degree: '2', beats: 0.5, measure: 7, rhythmSymbol: '♪', harmonicHint: 'Звено 2 (шаг вверх)' },
      { degree: '4', beats: 0.5, measure: 7, rhythmSymbol: '♪' },
      { degree: '3', beats: 0.5, measure: 7, rhythmSymbol: '♪' },
      { degree: '5', beats: 0.5, measure: 7, rhythmSymbol: '♪' },
      { degree: '6', beats: 2.0, measure: 8, rhythmSymbol: '𝅗𝅥', harmonicHint: 'Кульминация' },

      // Часть 3: Каданс (т. 9-12)
      { degree: '5', beats: 1.0, measure: 9, rhythmSymbol: '♩' },
      { degree: '4', beats: 0.5, measure: 9, rhythmSymbol: '♪' },
      { degree: '3', beats: 0.5, measure: 9, rhythmSymbol: '♪' },
      { degree: '2', beats: 1.0, measure: 10, rhythmSymbol: '♩' },
      { degree: '5', beats: 1.0, measure: 10, rhythmSymbol: '♩' },
      { degree: '4', beats: 0.5, measure: 11, rhythmSymbol: '♪' },
      { degree: '3', beats: 0.5, measure: 11, rhythmSymbol: '♪' },
      { degree: '2', beats: 1.0, measure: 11, rhythmSymbol: '♩' },
      { degree: '1', beats: 2.0, measure: 12, rhythmSymbol: '𝅗𝅥' },
    ],
  },
  {
    id: 'd12_blues_chromatic_minor',
    name: '12-тактовый период с альтерацией и триолями',
    topic: 'chromatic',
    level: 3,
    measuresCount: 12,
    timeSignature: '4/4',
    mode: 'minor',
    bpm: 78,
    description: 'Развернутая 12-тактовая форма с хроматизмами ♯IV, ♭II и триольными оборотами [3].',
    pedagogicalNotes: '12 тактов. Т. 3: ♯IV к доминанте. Т. 7: неаполитанская ♭II. Т. 10: триоль восьмыми в кадансе.',
    notes: [
      { degree: '1', beats: 1.0, measure: 1, rhythmSymbol: '♩' },
      { degree: '3', beats: 1.0, measure: 1, rhythmSymbol: '♩' },
      { degree: '5', beats: 2.0, measure: 1, rhythmSymbol: '𝅗𝅥' },
      { degree: '6', beats: 1.0, measure: 2, rhythmSymbol: '♩' },
      { degree: '5', beats: 1.0, measure: 2, rhythmSymbol: '♩' },
      { degree: '4', beats: 2.0, measure: 2, rhythmSymbol: '𝅗𝅥' },
      { degree: '#4', beats: 2.0, measure: 3, rhythmSymbol: '𝅗𝅥', harmonicHint: '♯IV к V' },
      { degree: '5', beats: 2.0, measure: 3, rhythmSymbol: '𝅗𝅥' },
      { degree: '5', beats: 4.0, measure: 4, rhythmSymbol: '𝅝' },

      { degree: '4', beats: 1.0, measure: 5, rhythmSymbol: '♩' },
      { degree: '5', beats: 1.0, measure: 5, rhythmSymbol: '♩' },
      { degree: '6', beats: 2.0, measure: 5, rhythmSymbol: '𝅗𝅥' },
      { degree: '5', beats: 2.0, measure: 6, rhythmSymbol: '𝅗𝅥' },
      { degree: '3', beats: 2.0, measure: 6, rhythmSymbol: '𝅗𝅥' },
      { degree: 'b2', beats: 2.0, measure: 7, rhythmSymbol: '𝅗𝅥', harmonicHint: '♭II неапол.' },
      { degree: '1', beats: 2.0, measure: 7, rhythmSymbol: '𝅗𝅥' },
      { degree: '7.1', beats: 4.0, measure: 8, rhythmSymbol: '𝅝' },

      { degree: '1', beats: 1.0, measure: 9, rhythmSymbol: '♩' },
      { degree: '2', beats: 1.0, measure: 9, rhythmSymbol: '♩' },
      { degree: '3', beats: 2.0, measure: 9, rhythmSymbol: '𝅗𝅥' },
      { degree: '4', beats: 0.333, measure: 10, rhythmSymbol: '3', harmonicHint: 'Триоль' },
      { degree: '3', beats: 0.333, measure: 10, rhythmSymbol: '3' },
      { degree: '2', beats: 0.334, measure: 10, rhythmSymbol: '3' },
      { degree: '1', beats: 1.0, measure: 10, rhythmSymbol: '♩' },
      { degree: '5.1', beats: 2.0, measure: 10, rhythmSymbol: '𝅗𝅥' },
      { degree: '7.1', beats: 2.0, measure: 11, rhythmSymbol: '𝅗𝅥' },
      { degree: '2', beats: 2.0, measure: 11, rhythmSymbol: '𝅗𝅥' },
      { degree: '1', beats: 4.0, measure: 12, rhythmSymbol: '𝅝' },
    ],
  },

  // ============================================================
  // РАЗМЕР: 16 ТАКТОВ (МАКСИМАЛЬНЫЙ РАЗМЕР УЧИЛИЩНОГО КУРСА)
  // ============================================================
  {
    id: 'd16_conservatory_masterpiece',
    name: 'Сложный период с модуляцией в Доминанту (16 тактов)',
    topic: 'modulation',
    level: 4,
    measuresCount: 16,
    timeSignature: '2/4',
    mode: 'major',
    bpm: 84,
    description: 'Самый большой диктант училища (16 тактов). Модуляция в тональность Доминанты в т. 5-8, прерванный оборот и реприза.',
    pedagogicalNotes: '16 тактов: Т. 1-4 (Тема в главной тональности C-dur), Т. 5-8 (Модуляция в G-dur через ♯IV / F♯ с кадансом в новой тональности), Т. 9-12 (Развивающий раздел с пунктиром и отклонением в субдоминанту), Т. 13-16 (Кульминационная реприза и полный совершенный каданс).',
    notes: [
      // Предложение 1: Экспозиция темы (такты 1-4)
      { degree: '1', beats: 1.0, measure: 1, rhythmSymbol: '♩' },
      { degree: '3', beats: 0.5, measure: 1, rhythmSymbol: '♪' },
      { degree: '5', beats: 0.5, measure: 1, rhythmSymbol: '♪' },
      { degree: '8', beats: 1.0, measure: 2, rhythmSymbol: '♩' },
      { degree: '7', beats: 0.5, measure: 2, rhythmSymbol: '♪' },
      { degree: '6', beats: 0.5, measure: 2, rhythmSymbol: '♪' },
      { degree: '5', beats: 1.0, measure: 3, rhythmSymbol: '♩' },
      { degree: '4', beats: 0.5, measure: 3, rhythmSymbol: '♪' },
      { degree: '3', beats: 0.5, measure: 3, rhythmSymbol: '♪' },
      { degree: '2', beats: 2.0, measure: 4, rhythmSymbol: '𝅗𝅥', harmonicHint: 'Полукаданс на II' },

      // Предложение 2: Модуляция в Доминанту (такты 5-8)
      { degree: '3', beats: 1.0, measure: 5, rhythmSymbol: '♩' },
      { degree: '4', beats: 0.5, measure: 5, rhythmSymbol: '♪' },
      { degree: '5', beats: 0.5, measure: 5, rhythmSymbol: '♪' },
      { degree: '#4', beats: 1.0, measure: 6, rhythmSymbol: '♩', harmonicHint: '♯IV (вводный к G)' },
      { degree: '2', beats: 0.5, measure: 6, rhythmSymbol: '♪' },
      { degree: '7.1', beats: 0.5, measure: 6, rhythmSymbol: '♪' },
      { degree: '6', beats: 1.0, measure: 7, rhythmSymbol: '♩' },
      { degree: '#4', beats: 1.0, measure: 7, rhythmSymbol: '♩', harmonicHint: 'D7 новой тональности' },
      { degree: '5', beats: 2.0, measure: 8, rhythmSymbol: '𝅗𝅥', harmonicHint: 'Новая тоника G-dur' },

      // Предложение 3: Развитие и возвращение (такты 9-12)
      { degree: '5', beats: 0.5, measure: 9, rhythmSymbol: '♪' },
      { degree: '6', beats: 0.5, measure: 9, rhythmSymbol: '♪' },
      { degree: '5', beats: 0.5, measure: 9, rhythmSymbol: '♪' },
      { degree: '4', beats: 0.5, measure: 9, rhythmSymbol: '♪' },
      { degree: '3', beats: 1.5, measure: 10, rhythmSymbol: '♩.' },
      { degree: '1', beats: 0.5, measure: 10, rhythmSymbol: '♪' },
      { degree: '4', beats: 1.0, measure: 11, rhythmSymbol: '♩', harmonicHint: 'Субдоминанта IV' },
      { degree: '6', beats: 0.5, measure: 11, rhythmSymbol: '♪' },
      { degree: '5', beats: 0.5, measure: 11, rhythmSymbol: '♪' },
      { degree: '5.1', beats: 2.0, measure: 12, rhythmSymbol: '𝅗𝅥', harmonicHint: 'Органный пункт V' },

      // Предложение 4: Реприза и завершение (такты 13-16)
      { degree: '1', beats: 1.0, measure: 13, rhythmSymbol: '♩' },
      { degree: '2', beats: 0.5, measure: 13, rhythmSymbol: '♪' },
      { degree: '3', beats: 0.5, measure: 13, rhythmSymbol: '♪' },
      { degree: '4', beats: 0.5, measure: 14, rhythmSymbol: '♪' },
      { degree: '5', beats: 0.5, measure: 14, rhythmSymbol: '♪' },
      { degree: '6', beats: 1.0, measure: 14, rhythmSymbol: '♩' },
      { degree: '5', beats: 0.5, measure: 15, rhythmSymbol: '♪' },
      { degree: '4', beats: 0.5, measure: 15, rhythmSymbol: '♪' },
      { degree: '2', beats: 0.5, measure: 15, rhythmSymbol: '♪' },
      { degree: '7.1', beats: 0.5, measure: 15, rhythmSymbol: '♪' },
      { degree: '1', beats: 2.0, measure: 16, rhythmSymbol: '𝅗𝅥', harmonicHint: 'Полный каданс I' },
    ],
  },
  {
    id: 'd16_romantic_binary_minor',
    name: 'Двухчастная форма с отклонением в параллель (16 тактов)',
    topic: 'deviation',
    level: 4,
    measuresCount: 16,
    timeSignature: '3/4',
    mode: 'minor',
    bpm: 78,
    description: '16 тактов: Часть A (т. 1-8) в миноре с гармоническими оборотами; Часть B (т. 9-16) со светлым отклонением в параллельный мажор.',
    pedagogicalNotes: '16 тактов. Часть A: такты 1-8 заканчиваются половинным кадансом на доминанте (E-dur в a-moll). Часть B: такты 9-12 отклоняются в параллельный C-dur (III ступень) с пунктирным ритмом; такты 13-16 — возврат и полный каданс.',
    notes: [
      // Раздел A (такты 1-8)
      { degree: '1', beats: 1.0, measure: 1, rhythmSymbol: '♩' },
      { degree: '2', beats: 1.0, measure: 1, rhythmSymbol: '♩' },
      { degree: '3', beats: 1.0, measure: 1, rhythmSymbol: '♩' },
      { degree: '4', beats: 1.0, measure: 2, rhythmSymbol: '♩' },
      { degree: '3', beats: 1.0, measure: 2, rhythmSymbol: '♩' },
      { degree: '2', beats: 1.0, measure: 2, rhythmSymbol: '♩' },
      { degree: '1', beats: 2.0, measure: 3, rhythmSymbol: '𝅗𝅥' },
      { degree: '5.1', beats: 1.0, measure: 3, rhythmSymbol: '♩' },
      { degree: '1', beats: 3.0, measure: 4, rhythmSymbol: '𝅗𝅥.' },

      { degree: '3', beats: 1.0, measure: 5, rhythmSymbol: '♩' },
      { degree: '4', beats: 1.0, measure: 5, rhythmSymbol: '♩' },
      { degree: '5', beats: 1.0, measure: 5, rhythmSymbol: '♩' },
      { degree: '6', beats: 2.0, measure: 6, rhythmSymbol: '𝅗𝅥' },
      { degree: '7', beats: 1.0, measure: 6, rhythmSymbol: '♩', harmonicHint: 'VII♯' },
      { degree: '8', beats: 1.0, measure: 7, rhythmSymbol: '♩' },
      { degree: '7', beats: 1.0, measure: 7, rhythmSymbol: '♩' },
      { degree: '#6', beats: 1.0, measure: 7, rhythmSymbol: '♩', harmonicHint: 'Мелодический оборот' },
      { degree: '5', beats: 3.0, measure: 8, rhythmSymbol: '𝅗𝅥.', harmonicHint: 'Конец части A' },

      // Раздел B (такты 9-16) - Отклонение в параллельный мажор (III)
      { degree: '3', beats: 1.5, measure: 9, rhythmSymbol: '♩.', harmonicHint: 'Отклонение в III (параллель)' },
      { degree: '5', beats: 0.5, measure: 9, rhythmSymbol: '♪' },
      { degree: '8', beats: 1.0, measure: 9, rhythmSymbol: '♩' },
      { degree: '7', beats: 1.0, measure: 10, rhythmSymbol: '♩' },
      { degree: '6', beats: 1.0, measure: 10, rhythmSymbol: '♩' },
      { degree: '5', beats: 1.0, measure: 10, rhythmSymbol: '♩' },
      { degree: '4', beats: 1.5, measure: 11, rhythmSymbol: '♩.' },
      { degree: '3', beats: 0.5, measure: 11, rhythmSymbol: '♪' },
      { degree: '2', beats: 1.0, measure: 11, rhythmSymbol: '♩' },
      { degree: '3', beats: 3.0, measure: 12, rhythmSymbol: '𝅗𝅥.', harmonicHint: 'Устой параллели' },

      // Кадансовое завершение (такты 13-16)
      { degree: '6', beats: 1.0, measure: 13, rhythmSymbol: '♩' },
      { degree: '5', beats: 1.0, measure: 13, rhythmSymbol: '♩' },
      { degree: '4', beats: 1.0, measure: 13, rhythmSymbol: '♩' },
      { degree: '3', beats: 1.0, measure: 14, rhythmSymbol: '♩' },
      { degree: 'b2', beats: 1.0, measure: 14, rhythmSymbol: '♩', harmonicHint: '♭II неапол.' },
      { degree: '1', beats: 1.0, measure: 14, rhythmSymbol: '♩' },
      { degree: '7.1', beats: 2.0, measure: 15, rhythmSymbol: '𝅗𝅥', harmonicHint: 'VII₁' },
      { degree: '2', beats: 1.0, measure: 15, rhythmSymbol: '♩' },
      { degree: '1', beats: 3.0, measure: 16, rhythmSymbol: '𝅗𝅥.', harmonicHint: 'Тоника' },
    ],
  },
  {
    id: 'd16_dramatic_march_syncopation',
    name: 'Академический драматический марш (16 тактов)',
    topic: 'complex_rhythm',
    level: 4,
    measuresCount: 16,
    timeSignature: '4/4',
    mode: 'minor',
    bpm: 86,
    description: 'Масштабный 16-тактовый диктант в 4/4 со сложными пунктирными ритмами, триолями [3] и неаполитанской гармонией.',
    pedagogicalNotes: '16 тактов в 4/4. Богатая полифоническая фактура, кульминация на сексте VI в такте 11, кадансовый квартсекстаккорд в такте 14.',
    notes: [
      // Предложение 1 (такты 1-4)
      { degree: '1', beats: 1.5, measure: 1, rhythmSymbol: '♩.' },
      { degree: '3', beats: 0.5, measure: 1, rhythmSymbol: '♪' },
      { degree: '5', beats: 2.0, measure: 1, rhythmSymbol: '𝅗𝅥' },
      { degree: '6', beats: 1.0, measure: 2, rhythmSymbol: '♩' },
      { degree: '5', beats: 1.0, measure: 2, rhythmSymbol: '♩' },
      { degree: '4', beats: 2.0, measure: 2, rhythmSymbol: '𝅗𝅥' },
      { degree: '3', beats: 1.0, measure: 3, rhythmSymbol: '♩' },
      { degree: '2', beats: 1.0, measure: 3, rhythmSymbol: '♩' },
      { degree: '1', beats: 1.0, measure: 3, rhythmSymbol: '♩' },
      { degree: '7.1', beats: 1.0, measure: 3, rhythmSymbol: '♩' },
      { degree: '1', beats: 4.0, measure: 4, rhythmSymbol: '𝅝' },

      // Предложение 2 (такты 5-8)
      { degree: '3', beats: 1.0, measure: 5, rhythmSymbol: '♩' },
      { degree: '4', beats: 1.0, measure: 5, rhythmSymbol: '♩' },
      { degree: '5', beats: 2.0, measure: 5, rhythmSymbol: '𝅗𝅥' },
      { degree: '#4', beats: 2.0, measure: 6, rhythmSymbol: '𝅗𝅥', harmonicHint: '♯IV' },
      { degree: '5', beats: 2.0, measure: 6, rhythmSymbol: '𝅗𝅥' },
      { degree: '6', beats: 1.5, measure: 7, rhythmSymbol: '♩.' },
      { degree: '7', beats: 0.5, measure: 7, rhythmSymbol: '♪', harmonicHint: 'VII♯' },
      { degree: '8', beats: 2.0, measure: 7, rhythmSymbol: '𝅗𝅥' },
      { degree: '5', beats: 4.0, measure: 8, rhythmSymbol: '𝅝', harmonicHint: 'Полукаданс' },

      // Предложение 3 (такты 9-12)
      { degree: '8', beats: 1.0, measure: 9, rhythmSymbol: '♩' },
      { degree: '7', beats: 1.0, measure: 9, rhythmSymbol: '♩' },
      { degree: '6', beats: 2.0, measure: 9, rhythmSymbol: '𝅗𝅥' },
      { degree: '5', beats: 1.5, measure: 10, rhythmSymbol: '♩.' },
      { degree: '4', beats: 0.5, measure: 10, rhythmSymbol: '♪' },
      { degree: '3', beats: 2.0, measure: 10, rhythmSymbol: '𝅗𝅥' },
      { degree: '6', beats: 2.0, measure: 11, rhythmSymbol: '𝅗𝅥', harmonicHint: 'Кульминация' },
      { degree: 'b2', beats: 2.0, measure: 11, rhythmSymbol: '𝅗𝅥', harmonicHint: '♭II неапол.' },
      { degree: '1', beats: 4.0, measure: 12, rhythmSymbol: '𝅝' },

      // Предложение 4 (такты 13-16)
      { degree: '4', beats: 1.0, measure: 13, rhythmSymbol: '♩' },
      { degree: '3', beats: 1.0, measure: 13, rhythmSymbol: '♩' },
      { degree: '2', beats: 2.0, measure: 13, rhythmSymbol: '𝅗𝅥' },
      { degree: '1', beats: 0.333, measure: 14, rhythmSymbol: '3', harmonicHint: 'Триоль' },
      { degree: '2', beats: 0.333, measure: 14, rhythmSymbol: '3' },
      { degree: '3', beats: 0.334, measure: 14, rhythmSymbol: '3' },
      { degree: '2', beats: 1.0, measure: 14, rhythmSymbol: '♩' },
      { degree: '5.1', beats: 2.0, measure: 14, rhythmSymbol: '𝅗𝅥' },
      { degree: '7.1', beats: 2.0, measure: 15, rhythmSymbol: '𝅗𝅥', harmonicHint: 'VII₁' },
      { degree: '2', beats: 2.0, measure: 15, rhythmSymbol: '𝅗𝅥' },
      { degree: '1', beats: 4.0, measure: 16, rhythmSymbol: '𝅝', harmonicHint: 'Тоника I' },
    ],
  },
  {
    id: 'd16_waltz_poeme_folk_modal',
    name: 'Поэма-вальс с ладовой модуляцией (16 тактов)',
    topic: 'folk_modes',
    level: 4,
    measuresCount: 16,
    timeSignature: '3/4',
    mode: 'major',
    bpm: 92,
    description: '16 тактов в 3/4. Чередование мажора, миксолидийского (VII♭) и лидийского (IV♯) оборотов.',
    pedagogicalNotes: '16 тактов. Т. 5-8: лидийская IV♯ ступень. Т. 9-12: миксолидийская VII♭ ступень. Развивает остроту ладового слуха.',
    notes: [
      // Предложение 1 (такты 1-4)
      { degree: '1', beats: 1.0, measure: 1, rhythmSymbol: '♩' },
      { degree: '3', beats: 1.0, measure: 1, rhythmSymbol: '♩' },
      { degree: '5', beats: 1.0, measure: 1, rhythmSymbol: '♩' },
      { degree: '8', beats: 2.0, measure: 2, rhythmSymbol: '𝅗𝅥' },
      { degree: '7', beats: 1.0, measure: 2, rhythmSymbol: '♩' },
      { degree: '6', beats: 1.0, measure: 3, rhythmSymbol: '♩' },
      { degree: '5', beats: 1.0, measure: 3, rhythmSymbol: '♩' },
      { degree: '4', beats: 1.0, measure: 3, rhythmSymbol: '♩' },
      { degree: '3', beats: 3.0, measure: 4, rhythmSymbol: '𝅗𝅥.' },

      // Предложение 2: Лидийский колорит (IV♯) (такты 5-8)
      { degree: '2', beats: 1.0, measure: 5, rhythmSymbol: '♩' },
      { degree: '3', beats: 1.0, measure: 5, rhythmSymbol: '♩' },
      { degree: '#4', beats: 1.0, measure: 5, rhythmSymbol: '♩', harmonicHint: 'Лидийская IV♯' },
      { degree: '5', beats: 2.0, measure: 6, rhythmSymbol: '𝅗𝅥' },
      { degree: '#4', beats: 1.0, measure: 6, rhythmSymbol: '♩' },
      { degree: '5', beats: 1.0, measure: 7, rhythmSymbol: '♩' },
      { degree: '6', beats: 1.0, measure: 7, rhythmSymbol: '♩' },
      { degree: '7', beats: 1.0, measure: 7, rhythmSymbol: '♩' },
      { degree: '8', beats: 3.0, measure: 8, rhythmSymbol: '𝅗𝅥.', harmonicHint: 'Каданс в тонику' },

      // Предложение 3: Миксолидийский колорит (VII♭) (такты 9-12)
      { degree: '8', beats: 1.0, measure: 9, rhythmSymbol: '♩' },
      { degree: 'b7', beats: 2.0, measure: 9, rhythmSymbol: '𝅗𝅥', harmonicHint: 'Миксолидийская VII♭' },
      { degree: '6', beats: 1.0, measure: 10, rhythmSymbol: '♩' },
      { degree: '5', beats: 1.0, measure: 10, rhythmSymbol: '♩' },
      { degree: '4', beats: 1.0, measure: 10, rhythmSymbol: '♩' },
      { degree: '3', beats: 2.0, measure: 11, rhythmSymbol: '𝅗𝅥' },
      { degree: '2', beats: 1.0, measure: 11, rhythmSymbol: '♩' },
      { degree: '5.1', beats: 3.0, measure: 12, rhythmSymbol: '𝅗𝅥.', harmonicHint: 'Опора на доминанту' },

      // Предложение 4: Заключение (такты 13-16)
      { degree: '1', beats: 1.0, measure: 13, rhythmSymbol: '♩' },
      { degree: '2', beats: 1.0, measure: 13, rhythmSymbol: '♩' },
      { degree: '3', beats: 1.0, measure: 13, rhythmSymbol: '♩' },
      { degree: '4', beats: 1.0, measure: 14, rhythmSymbol: '♩' },
      { degree: '3', beats: 1.0, measure: 14, rhythmSymbol: '♩' },
      { degree: '2', beats: 1.0, measure: 14, rhythmSymbol: '♩' },
      { degree: '7.1', beats: 2.0, measure: 15, rhythmSymbol: '𝅗𝅥' },
      { degree: '2', beats: 1.0, measure: 15, rhythmSymbol: '♩' },
      { degree: '1', beats: 3.0, measure: 16, rhythmSymbol: '𝅗𝅥.', harmonicHint: 'Финал' },
    ],
  },
];

// -------------------------------------------------------------
// DEGREE REALIZATION HELPER
// -------------------------------------------------------------
export function realizeMelodicDictation(
  templateId?: string,
  level: 1 | 2 | 3 | 4 = 2,
  keyTonic = 'any',
  scaleMode: 'major' | 'minor' = 'major',
  filterTopic?: DictationTopic,
  filterMeasures?: 4 | 8 | 12 | 16
): RealizedMelodicDictation {
  // Filter templates
  let pool = DICTATION_TEMPLATES.filter((t) => {
    if (filterMeasures && t.measuresCount !== filterMeasures) return false;
    if (filterTopic && t.topic !== filterTopic) return false;
    if (level && !filterMeasures && t.level !== level) return false;
    if (scaleMode && t.mode !== 'both' && t.mode !== scaleMode) return false;
    return true;
  });

  if (pool.length === 0) {
    // Relax filters
    pool = DICTATION_TEMPLATES.filter((t) => {
      if (filterMeasures && t.measuresCount === filterMeasures) return true;
      if (level && t.level === level) return true;
      return true;
    });
  }

  if (pool.length === 0) {
    pool = DICTATION_TEMPLATES;
  }

  const template = templateId
    ? DICTATION_TEMPLATES.find((t) => t.id === templateId) || pool[0]
    : pool[Math.floor(Math.random() * pool.length)];

  // Clean tonic ('any', 'random', or specific tonic)
  const validTonics = ['C', 'G', 'D', 'A', 'E', 'F', 'Bb'];
  const cleanTonic =
    keyTonic === 'any' || keyTonic === 'random' || !validTonics.includes(keyTonic)
      ? validTonics[Math.floor(Math.random() * validTonics.length)]
      : keyTonic;

  const tonicPitchClass = KEY_SEMITONE_OFFSETS[cleanTonic] ?? 0;
  // Vocal comfort range for college dictations: C4 (60) to A5 (81)
  let baseTonicMidi = 60 + tonicPitchClass;
  if (baseTonicMidi > 67) baseTonicMidi -= 12;

  // Semitone tables
  const isMinor = template.mode === 'minor' || (template.mode === 'both' && scaleMode === 'minor');
  const actualMode: 'major' | 'minor' = isMinor ? 'minor' : 'major';

  const thirdSemis = actualMode === 'major' ? 4 : 3;
  const sixthSemis = actualMode === 'major' ? 9 : 8;
  const seventhSemis = actualMode === 'major' ? 11 : 11; // default to harmonic in minor

  const DEGREE_SEMITONES: Record<string, number> = {
    '1': 0,
    '2': 2,
    '3': thirdSemis,
    '4': 5,
    '5': 7,
    '6': sixthSemis,
    '7': seventhSemis,
    '8': 12,
    '2.2': 14,
    '3.2': 12 + thirdSemis,
    '7.1': seventhSemis - 12, // -1
    '6.1': sixthSemis - 12,
    '5.1': -5,
    // Chromatics & Alterations
    'b2': 1,
    '#1': 1,
    '#2': 3,
    '#4': 6,
    'b6': 8, // minor 6th in major
    '#6': 9, // raised 6th in minor (dorian/melodic)
    'b7': 10, // natural minor 7th
    '#5': 8,
  };

  const realizedNotes: RealizedDictationNote[] = template.notes.map((tnote, idx) => {
    const semis = DEGREE_SEMITONES[tnote.degree] ?? 0;
    const midi = baseTonicMidi + semis;
    const pitchClass = ((midi % 12) + 12) % 12;
    const noteName = CHROMATIC_NOTES_UP[pitchClass];
    const octave = Math.floor(midi / 12) - 1;

    const meta = DEGREE_META[tnote.degree] || { roman: tnote.degree, ru: 'Ступень' };
    const isStable = ['1', '3', '5', '8'].includes(tnote.degree);

    return {
      index: idx,
      measure: tnote.measure,
      degreeCode: tnote.degree,
      degreeRoman: meta.roman,
      degreeLabelRu: meta.ru,
      midi,
      noteName,
      octave,
      beats: tnote.beats,
      rhythmSymbol: tnote.rhythmSymbol || '♩',
      harmonicHint: tnote.harmonicHint,
      isStable,
    };
  });

  // Group notes by measures
  const measureMap = new Map<number, RealizedDictationNote[]>();
  for (let m = 1; m <= template.measuresCount; m++) {
    measureMap.set(m, []);
  }
  realizedNotes.forEach((rn) => {
    const list = measureMap.get(rn.measure) || [];
    list.push(rn);
    measureMap.set(rn.measure, list);
  });

  const measures = Array.from(measureMap.entries()).map(([measureNumber, mNotes]) => ({
    measureNumber,
    notes: mNotes,
  }));

  const phraseSplitIndex = Math.ceil(realizedNotes.length / 2);
  const topicMeta = DICTATION_TOPICS.find((t) => t.id === template.topic);
  const keyNameRu = `${cleanTonic} ${actualMode === 'major' ? 'мажор' : 'минор'}`;

  return {
    id: `${template.id}_${cleanTonic}_${actualMode}_${Date.now()}`,
    templateId: template.id,
    title: template.name,
    topic: template.topic,
    topicNameRu: topicMeta?.nameRu || 'Сольфеджио',
    level: template.level,
    measuresCount: template.measuresCount,
    timeSignature: template.timeSignature,
    bpm: template.bpm,
    description: template.description,
    pedagogicalNotes: template.pedagogicalNotes,
    keyTonic: cleanTonic,
    keyScaleMode: actualMode,
    keyNameRu,
    notes: realizedNotes,
    measures,
    phraseSplitIndex,
  };
}
