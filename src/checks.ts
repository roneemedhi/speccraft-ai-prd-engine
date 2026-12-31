import type { SpecDocument, CheckResult, CheckStatus } from "./types";
import { clampPercent, sanitizeDoc } from "./logic.js";

function isFilled(v: string | undefined): boolean {
  return !!v && v.trim().length > 0;
}

/**
 * Runs automated readiness checks over the spec document and returns
 * a matrix of status cards. Each check maps to a concrete developer
 * readiness signal (structure, contracts, edge-case coverage).
 */
export function runChecks(input: SpecDocument): CheckResult[] {
  const doc = sanitizeDoc(input);
  const results: CheckResult[] = [];

  // 1. Title presence
  results.push({
    id: "title",
    label: "Product title defined",
    detail: isFilled(doc.title)
      ? "Title gives the spec a referenceable identity."
      : "A title is required so engineers can reference this spec.",
    status: isFilled(doc.title) ? "pass" : "fail",
  });

  // 2. Goal clarity (length heuristic)
  const goalWords = doc.goal.trim().split(/\s+/).filter(Boolean).length;
  results.push({
    id: "goal",
    label: "Goal statement clarity",
    detail:
      goalWords >= 15
        ? "Goal is descriptive enough to anchor scope decisions."
        : goalWords > 0
        ? "Goal is thin — aim for 15+ words covering intent and outcome."
        : "Define a goal so the build direction is unambiguous.",
    status: goalWords >= 15 ? "pass" : goalWords > 0 ? "warn" : "fail",
  });

  // 3. Audience defined
  results.push({
    id: "audience",
    label: "Target audience identified",
    detail: isFilled(doc.audience)
      ? "Audience is named, informing UX and API ergonomics."
      : "Identify who consumes this to guide contract design.",
    status: isFilled(doc.audience) ? "pass" : "warn",
  });

  // 4. Acceptance criteria count
  const criteria = doc.acceptanceCriteria.filter(isFilled);
  results.push({
    id: "criteria",
    label: "Acceptance criteria coverage",
    detail:
      criteria.length >= 3
        ? `${criteria.length} criteria — sufficient test surface.`
        : criteria.length > 0
        ? `Only ${criteria.length} criteria — add more to cover edge cases.`
        : "No acceptance criteria — engineers cannot verify 'done'.",
    status: criteria.length >= 3 ? "pass" : criteria.length > 0 ? "warn" : "fail",
  });

  // 5. Endpoint count
  const eps = doc.endpoints.filter((e) => isFilled(e.path));
  results.push({
    id: "endpoints",
    label: "API surface defined",
    detail:
      eps.length > 0
        ? `${eps.length} endpoint${eps.length > 1 ? "s" : ""} with a path.`
        : "No endpoints with a path defined — the API surface is empty.",
    status: eps.length > 0 ? "pass" : "fail",
  });

  // 6. Each endpoint: summary, inputs, outputs
  let missingSummaries = 0;
  let missingInputs = 0;
  let missingOutputs = 0;
  let incompleteFields = 0;

  for (const ep of doc.endpoints) {
    if (!isFilled(ep.path)) continue; // skip empty endpoints
    if (!isFilled(ep.summary)) missingSummaries++;
    if (ep.inputs.length === 0 || ep.inputs.every((f) => !isFilled(f.name)))
      missingInputs++;
    if (ep.outputs.length === 0 || ep.outputs.every((f) => !isFilled(f.name)))
      missingOutputs++;
    for (const f of [...ep.inputs, ...ep.outputs]) {
      if (isFilled(f.name) && !isFilled(f.description)) incompleteFields++;
    }
  }

  results.push({
    id: "ep-summary",
    label: "Endpoint summaries",
    detail:
      missingSummaries === 0
        ? "All endpoints have a summary."
        : `${missingSummaries} endpoint(s) missing a summary.`,
    status: missingSummaries === 0 ? "pass" : missingSummaries < eps.length ? "warn" : "fail",
  });

  results.push({
    id: "ep-inputs",
    label: "Input contracts",
    detail:
      missingInputs === 0
        ? "Every endpoint declares at least one input field."
        : `${missingInputs} endpoint(s) have no named input field.`,
    status: missingInputs === 0 ? "pass" : missingInputs < eps.length ? "warn" : "fail",
  });

  results.push({
    id: "ep-outputs",
    label: "Output contracts",
    detail:
      missingOutputs === 0
        ? "Every endpoint declares at least one output field."
        : `${missingOutputs} endpoint(s) have no named output field.`,
    status: missingOutputs === 0 ? "pass" : missingOutputs < eps.length ? "warn" : "fail",
  });

  results.push({
    id: "field-docs",
    label: "Field documentation",
    detail:
      incompleteFields === 0
        ? "All named fields carry a description."
        : `${incompleteFields} named field(s) lack a description.`,
    status: incompleteFields === 0 ? "pass" : incompleteFields <= 2 ? "warn" : "fail",
  });

  // Overall readiness score
  return results;
}

export function score(results: CheckResult[]): number {
  if (!Array.isArray(results) || results.length === 0) return 0;
  const weights: Record<CheckStatus, number> = { pass: 1, warn: 0.5, fail: 0 };
  const total = results.reduce((acc, r) => acc + (weights[r?.status] ?? 0), 0);
  return clampPercent((total / results.length) * 100);
}

export function readinessBand(rawScore: number): {
  label: string;
  tone: CheckStatus;
} {
  const scoreVal = clampPercent(rawScore);
  if (scoreVal >= 85) return { label: "Build ready", tone: "pass" };
  if (scoreVal >= 60) return { label: "Nearly ready", tone: "warn" };
  if (scoreVal >= 35) return { label: "Needs work", tone: "warn" };
  return { label: "Draft stage", tone: "fail" };
}
