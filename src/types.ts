export type SemanticObjectId = "TABLE" | "CHAIR" | "LAMP" | "SHELF" | "COUNTER";
export type ResolvedSemanticId = SemanticObjectId | "UNRESOLVED";

export type ResolverStatus =
  | "RESOLVED"
  | "AMBIGUOUS_DEFER"
  | "NEEDS_MORE_EVIDENCE"
  | "SAFE_FALLBACK";

export type EscalationType =
  | "NONE"
  | "REQUEST_ADDITIONAL_CUE"
  | "REQUEST_USER_CLARIFICATION"
  | "DEFER_COMMITMENT"
  | "SAFE_FALLBACK_ONLY";

export type ResolutionReason =
  | "CLEAR_SINGLE_MATCH"
  | "MULTIPLE_PLAUSIBLE_CANDIDATES"
  | "WEAK_EVIDENCE"
  | "NO_MATCHING_RULE";

export interface PerceptualInput {
  route: string;
  signal: string;
  observedAttributes?: string[];
}

export interface SemanticObject {
  id: SemanticObjectId;
  label: string;
  description: string;
}

export interface ResolutionCandidate {
  semanticId: SemanticObjectId;
  confidence: number;
  rationale: string;
}

export interface ResolutionProvenance {
  route: string;
  signal: string;
  ruleId: string;
  note: string;
}

export interface ResolutionResult {
  input: PerceptualInput;
  candidates: ResolutionCandidate[];
  status: ResolverStatus;
  confidence: number;
  chosenSemanticId?: SemanticObjectId;
  resolutionReason: ResolutionReason;
  provenance: ResolutionProvenance[];
  escalationType: EscalationType;
  nextAction: string;
}

export interface Affordance {
  semanticId: ResolvedSemanticId | null;
  candidateSemanticIds?: SemanticObjectId[];
  action: string;
  safetyMode: "FULL" | "LIMITED";
  reason: string;
}
