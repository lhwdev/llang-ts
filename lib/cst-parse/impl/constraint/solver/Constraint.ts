/*
A[a a a] -> B[b b] -> C[c] -> D[d d]
lazy rep -> eager  -> nor  -> eager

- All constraint states can be declaratively described as: (node fn, offset, limit). Only thing that
  is not easily defined is, `limit`.
- limit should be defined by its own; not relying on following constraints; not easy to define so.
- If not sufficiently defined, some limits such as 'lazy repetition'(least repeated) cannot be
  defined.

resolution for heading example:
- A.limit = 0, (previous) => previous + 1; resolveA(limit) = repeat(limit) { fn() }
- B.limit = 0, (previous) => previous - 1; resolveB(limit) = if(limit == 0) {c = repeatMax(fn)} else repeat(c+limit){fn()}
Steps: constraints.forEach(c => c.resolve()) 끝?

*/

import type { CstIntermediateGroup } from "../../../intermediate/CstIntermediateGroup.ts";

export abstract class Constraint {
  abstract createState(): ConstraintState;
}

export abstract class ConstraintState {
  abstract resolve(parent: CstIntermediateGroup<any>): void;
}
