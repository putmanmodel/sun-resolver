import { SemanticObject, SemanticObjectId } from "./types";

const semanticObjects: Record<SemanticObjectId, SemanticObject> = {
  TABLE: {
    id: "TABLE",
    label: "Table",
    description: "Stable surface-like furniture intended for supporting placed objects."
  },
  CHAIR: {
    id: "CHAIR",
    label: "Chair",
    description: "Single-occupant furniture intended for sitting."
  },
  LAMP: {
    id: "LAMP",
    label: "Lamp",
    description: "Lighting object intended to provide illumination."
  },
  SHELF: {
    id: "SHELF",
    label: "Shelf",
    description: "Storage surface attached to or near a structure."
  },
  COUNTER: {
    id: "COUNTER",
    label: "Counter",
    description: "Work or serving surface, often fixed in place."
  }
};

export function getSemanticObject(id: SemanticObjectId): SemanticObject {
  return semanticObjects[id];
}

export function listSemanticObjects(): SemanticObject[] {
  return Object.values(semanticObjects);
}
