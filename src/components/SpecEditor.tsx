import { useRef } from "react";
import {
  Plus,
  Trash2,
  GripVertical,
  ChevronDown,
  Code2,
  FileText,
} from "lucide-react";
import type {
  SpecDocument,
  EndpointContract,
  ApiField,
  FieldType,
} from "../types";

const FIELD_TYPES: FieldType[] = ["string", "number", "boolean", "object", "array"];

function uidify(): string {
  return Math.random().toString(36).slice(2, 9);
}

interface Props {
  doc: SpecDocument;
  onChange: (doc: SpecDocument) => void;
}

export default function SpecEditor({ doc, onChange }: Props) {
  const set = (patch: Partial<SpecDocument>) => onChange({ ...doc, ...patch });

  const updateCriterion = (i: number, value: string) => {
    const next = [...doc.acceptanceCriteria];
    next[i] = value;
    set({ acceptanceCriteria: next });
  };
  const addCriterion = () =>
    doc.acceptanceCriteria.length < 200 &&
    set({ acceptanceCriteria: [...doc.acceptanceCriteria, ""] });
  const removeCriterion = (i: number) =>
    set({ acceptanceCriteria: doc.acceptanceCriteria.filter((_, idx) => idx !== i) });

  const updateEndpoint = (id: string, patch: Partial<EndpointContract>) =>
    set({
      endpoints: doc.endpoints.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    });
  const addEndpoint = () =>
    doc.endpoints.length < 100 &&
    set({
      endpoints: [
        ...doc.endpoints,
        {
          id: uidify(),
          path: "",
          method: "GET",
          summary: "",
          inputs: [{ id: uidify(), name: "", type: "string", description: "" }],
          outputs: [{ id: uidify(), name: "", type: "string", description: "" }],
        },
      ],
    });
  const removeEndpoint = (id: string) =>
    set({ endpoints: doc.endpoints.filter((e) => e.id !== id) });

  const updateField = (
    epId: string,
    kind: "inputs" | "outputs",
    fieldId: string,
    patch: Partial<ApiField>
  ) =>
    set({
      endpoints: doc.endpoints.map((e) =>
        e.id === epId
          ? {
              ...e,
              [kind]: e[kind].map((f) =>
                f.id === fieldId ? { ...f, ...patch } : f
              ),
            }
          : e
      ),
    });

  const addField = (epId: string, kind: "inputs" | "outputs") =>
    set({
      endpoints: doc.endpoints.map((e) =>
        e.id === epId
          ? {
              ...e,
              [kind]: [
                ...e[kind],
                { id: uidify(), name: "", type: "string", description: "" },
              ],
            }
          : e
      ),
    });

  const removeField = (epId: string, kind: "inputs" | "outputs", fieldId: string) =>
    set({
      endpoints: doc.endpoints.map((e) =>
        e.id === epId
          ? { ...e, [kind]: e[kind].filter((f) => f.id !== fieldId) }
          : e
      ),
    });

  return (
    <div className="flex flex-col gap-6">
      {/* Overview section */}
      <section className="rounded-xl border border-slate-200 bg-white/70 p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-2 text-slate-700">
          <FileText className="h-4 w-4 text-emerald-600" />
          <h2 className="text-sm font-semibold uppercase tracking-wide">
            Product overview
          </h2>
        </div>
        <label className="mb-1 block text-xs font-medium text-slate-500">
          Title
        </label>
        <input
          value={doc.title}
          onChange={(e) => set({ title: e.target.value })}
          aria-label="Title"
          maxLength={500}
          placeholder="e.g. Notification Service v2"
          className="mb-4 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
        />
        <label className="mb-1 block text-xs font-medium text-slate-500">
          Goal
        </label>
        <textarea
          value={doc.goal}
          onChange={(e) => set({ goal: e.target.value })}
          rows={3}
          aria-label="Goal"
          placeholder="Describe what this product does and the outcome it drives..."
          className="mb-4 w-full resize-y rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
        />
        <label className="mb-1 block text-xs font-medium text-slate-500">
          Target audience
        </label>
        <input
          value={doc.audience}
          onChange={(e) => set({ audience: e.target.value })}
          aria-label="Target audience"
          placeholder="Who uses this — e.g. internal mobile teams"
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
        />
      </section>

      {/* Acceptance criteria */}
      <section className="rounded-xl border border-slate-200 bg-white/70 p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-700">
            <CheckIcon />
            <h2 className="text-sm font-semibold uppercase tracking-wide">
              Acceptance criteria
            </h2>
          </div>
          <button
            onClick={addCriterion}
            className="flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-medium text-emerald-700 transition hover:bg-emerald-100"
          >
            <Plus className="h-3.5 w-3.5" /> Add
          </button>
        </div>
        <ul className="flex flex-col gap-2">
          {doc.acceptanceCriteria.map((c, i) => (
            <li key={i} className="flex items-center gap-2">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-500">
                {i + 1}
              </span>
              <input
                value={c}
                onChange={(e) => updateCriterion(i, e.target.value)}
                aria-label={`Criterion ${i + 1}`}
                placeholder={`Criterion ${i + 1}...`}
                className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
              />
              <button
                onClick={() => removeCriterion(i)}
                className="rounded-md p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-500"
                aria-label="Remove criterion"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
          {doc.acceptanceCriteria.length === 0 && (
            <p className="text-sm text-slate-400">No criteria yet.</p>
          )}
        </ul>
      </section>

      {/* Endpoints */}
      <section className="rounded-xl border border-slate-200 bg-white/70 p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-700">
            <Code2 className="h-4 w-4 text-emerald-600" />
            <h2 className="text-sm font-semibold uppercase tracking-wide">
              API contracts
            </h2>
          </div>
          <button
            onClick={addEndpoint}
            className="flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-medium text-emerald-700 transition hover:bg-emerald-100"
          >
            <Plus className="h-3.5 w-3.5" /> Endpoint
          </button>
        </div>

        <div className="flex flex-col gap-4">
          {doc.endpoints.map((ep, idx) => (
            <EndpointCard
              key={ep.id}
              ep={ep}
              index={idx}
              onUpdate={(patch) => updateEndpoint(ep.id, patch)}
              onRemove={() => removeEndpoint(ep.id)}
              onFieldUpdate={(kind, fid, patch) =>
                updateField(ep.id, kind, fid, patch)
              }
              onFieldAdd={(kind) => addField(ep.id, kind)}
              onFieldRemove={(kind, fid) => removeField(ep.id, kind, fid)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

function CheckIcon() {
  return (
    <span className="flex h-4 w-4 items-center justify-center rounded-full border-2 border-emerald-500">
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
    </span>
  );
}

interface EndpointProps {
  ep: EndpointContract;
  index: number;
  onUpdate: (patch: Partial<EndpointContract>) => void;
  onRemove: () => void;
  onFieldUpdate: (
    kind: "inputs" | "outputs",
    fid: string,
    patch: Partial<ApiField>
  ) => void;
  onFieldAdd: (kind: "inputs" | "outputs") => void;
  onFieldRemove: (kind: "inputs" | "outputs", fid: string) => void;
}

const METHOD_STYLES: Record<string, string> = {
  GET: "bg-sky-100 text-sky-700 border-sky-200",
  POST: "bg-emerald-100 text-emerald-700 border-emerald-200",
  PUT: "bg-amber-100 text-amber-700 border-amber-200",
  PATCH: "bg-violet-100 text-violet-700 border-violet-200",
  DELETE: "bg-rose-100 text-rose-700 border-rose-200",
};

function EndpointCard({
  ep,
  index,
  onUpdate,
  onRemove,
  onFieldUpdate,
  onFieldAdd,
  onFieldRemove,
}: EndpointProps) {
  const ref = useRef<HTMLDetailsElement>(null);
  return (
    <details
      ref={ref}
      open={index === 0}
      className="group rounded-lg border border-slate-200 bg-white"
    >
      <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3">
        <GripVertical className="h-4 w-4 text-slate-300" />
        <span
          className={`rounded-md border px-2 py-0.5 text-xs font-bold ${
            METHOD_STYLES[ep.method] ?? "bg-slate-100 text-slate-600"
          }`}
        >
          {ep.method}
        </span>
        <span className="flex-1 truncate font-mono text-sm text-slate-700">
          {ep.path || `/unnamed-${index + 1}`}
        </span>
        {ep.summary && (
          <span className="hidden truncate text-xs text-slate-400 sm:block">
            {ep.summary}
          </span>
        )}
        <ChevronDown className="h-4 w-4 text-slate-400 transition group-open:rotate-180" />
      </summary>

      <div className="border-t border-slate-100 p-4">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <select
            aria-label="Endpoint method"
            value={ep.method}
            onChange={(e) =>
              onUpdate({ method: e.target.value as EndpointContract["method"] })
            }
            className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm text-slate-700 outline-none focus:border-emerald-400"
          >
            {["GET", "POST", "PUT", "PATCH", "DELETE"].map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
          <input
            value={ep.path}
            onChange={(e) => onUpdate({ path: e.target.value })}
            aria-label="Endpoint path"
            placeholder="/api/v1/resource"
            className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-mono text-sm text-slate-800 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
          />
          <button
            onClick={onRemove}
            className="rounded-md p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-500"
            aria-label="Remove endpoint"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
        <input
          value={ep.summary}
          onChange={(e) => onUpdate({ summary: e.target.value })}
          aria-label="Endpoint summary"
          placeholder="Short summary of what this endpoint does..."
          className="mb-4 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
        />

        <div className="grid gap-4 md:grid-cols-2">
          <FieldGroup
            title="Inputs"
            kind="inputs"
            fields={ep.inputs}
            onUpdate={onFieldUpdate}
            onAdd={onFieldAdd}
            onRemove={onFieldRemove}
          />
          <FieldGroup
            title="Outputs"
            kind="outputs"
            fields={ep.outputs}
            onUpdate={onFieldUpdate}
            onAdd={onFieldAdd}
            onRemove={onFieldRemove}
          />
        </div>
      </div>
    </details>
  );
}

interface FieldGroupProps {
  title: string;
  kind: "inputs" | "outputs";
  fields: ApiField[];
  onUpdate: (
    kind: "inputs" | "outputs",
    fid: string,
    patch: Partial<ApiField>
  ) => void;
  onAdd: (kind: "inputs" | "outputs") => void;
  onRemove: (kind: "inputs" | "outputs", fid: string) => void;
}

function FieldGroup({
  title,
  kind,
  fields,
  onUpdate,
  onAdd,
  onRemove,
}: FieldGroupProps) {
  return (
    <div className="rounded-lg border border-slate-100 bg-slate-50/60 p-3">
      <div className="mb-2 flex items-center justify-between">
        <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          {title}
        </h4>
        <button
          onClick={() => onAdd(kind)}
          className="rounded-md p-1 text-slate-400 transition hover:bg-emerald-50 hover:text-emerald-600"
          aria-label={`Add ${title.toLowerCase()} field`}
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="flex flex-col gap-2">
        {fields.map((f) => (
          <div key={f.id} className="rounded-md border border-slate-200 bg-white p-2">
            <div className="flex items-center gap-2">
              <input
                value={f.name}
                onChange={(e) => onUpdate(kind, f.id, { name: e.target.value })}
                aria-label="Field name"
                placeholder="fieldName"
                className="flex-1 rounded border border-slate-200 bg-white px-2 py-1 font-mono text-xs text-slate-800 outline-none focus:border-emerald-400"
              />
              <select
                aria-label="Field type"
                value={f.type}
                onChange={(e) =>
                  onUpdate(kind, f.id, { type: e.target.value as FieldType })
                }
                className="rounded border border-slate-200 bg-white px-1.5 py-1 text-xs text-slate-600 outline-none focus:border-emerald-400"
              >
                {FIELD_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <button
                onClick={() => onRemove(kind, f.id)}
                className="rounded p-0.5 text-slate-300 transition hover:text-rose-500"
                aria-label="Remove field"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
            <input
              value={f.description}
              onChange={(e) =>
                onUpdate(kind, f.id, { description: e.target.value })
              }
              aria-label="Field description"
              placeholder="What this field represents..."
              className="mt-1.5 w-full rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-600 outline-none focus:border-emerald-400"
            />
          </div>
        ))}
        {fields.length === 0 && (
          <p className="py-2 text-center text-xs text-slate-400">
            No {title.toLowerCase()} defined.
          </p>
        )}
      </div>
    </div>
  );
}
