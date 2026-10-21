import { useEffect, useMemo, useState } from "react";
import { Layers, RotateCcw, Download, Sparkles } from "lucide-react";
import type { SpecDocument } from "./types";
import { loadDoc, saveDoc, resetDoc } from "./storage";
import { runChecks, score, readinessBand } from "./checks";
import SpecEditor from "./components/SpecEditor";
import ReadinessMatrix from "./components/ReadinessMatrix";

function App() {
  const [doc, setDoc] = useState<SpecDocument>(() => loadDoc());

  // Persist to session storage on every change.
  useEffect(() => {
    saveDoc(doc);
  }, [doc]);

  const results = useMemo(() => runChecks(doc), [doc]);
  const scoreVal = useMemo(() => score(results), [results]);
  const band = useMemo(() => readinessBand(scoreVal), [scoreVal]);

  const handleReset = () => {
    const fresh = resetDoc();
    setDoc(fresh);
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(doc, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${doc.title ? slug(doc.title) : "spec"}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-emerald-50/30 to-slate-100 text-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-md shadow-emerald-200">
              <Layers className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-slate-800">
                SpecCraft
              </h1>
              <p className="text-[11px] text-slate-500">
                Document-to-Code Readiness Workspace
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleExport}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5" /> Export
            </button>
            <button
              onClick={handleReset}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-rose-50 hover:text-rose-600"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </button>
          </div>
        </div>
      </header>

      {/* Split layout */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.35fr_1fr]">
          {/* Left pane: editor */}
          <div className="min-w-0">
            <div className="mb-3 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-emerald-500" />
              <h2 className="text-sm font-semibold text-slate-700">
                Spec editor
              </h2>
              <span className="text-xs text-slate-400">
                Edits save to this session automatically
              </span>
            </div>
            <SpecEditor doc={doc} onChange={setDoc} />
          </div>

          {/* Right pane: readiness matrix — sticky on large screens */}
          <div className="min-w-0 lg:sticky lg:top-20 lg:self-start lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto lg:pr-1">
            <div className="mb-3 flex items-center gap-2">
              <h2 className="text-sm font-semibold text-slate-700">
                Live readiness matrix
              </h2>
              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                auto-checks
              </span>
            </div>
            <ReadinessMatrix
              results={results}
              scoreVal={scoreVal}
              band={band}
            />
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-200 py-4 text-center text-xs text-slate-400">
        SpecCraft prototype — document state lives in your browser session.
      </footer>
    </div>
  );
}

function slug(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export default App;
