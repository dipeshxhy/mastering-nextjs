"use client";

import { useState, useSyncExternalStore } from "react";
import {
  ClipboardCopy,
  Download,
  FileText,
  Goal,
  Plus,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Trash2,
} from "lucide-react";
import type {
  MatchAnalysis,
  MatchEvent,
  MatchPeriodFilter,
  TeamSide,
} from "@/types/football";
import {
  buildMatchMarkdownBrief,
  filterByPeriod,
} from "@/lib/tactical-utils";

interface AnalystNote {
  id: string;
  minute: string;
  category: "Build-up" | "Pressing" | "Transition" | "Set Piece";
  text: string;
  createdAt: string;
}

interface AnalystNotebookProps {
  match: MatchAnalysis;
  teamFilter: TeamSide | "both";
  periodFilter: MatchPeriodFilter;
}

const DEFAULT_NOTES_BY_MATCH: Record<string, AnalystNote[]> = {
  "ars-mci-2026": [
    {
      id: "n-1",
      minute: "28'",
      category: "Set Piece",
      text: "Gabriel attacks the back-post screen created by Havertz on Rice's outswinging corner.",
      createdAt: "Pre-tagged",
    },
    {
      id: "n-2",
      minute: "78'",
      category: "Transition",
      text: "Triggering press when City's LCB receives facing touchline yields immediate vertical lane for Havertz → Saka.",
      createdAt: "Pre-tagged",
    },
  ],
};

const notesListeners = new Set<() => void>();
const notesCache = new Map<string, { raw: string | null; parsed: AnalystNote[] }>();
const EMPTY_NOTES: AnalystNote[] = [];

function subscribeNotes(callback: () => void) {
  notesListeners.add(callback);
  const onStorage = () => callback();
  window.addEventListener("storage", onStorage);
  return () => {
    notesListeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function getNotesSnapshot(matchId: string, storageKey: string): AnalystNote[] {
  try {
    const raw = window.localStorage.getItem(storageKey);
    const cached = notesCache.get(storageKey);
    if (cached && cached.raw === raw) {
      return cached.parsed;
    }
    const parsed = raw
      ? (JSON.parse(raw) as AnalystNote[])
      : (DEFAULT_NOTES_BY_MATCH[matchId] ?? EMPTY_NOTES);
    notesCache.set(storageKey, { raw, parsed });
    return parsed;
  } catch {
    return DEFAULT_NOTES_BY_MATCH[matchId] ?? EMPTY_NOTES;
  }
}

export function AnalystNotebook({
  match,
  teamFilter,
  periodFilter,
}: AnalystNotebookProps) {
  const storageKey = `pitchiq-notes-${match.id}`;
  const notes = useSyncExternalStore(
    subscribeNotes,
    () => getNotesSnapshot(match.id, storageKey),
    () => DEFAULT_NOTES_BY_MATCH[match.id] ?? EMPTY_NOTES
  );
  const [minuteInput, setMinuteInput] = useState("65'");
  const [categoryInput, setCategoryInput] =
    useState<AnalystNote["category"]>("Pressing");
  const [noteInput, setNoteInput] = useState("");
  const [copied, setCopied] = useState(false);

  const persistNotes = (next: AnalystNote[]) => {
    try {
      const raw = JSON.stringify(next);
      window.localStorage.setItem(storageKey, raw);
      notesCache.set(storageKey, { raw, parsed: next });
      notesListeners.forEach((listener) => listener());
    } catch {
      // ignore quota issues
    }
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    const nextNote: AnalystNote = {
      id: `note-${Date.now()}`,
      minute: minuteInput.trim() || "FT",
      category: categoryInput,
      text: noteInput.trim(),
      createdAt: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    persistNotes([nextNote, ...notes]);
    setNoteInput("");
  };

  const handleDeleteNote = (id: string) => {
    persistNotes(notes.filter((n) => n.id !== id));
  };

  const handleExportMarkdown = () => {
    const base = buildMatchMarkdownBrief(match);
    const notesSection =
      notes.length > 0
        ? `\n\n## Analyst Timestamped Notes\n${notes
            .map((n) => `- **${n.minute} [${n.category}]** ${n.text}`)
            .join("\n")}`
        : "";
    const blob = new Blob([base + notesSection], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${match.id}-tactical-report.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyBrief = async () => {
    const base = buildMatchMarkdownBrief(match);
    try {
      await navigator.clipboard.writeText(base);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const filteredEvents = match.events.filter(
    (ev) =>
      (teamFilter === "both" || ev.team === teamFilter) &&
      filterByPeriod(ev.minute, periodFilter)
  );

  const renderEventIcon = (ev: MatchEvent) => {
    switch (ev.type) {
      case "goal":
        return <Goal className="h-4 w-4 text-emerald-400" />;
      case "big_chance":
        return <Sparkles className="h-4 w-4 text-sky-400" />;
      case "yellow_card":
      case "red_card":
        return <ShieldAlert className="h-4 w-4 text-amber-400" />;
      case "substitution":
      default:
        return <RefreshCw className="h-4 w-4 text-slate-400" />;
    }
  };

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      {/* Event Log */}
      <section className="rounded-2xl border border-slate-800/90 bg-[#0C1322]/95 p-4 shadow-2xl shadow-black/40 sm:p-5 lg:col-span-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold tracking-tight text-white">
              Chronological Event Log
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Goals, big chances, tactical shifts, and discipline
            </p>
          </div>
          <span className="rounded-full border border-slate-800 bg-[#070B14] px-2.5 py-1 font-mono text-xs text-slate-300">
            {filteredEvents.length} events
          </span>
        </div>

        <div className="space-y-2.5">
          {filteredEvents.map((ev) => (
            <div
              key={ev.id}
              className="flex gap-3 rounded-xl border border-slate-800/80 bg-[#080D18] p-3"
            >
              <div className="flex flex-col items-center">
                <span className="rounded-md bg-slate-800 px-2 py-0.5 font-mono text-xs font-bold text-white">
                  {ev.minute}&apos;
                </span>
                <div className="mt-2">{renderEventIcon(ev)}</div>
              </div>
              <div className="flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-white">
                    {ev.title}
                  </span>
                  <span
                    className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                      ev.team === "home"
                        ? "bg-emerald-500/15 text-emerald-300"
                        : "bg-sky-500/15 text-sky-300"
                    }`}
                  >
                    {ev.team === "home" ? match.home.code : match.away.code}
                    {ev.xg ? ` · ${ev.xg.toFixed(2)} xG` : ""}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  {ev.detail}
                </p>
              </div>
            </div>
          ))}
          {filteredEvents.length === 0 && (
            <p className="rounded-xl border border-slate-800/80 bg-[#080D18] p-4 text-center text-xs text-slate-400">
              No key events match the current team/period filter.
            </p>
          )}
        </div>
      </section>

      {/* Analyst Notebook & Export */}
      <section className="rounded-2xl border border-slate-800/90 bg-[#0C1322]/95 p-4 shadow-2xl shadow-black/40 sm:p-5 lg:col-span-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-emerald-400" />
              <h2 className="text-base font-semibold tracking-tight text-white">
                Scout &amp; Coach Tactical Notebook
              </h2>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Tag timestamped observations &amp; export Markdown match briefs
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyBrief}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-[#070B14] px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-700 hover:text-white"
            >
              <ClipboardCopy className="h-3.5 w-3.5" />
              {copied ? "Copied!" : "Copy Brief"}
            </button>
            <button
              type="button"
              onClick={handleExportMarkdown}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-medium text-emerald-300 transition hover:bg-emerald-500/25"
            >
              <Download className="h-3.5 w-3.5" />
              Export .MD
            </button>
          </div>
        </div>

        {/* Add Note Form */}
        <form
          onSubmit={handleAddNote}
          className="mb-4 space-y-2.5 rounded-xl border border-slate-800/80 bg-[#080D18] p-3"
        >
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              value={minuteInput}
              onChange={(e) => setMinuteInput(e.target.value)}
              placeholder="Min (e.g. 64')"
              className="w-20 rounded-lg border border-slate-800 bg-[#070B14] px-2.5 py-1.5 font-mono text-xs text-white focus:border-emerald-500/60 focus:outline-none"
            />
            <select
              value={categoryInput}
              onChange={(e) =>
                setCategoryInput(e.target.value as AnalystNote["category"])
              }
              className="rounded-lg border border-slate-800 bg-[#070B14] px-2.5 py-1.5 text-xs text-slate-200 focus:border-emerald-500/60 focus:outline-none"
            >
              <option value="Build-up">Build-up</option>
              <option value="Pressing">Pressing</option>
              <option value="Transition">Transition</option>
              <option value="Set Piece">Set Piece</option>
            </select>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              placeholder="Add tactical observation (e.g., inverted LB creating 3v2 overload)..."
              className="flex-1 rounded-lg border border-slate-800 bg-[#070B14] px-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:border-emerald-500/60 focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400"
            >
              <Plus className="h-3.5 w-3.5" />
              Tag
            </button>
          </div>
        </form>

        {/* Saved Notes */}
        <div className="space-y-2">
          {notes.map((note) => (
            <div
              key={note.id}
              className="group flex items-start justify-between gap-3 rounded-xl border border-slate-800/80 bg-[#080D18] p-3"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[11px] font-bold text-emerald-300">
                    {note.minute}
                  </span>
                  <span className="rounded bg-sky-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-sky-300">
                    {note.category}
                  </span>
                  <span className="text-[10px] text-slate-500">
                    {note.createdAt}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-slate-200">
                  {note.text}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleDeleteNote(note.id)}
                className="rounded-lg p-1 text-slate-500 transition hover:bg-slate-800 hover:text-rose-400"
                aria-label="Delete note"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
          {notes.length === 0 && (
            <p className="rounded-xl border border-slate-800/80 bg-[#080D18] p-4 text-center text-xs text-slate-400">
              No analyst notes tagged for this fixture yet.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
