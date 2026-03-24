# sun-resolver

`sun-resolver` is a small deterministic TypeScript demo for one narrow claim:

semantic object identity should remain separate from raw perceptual representation, and multiple perceptual routes should be able to converge on the same semantic object identity when evidence is sufficient.

It keeps the boundary explicit:

`perceptual input -> semantic resolution -> affordance lookup / behavior selection`

When evidence is weak or ambiguous, the resolver does not fake certainty. It surfaces candidate semantic IDs, confidence, provenance, and a conservative next action such as requesting another cue, requesting clarification, deferring commitment, or falling back to limited behavior.

## Related paper

This repo is aligned with the companion paper:

- **Spatial Unified Network for Cross-Environment Semantic Reuse**  
  [DOI: `10.5281/zenodo.18970577`](https://zenodo.org/records/18970577)

The paper defines the architectural claim; this repo keeps that claim narrow and inspectable as a small deterministic demo.


## v0.1 scope

- tiny semantic registry
- a few semantic objects: `TABLE`, `CHAIR`, `LAMP`
- deterministic resolver rules for heterogeneous perceptual routes
- confidence and provenance on each resolution
- affordance lookup from semantic identity
- explicit ambiguity handling
- typed escalation states
- conservative fallback behavior for unresolved cases
- small CLI demo with inspectable outputs

## Folder structure

```text
src/
  types.ts
  registry.ts
  resolver.ts
  affordances.ts
  demo.ts
package.json
tsconfig.json
README.md
```

## Run

```bash
npm run build
npm run demo
```

## Demo cases

1. `wood_table_mesh -> TABLE -> place_object`
2. `horizontal_surface -> TABLE -> place_object`
3. `object_classifier:chair -> CHAIR -> sit`
4. ambiguous input yielding `TABLE | SHELF`, with status `NEEDS_MORE_EVIDENCE`
5. optional extra route `desk_lamp_mesh -> LAMP -> switch_on`

Unresolved cases remain unresolved in the outputs. Limited behavior is attached to an explicit conservative state rather than to a falsely committed semantic object.

## Non-goals

- not a full perception system
- not a full robotics pipeline
- not a complete ontology
- not a universal semantics engine
- not proof of sim-to-real transfer
- not a giant architecture framework

## Contact

- Email: putmanmodel@pm.me
- GitHub: `putmanmodel`
- X / Twitter: `@putmanmodel`
- Reddit: `@putmanmodel`
- BlueSky: `@putmanmodel.bsky.social`
