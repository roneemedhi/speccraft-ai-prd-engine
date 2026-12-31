import { CheckCircle2, AlertTriangle, XCircle, Activity, Gauge } from "lucide-react";
import type { CheckResult, CheckStatus } from "../types";
import { clampPercent } from "../logic.js";

const STATUS_META: Record<
  CheckStatus,
  { icon: typeof CheckCircle2; ring: string; bg: string; text: string; dot: string }
> = {
  pass: {
    icon: CheckCircle2,
    ring: "ring-emerald-200",
    bg: "bg-emerald-50",
    text: "text-emerald-700",
    dot: "bg-emerald-500",
  },
  warn: {
    icon: AlertTriangle,
    ring: "ring-amber-200",
    bg: "bg-amber-50",
    text: "text-amber-700",
    dot: "bg-amber-500",
  },
  fail: {
    icon: XCircle,
    ring: "ring-rose-200",
    bg: "bg-rose-50",
    text: "text-rose-700",
    dot: "bg-rose-500",
  },
};

interface Props {
  results: CheckResult[];
  scoreVal: number;
  band: { label: string; tone: CheckStatus };
}

export default function ReadinessMatrix({ results, scoreVal, band }: Props) {
  const passes = results.filter((r) => r.status === "pass").length;
  const warns = results.filter((r) => r.status === "warn").length;
  const fails = results.filter((r) => r.status === "fail").length;

  const bandMeta = STATUS_META[band.tone];

  return (
    <div className="flex flex-col gap-5">
      {/* Score gauge */}
      <section className="rounded-xl border border-slate-200 bg-white/80 p-5 shadow-sm">
        <div className="mb-3 flex items-center gap-2 text-slate-700">
          <Gauge className="h-4 w-4 text-emerald-600" />
          <h2 className="text-sm font-semibold uppercase tracking-wide">
            Readiness score
          </h2>
        </div>
        <div className="flex items-center gap-5">
          <GaugeRing value={scoreVal} tone={band.tone} />
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${bandMeta.bg} ${bandMeta.text}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${bandMeta.dot}`} />
                {band.label}
              </span>
            </div>
            <div className="mt-2 flex gap-4 text-xs text-slate-500">
              <Stat label="Pass" count={passes} tone="pass" />
              <Stat label="Warn" count={warns} tone="warn" />
              <Stat label="Fail" count={fails} tone="fail" />
            </div>
          </div>
        </div>
      </section>

      {/* Matrix cards */}
      <section>
        <div className="mb-3 flex items-center gap-2 text-slate-700">
          <Activity className="h-4 w-4 text-emerald-600" />
          <h2 className="text-sm font-semibold uppercase tracking-wide">
            Developer readiness matrix
          </h2>
        </div>
        <div className="flex flex-col gap-2.5">
          {results.map((r) => {
            const m = STATUS_META[r.status];
            const Icon = m.icon;
            return (
              <div
                key={r.id}
                className={`group flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm ring-1 ${m.ring} transition hover:shadow-md`}
              >
                <div className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${m.bg} ${m.text} transition`}>
                  <Icon className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-800">
                      {r.label}
                    </h3>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${m.bg} ${m.text}`}
                    >
                      {r.status}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                    {r.detail}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function GaugeRing({ value: rawValue, tone }: { value: number; tone: CheckStatus }) {
  const value = clampPercent(rawValue);
  const r = 34;
  const c = 2 * Math.PI * r;
  const offset = c - (value / 100) * c;
  const color =
    tone === "pass" ? "#10b981" : tone === "warn" ? "#f59e0b" : "#f43f5e";
  return (
    <div className="relative h-24 w-24 shrink-0">
      <svg viewBox="0 0 80 80" className="h-full w-full -rotate-90">
        <circle cx="40" cy="40" r={r} fill="none" stroke="#e2e8f0" strokeWidth="6" />
        <circle
          cx="40"
          cy="40"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.6s ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold text-slate-800">{value}</span>
        <span className="text-[10px] font-medium uppercase text-slate-400">
          / 100
        </span>
      </div>
    </div>
  );
}

function Stat({
  label,
  count,
  tone,
}: {
  label: string;
  count: number;
  tone: CheckStatus;
}) {
  const m = STATUS_META[tone];
  return (
    <span className="flex items-center gap-1.5">
      <span className={`h-2 w-2 rounded-full ${m.dot}`} />
      <span className="font-medium text-slate-600">{count}</span>
      <span>{label}</span>
    </span>
  );
}
