import { Affordance, ResolutionResult, SemanticObjectId } from "./types";

const affordanceMap: Record<SemanticObjectId, string[]> = {
  TABLE: ["place_object"],
  CHAIR: ["sit"],
  LAMP: ["switch_on"],
  SHELF: ["store_object"],
  COUNTER: ["place_object"]
};

export function lookupAffordance(result: ResolutionResult): Affordance[] {
  if (result.status !== "RESOLVED" || !result.chosenSemanticId) {
    return [
      {
        semanticId: "UNRESOLVED",
        candidateSemanticIds: result.candidates.map((candidate) => candidate.semanticId),
        action: "conservative_observe_only",
        safetyMode: "LIMITED",
        reason:
          "Resolution is not sufficient for full behavior selection. Keep action limited without committing to a single semantic object."
      }
    ];
  }

  return affordanceMap[result.chosenSemanticId].map((action) => ({
    semanticId: result.chosenSemanticId!,
    action,
    safetyMode: "FULL",
    reason: "Behavior selected from semantic identity after sufficient resolution."
  }));
}
