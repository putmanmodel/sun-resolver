import { lookupAffordance } from "./affordances";
import { getSemanticObject } from "./registry";
import { RESOLUTION_POLICY, resolveSemanticIdentity } from "./resolver";
import { PerceptualInput, ResolutionCandidate, ResolutionProvenance } from "./types";

interface DemoCase {
  name: string;
  input: PerceptualInput;
}

const demoCases: DemoCase[] = [
  {
    name: "1. Clean convergence",
    input: {
      route: "mesh_tag",
      signal: "wood_table_mesh"
    }
  },
  {
    name: "2. Different perceptual route, same identity",
    input: {
      route: "spatial_relation",
      signal: "horizontal_surface"
    }
  },
  {
    name: "3. Straightforward alternate object",
    input: {
      route: "object_classifier",
      signal: "chair"
    }
  },
  {
    name: "4. Ambiguous case",
    input: {
      route: "relation_probe",
      signal: "table_or_shelf"
    }
  },
  {
    name: "5. Optional extra route for the same semantic layer",
    input: {
      route: "mesh_tag",
      signal: "desk_lamp_mesh"
    }
  }
];

function printDivider(): void {
  console.log("-".repeat(72));
}

function formatCandidateSummary(resultCandidates: ResolutionCandidate[]): string[] {
  return resultCandidates.map((candidate) => {
    const object = getSemanticObject(candidate.semanticId);
    return `${candidate.semanticId} (${object.label}) @ ${candidate.confidence.toFixed(2)} :: ${candidate.rationale}`;
  });
}

function formatProvenance(provenance: ResolutionProvenance[]): string[] {
  return provenance.map(
    (entry) =>
      `${entry.ruleId} | route=${entry.route} | signal=${entry.signal} | note=${entry.note}`
  );
}

function printCaseLine(label: string, value: unknown): void {
  console.log(`${label}:`, value);
}

console.log("S.U.N. Resolver v0.1 demo");
printCaseLine("resolution policy", RESOLUTION_POLICY);

for (const demoCase of demoCases) {
  const resolution = resolveSemanticIdentity(demoCase.input);
  const affordances = lookupAffordance(resolution);

  printDivider();
  console.log(demoCase.name);
  printCaseLine("raw input", JSON.stringify(demoCase.input));
  printCaseLine("candidate semantic IDs", formatCandidateSummary(resolution.candidates));
  printCaseLine("status", resolution.status);
  printCaseLine("confidence", resolution.confidence.toFixed(2));
  printCaseLine("resolution reason", resolution.resolutionReason);
  printCaseLine("provenance", formatProvenance(resolution.provenance));
  printCaseLine("escalation type", resolution.escalationType);
  printCaseLine("affordance result", affordances);
  printCaseLine("fallback / next action", resolution.nextAction);
}

printDivider();
