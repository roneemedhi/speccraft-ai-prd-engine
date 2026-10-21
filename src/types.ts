export type FieldType = "string" | "number" | "boolean" | "object" | "array";

export interface ApiField {
  id: string;
  name: string;
  type: FieldType;
  description: string;
}

export interface EndpointContract {
  id: string;
  path: string;
  method: "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
  summary: string;
  inputs: ApiField[];
  outputs: ApiField[];
}

export interface SpecDocument {
  title: string;
  goal: string;
  audience: string;
  acceptanceCriteria: string[];
  endpoints: EndpointContract[];
}

export type CheckStatus = "pass" | "warn" | "fail";

export interface CheckResult {
  id: string;
  label: string;
  detail: string;
  status: CheckStatus;
}
