import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  History,
  Download,
  Copy,
  Check,
  RefreshCw,
  Share2,
  FileText,
  Volume2,
} from 'lucide-react';

interface SingingLogEntry {
  id: string;
  timestamp: string;
  rootNote: string;
  direction: string;
  itemName: string;
  notes: string;
  ratingText: string;
  ratingValue: number;
}

interface SingingStatsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SingingStatsModal: React.FC<SingingStatsModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [entries, setEntries] = useState<SingingLogEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [obsidianVault, setObsidianVault] = useState(() => {
    return localStorage.getItem('solfege_obsidian_vault') || 'music-vault';
  });
  const [obsidianNote, setObsidianNote] = useState(() => {
    return localStorage.getItem('solfege_obsidian_note') || 'Журнал интонирования';
  });

  const fetchStats = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/singing-stats');
      if (!res.ok) throw new Error('Не удалось загрузить историю');
      const data = await res.json();
      setEntries(data.stats || []);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Ошибка подключения к серверу');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchStats();
      setObsidianVault(localStorage.getItem('solfege_obsidian_vault') || 'music-vault');
      setObsidianNote(localStorage.getItem('solfege_obsidian_note') || 'Журнал интонирования');
    }
  }, [isOpen]);

  // Aggregate stats
  const summary = useMemo(() => {
    const counts = { easy: 0, good: 0, hard: 0, failed: 0 };
    entries.forEach((e) => {
      if (e.ratingValue === 4) counts.easy++;
      else if (e.ratingValue === 3) counts.good++;
      else if (e.ratingValue === 2) counts.hard++;
      else if (e.ratingValue === 1) counts.failed++;
    });
    const total = entries.length;
    return { ...counts, total };
  }, [entries]);

  // Generate Obsidian deep-link URI
  const handleObsidianDeepLink = () => {
    if (entries.length === 0) return;

    // Generate markdown table
    let md = `# 🎤 Журнал интонирования (Singing Practice Journal)\n\n| Дата и время | Опорный тон | Направление | Элемент | Звуки | Оценка | Баллы |\n| :--- | :---: | :---: | :--- | :--- | :---: | :---: |\n`;
    entries.forEach((e) => {
      const esc = (str: string) => String(str).replace(/\|/g, '\\|').trim();
      md += `| ${e.timestamp} | ${esc(e.rootNote)} | ${esc(e.direction)} | ${esc(e.itemName)} | ${esc(e.notes || '')} | ${esc(e.ratingText)} | ${e.ratingValue} / 4 |\n`;
    });

    const url = `obsidian://new?vault=${encodeURIComponent(obsidianVault)}&name=${encodeURIComponent(obsidianNote)}&content=${encodeURIComponent(md)}`;
    window.open(url, '_blank');
  };

  // Copy entire journal as Markdown table to clipboard
  const handleCopyToClipboard = () => {
    if (entries.length === 0) return;

    let md = `# 🎤 Журнал интонирования (Singing Practice Journal)\n\n| Дата и время | Опорный тон | Направление | Элемент | Звуки | Оценка | Баллы |\n| :--- | :---: | :---: | :--- | :--- | :---: | :---: |\n`;
    entries.forEach((e) => {
      const esc = (str: string) => String(str).replace(/\|/g, '\\|').trim();
      md += `| ${e.timestamp} | ${esc(e.rootNote)} | ${esc(e.direction)} | ${esc(e.itemName)} | ${esc(e.notes || '')} | ${esc(e.ratingText)} | ${e.ratingValue} / 4 |\n`;
    });

    navigator.clipboard.writeText(md).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200 text-xs">
      <div className="relative w-full max-w-2xl max-h-[92vh] bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-slate-200">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-900/95 sticky top-0 z-10 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">
                Журнал интонирования и Obsidian
              </h2>
              <p className="text-[11px] text-slate-400 leading-tight">
                База статистики пения построенных элементов для интеграции с Obsidian
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={fetchStats}
              disabled={isLoading}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition cursor-pointer"
              title="Обновить журнал"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition cursor-pointer"
              title="Закрыть"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Aggregate Stats Bar */}
        <div className="px-4 py-3 bg-slate-950/40 border-b border-slate-800/80 grid grid-cols-5 gap-1.5 sm:gap-2 text-center shrink-0">
          <div className="bg-slate-900/60 p-1.5 sm:p-2 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-400 font-medium block">Всего</span>
            <span className="text-xs sm:text-sm font-bold font-mono text-slate-200 mt-0.5">{summary.total}</span>
          </div>
          <div className="bg-slate-900/60 p-1.5 sm:p-2 rounded-xl border border-emerald-900/30">
            <span className="text-[10px] text-emerald-400 font-medium block">Легко</span>
            <span className="text-xs sm:text-sm font-bold font-mono text-emerald-400 mt-0.5">{summary.easy}</span>
          </div>
          <div className="bg-slate-900/60 p-1.5 sm:p-2 rounded-xl border border-indigo-900/30">
            <span className="text-[10px] text-indigo-400 font-medium block">Чисто</span>
            <span className="text-xs sm:text-sm font-bold font-mono text-indigo-400 mt-0.5">{summary.good}</span>
          </div>
          <div className="bg-slate-900/60 p-1.5 sm:p-2 rounded-xl border border-amber-900/30">
            <span className="text-[10px] text-amber-400 font-medium block">С трудом</span>
            <span className="text-xs sm:text-sm font-bold font-mono text-amber-400 mt-0.5">{summary.hard}</span>
          </div>
          <div className="bg-slate-900/60 p-1.5 sm:p-2 rounded-xl border border-rose-900/30">
            <span className="text-[10px] text-rose-400 font-medium block font-sans">Не вышло</span>
            <span className="text-xs sm:text-sm font-bold font-mono text-rose-400 mt-0.5">{summary.failed}</span>
          </div>
        </div>

        {/* Settings for Obsidian Connection */}
        <div className="px-4 py-3 bg-slate-950/60 border-b border-slate-800 space-y-2.5 shrink-0">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                <Share2 className="w-3.5 h-3.5 text-indigo-400" />
                Интеграция с Obsidian по локальной схеме URL
              </span>
            </div>
            <p className="text-[11px] text-slate-400 leading-normal">
              Вы можете настроить автоматическую отправку всей таблицы в ваш Obsidian сейф. Для этого укажите имя сейфа (Vault) и название будущей заметки ниже.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-medium font-sans uppercase">Obsidian Vault Name</label>
              <input
                type="text"
                value={obsidianVault}
                onChange={(e) => {
                  setObsidianVault(e.target.value);
                  localStorage.setItem('solfege_obsidian_vault', e.target.value);
                }}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
                placeholder="Имя хранилища"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-medium font-sans uppercase">Имя Заметки</label>
              <input
                type="text"
                value={obsidianNote}
                onChange={(e) => {
                  setObsidianNote(e.target.value);
                  localStorage.setItem('solfege_obsidian_note', e.target.value);
                }}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
                placeholder="Журнал интонирования"
              />
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-[11px] leading-relaxed">
            <p className="font-semibold flex items-center gap-1 mb-0.5 text-xs">
              ⚠️ Ошибка «Vault not found»?
            </p>
            Имя сейфа (Vault Name) должно <strong>точно совпадать</strong> с названием вашей открытой папки (сейфа) в приложении Obsidian. Убедитесь, что Obsidian запущен и сейф с таким именем открыт.
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              onClick={handleObsidianDeepLink}
              disabled={entries.length === 0}
              className="flex-1 py-2 px-3 bg-indigo-600 hover:bg-indigo-500 active:scale-95 disabled:opacity-40 text-white font-semibold rounded-xl text-xs flex items-center justify-center gap-2 transition cursor-pointer shadow-sm"
            >
              <Share2 className="w-3.5 h-3.5 shrink-0" />
              <span>Создать заметку в Obsidian</span>
            </button>
            <button
              onClick={handleCopyToClipboard}
              disabled={entries.length === 0}
              className="py-2 px-3 bg-slate-800 hover:bg-slate-750 text-slate-200 border border-slate-700 rounded-xl text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
              title="Скопировать как Markdown таблицу"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
              <span>{copied ? 'Скопировано!' : 'Копировать таблицу'}</span>
            </button>
          </div>
        </div>

        {/* Content List of Log Entries */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-slate-900/40">
          {isLoading ? (
            <div className="py-12 text-center text-slate-500 flex flex-col items-center justify-center gap-2">
              <RefreshCw className="w-5 h-5 animate-spin text-slate-400" />
              <span>Загрузка записей...</span>
            </div>
          ) : error ? (
            <div className="py-12 text-center text-rose-400">
              Ошибка: {error}
            </div>
          ) : entries.length === 0 ? (
            <div className="py-12 text-center text-slate-500 flex flex-col items-center justify-center gap-2">
              <FileText className="w-8 h-8 text-slate-600" />
              <span>Вы пока не записали ни одной оценки пения в режиме построения.</span>
              <p className="text-[10px] max-w-xs text-slate-400 leading-normal">
                Постройте интервал или аккорд в режиме «Построение», спойте его и нажмите одну из 4 цветных кнопок оценки!
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {[...entries].reverse().map((entry) => {
                let ratingClass = 'text-slate-400 border-slate-800 bg-slate-950/40';
                if (entry.ratingValue === 4) ratingClass = 'text-emerald-400 border-emerald-950/40 bg-emerald-950/20';
                else if (entry.ratingValue === 3) ratingClass = 'text-indigo-400 border-indigo-950/40 bg-indigo-950/20';
                else if (entry.ratingValue === 2) ratingClass = 'text-amber-400 border-amber-950/40 bg-amber-950/20';
                else if (entry.ratingValue === 1) ratingClass = 'text-rose-400 border-rose-950/40 bg-rose-950/20';

                return (
                  <div
                    key={entry.id}
                    className="bg-slate-950/60 border border-slate-850 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-slate-800 transition"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-slate-200 text-xs">{entry.itemName}</span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {entry.rootNote} {entry.direction === 'up' || entry.direction === 'Вверх' ? 'вверх ↗' : 'вниз ↘'}
                        </span>
                        {entry.notes && (
                          <span className="text-[10px] bg-slate-900 border border-slate-800 text-slate-300 font-mono px-1.5 py-0.2 rounded">
                            {entry.notes}
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono">
                        {entry.timestamp}
                      </div>
                    </div>

                    <div className={`px-2.5 py-1 rounded-lg border text-center text-xs font-bold font-sans self-start sm:self-center shrink-0 ${ratingClass}`}>
                      {entry.ratingValue === 4 && '✨ '}
                      {entry.ratingValue === 3 && '💎 '}
                      {entry.ratingValue === 2 && '⚠️ '}
                      {entry.ratingValue === 1 && '❌ '}
                      {entry.ratingText}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/95 shrink-0 flex items-center justify-between">
          <span className="text-[10px] text-slate-400 font-mono">
            Создан файл: <span className="text-slate-300">/SINGING_STATS.md</span>
          </span>
          <button
            onClick={onClose}
            className="px-5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl transition cursor-pointer"
          >
            Закрыть
          </button>
        </div>
      </div>
    </div>
  );
};
