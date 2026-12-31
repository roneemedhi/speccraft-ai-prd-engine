import type { SpecDocument } from "./types";
import { sanitizeDoc } from "./logic.js";

const KEY = "speccraft:doc:v1";

export const emptyDoc: SpecDocument = {
  title: "",
  goal: "",
  audience: "",
  acceptanceCriteria: [""],
  endpoints: [
    {
      id: "ep-1",
      path: "",
      method: "GET",
      summary: "",
      inputs: [{ id: "in-1", name: "", type: "string", description: "" }],
      outputs: [{ id: "out-1", name: "", type: "string", description: "" }],
    },
  ],
};

export function loadDoc(): SpecDocument {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return structuredClone(emptyDoc);
    return sanitizeDoc(JSON.parse(raw));
  } catch {
    return structuredClone(emptyDoc);
  }
}

export function saveDoc(doc: SpecDocument): void {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(sanitizeDoc(doc)));
  } catch {
    // storage full or unavailable; ignore for prototype
  }
}

export function resetDoc(): SpecDocument {
  sessionStorage.removeItem(KEY);
  return structuredClone(emptyDoc);
}
