import {
  EscalationType,
  PerceptualInput,
  ResolutionCandidate,
  ResolutionProvenance,
  ResolutionReason,
  ResolutionResult
} from "./types";

interface ResolutionRule {
  id: string;
  match: (input: PerceptualInput) => boolean;
  candidates: ResolutionCandidate[];
  note: string;
}

const rules: ResolutionRule[] = [
  {
    id: "mesh.wood-table",
    match: (input) => input.route === "mesh_tag" && input.signal === "wood_table_mesh",
    candidates: [
      {
        semanticId: "TABLE",
        confidence: 0.96,
        rationale: "Mesh tag strongly indicates a table-shaped support surface."
      }
    ],
    note: "Direct mesh-derived cue."
  },
  {
    id: "geometry.horizontal-surface",
    match: (input) => input.route === "spatial_relation" && input.signal === "horizontal_surface",
    candidates: [
      {
        semanticId: "TABLE",
        confidence: 0.82,
        rationale: "Horizontal support surfaces often resolve to TABLE in this narrow demo."
      }
    ],
    note: "Geometry-derived cue."
  },
  {
    id: "mesh.desk-lamp",
    match: (input) => input.route === "mesh_tag" && input.signal === "desk_lamp_mesh",
    candidates: [
      {
        semanticId: "LAMP",
        confidence: 0.95,
        rationale: "Mesh tag strongly indicates a lamp intended for illumination."
      }
    ],
    note: "Direct mesh-derived cue."
  },
  {
    id: "classifier.chair",
    match: (input) => input.route === "object_classifier" && input.signal === "chair",
    candidates: [
      {
        semanticId: "CHAIR",
        confidence: 0.93,
        rationale: "Classifier directly indicates chair."
      }
    ],
    note: "Classifier-derived cue."
  },
  {
    id: "classifier.lamp",
    match: (input) => input.route === "object_classifier" && input.signal === "lamp",
    candidates: [
      {
        semanticId: "LAMP",
        confidence: 0.93,
        rationale: "Classifier directly indicates lamp."
      }
    ],
    note: "Classifier-derived cue."
  },
  {
    id: "ambiguous.surface-storage",
    match: (input) =>
      input.route === "relation_probe" &&
      (input.signal === "surface_with_storage_context" || input.signal === "table_or_shelf"),
    candidates: [
      {
        semanticId: "TABLE",
        confidence: 0.52,
        rationale: "Cue is compatible with a table-like surface."
      },
      {
        semanticId: "SHELF",
        confidence: 0.48,
        rationale: "Cue is also compatible with a shelf-like storage surface."
      }
    ],
    note: "Surface/storage relation is underdetermined."
  },
  {
    id: "ambiguous.surface-workspace",
    match: (input) =>
      input.route === "relation_probe" &&
      (input.signal === "workspace_surface" || input.signal === "table_or_counter"),
    candidates: [
      {
        semanticId: "TABLE",
        confidence: 0.51,
        rationale: "Cue is compatible with a movable table."
      },
      {
        semanticId: "COUNTER",
        confidence: 0.49,
        rationale: "Cue is also compatible with a fixed counter."
      }
    ],
    note: "Workspace surface cue is underdetermined."
  }
];

export const RESOLUTION_POLICY = {
  resolvedMinConfidence: 0.8,
  ambiguousMinConfidence: 0.6,
  closeCompetitionGap: 0.12
} as const;

function buildProvenance(input: PerceptualInput, rule: ResolutionRule): ResolutionProvenance[] {
  return [
    {
      route: input.route,
      signal: input.signal,
      ruleId: rule.id,
      note: rule.note
    }
  ];
}

function buildResult(
  input: PerceptualInput,
  candidates: ResolutionCandidate[],
  status: ResolutionResult["status"],
  confidence: number,
  provenance: ResolutionProvenance[],
  resolutionReason: ResolutionReason,
  escalationType: EscalationType,
  nextAction: string,
  chosenSemanticId?: ResolutionResult["chosenSemanticId"]
): ResolutionResult {
  return {
    input,
    candidates,
    status,
    confidence,
    chosenSemanticId,
    resolutionReason,
    provenance,
    escalationType,
    nextAction
  };
}

export function resolveSemanticIdentity(input: PerceptualInput): ResolutionResult {
  const rule = rules.find((candidateRule) => candidateRule.match(input));

  if (!rule) {
    return buildResult(
      input,
      [],
      "SAFE_FALLBACK",
      0,
      [
        {
          route: input.route,
          signal: input.signal,
          ruleId: "no-match",
          note: "No deterministic rule matched this perceptual input."
        }
      ],
      "NO_MATCHING_RULE",
      "SAFE_FALLBACK_ONLY",
      "Defer commitment and continue observation with conservative behavior only."
    );
  }

  const rankedCandidates = [...rule.candidates].sort((left, right) => right.confidence - left.confidence);
  const topCandidate = rankedCandidates[0];
  const secondCandidate = rankedCandidates[1];
  const confidenceGap = secondCandidate ? topCandidate.confidence - secondCandidate.confidence : topCandidate.confidence;
  const provenance = buildProvenance(input, rule);
  const hasCompetition = rankedCandidates.length > 1;
  const hasWeakEvidence = topCandidate.confidence < RESOLUTION_POLICY.ambiguousMinConfidence;
  const hasCloseCompetition =
    hasCompetition && confidenceGap < RESOLUTION_POLICY.closeCompetitionGap;

  if (!hasCompetition && topCandidate.confidence >= RESOLUTION_POLICY.resolvedMinConfidence) {
    return buildResult(
      input,
      rankedCandidates,
      "RESOLVED",
      topCandidate.confidence,
      provenance,
      "CLEAR_SINGLE_MATCH",
      "NONE",
      "Use full affordance lookup from the resolved semantic identity.",
      topCandidate.semanticId
    );
  }

  if (hasCompetition && hasCloseCompetition) {
    return buildResult(
      input,
      rankedCandidates,
      "NEEDS_MORE_EVIDENCE",
      topCandidate.confidence,
      provenance,
      "MULTIPLE_PLAUSIBLE_CANDIDATES",
      "REQUEST_ADDITIONAL_CUE",
      "Request another cue, clarification, or relation check before selecting behavior."
    );
  }

  if (hasWeakEvidence) {
    return buildResult(
      input,
      rankedCandidates,
      "SAFE_FALLBACK",
      topCandidate.confidence,
      provenance,
      "WEAK_EVIDENCE",
      "SAFE_FALLBACK_ONLY",
      "Keep behavior in limited fallback mode until stronger evidence is available."
    );
  }

  return buildResult(
    input,
    rankedCandidates,
    "AMBIGUOUS_DEFER",
    topCandidate.confidence,
    provenance,
    hasCompetition ? "MULTIPLE_PLAUSIBLE_CANDIDATES" : "WEAK_EVIDENCE",
    hasCompetition ? "DEFER_COMMITMENT" : "REQUEST_USER_CLARIFICATION",
    hasCompetition
      ? "Hold multiple semantic candidates in view and defer commitment."
      : "Request clarification before selecting a full semantic affordance."
  );
}
