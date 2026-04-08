import type { CstNodeInfo } from "../../../cst/CstNodeInfo.ts";
import { isInherited } from "../../../utils/extends.ts";
import { CstConstraintNode } from "../../constraint/CstConstraintNode.ts";
import type { CstConstraintNodeRoot } from "../../CstSpecialNode.ts";
import { CstIntermediateBehavior } from "../CstIntermediateBehavior.ts";
import type { CstIntermediateGroupBase } from "../CstIntermediateGroupBase.ts";
import { CstIntermediateItems } from "../CstIntermediateItems.ts";
import { CstIntermediateMetadata } from "../CstIntermediateMetadata.ts";
import type { CstIntermediateState } from "../CstIntermediateState.ts";
import { CstIntermediateStateImpl } from "../CstIntermediateStateImpl.ts";
import type { CstIntermediateType } from "../CstIntermediateType.ts";
import { CstIntermediateTypeImpl } from "../CstIntermediateTypeImpl.ts";
import { CstConstraintNodeType } from "./CstConstraintNodeType.ts";
import { CstNestedNodeType } from "./CstNestedNodeType.ts";

export class CstConstraintNodeRootType
  extends CstIntermediateTypeImpl<typeof CstConstraintNodeRoot> {
  override createMetadata(
    parent: CstIntermediateGroupBase<any>,
    info: typeof CstConstraintNodeRoot,
  ): CstConstraintRootMetadata {
    return new CstConstraintRootMetadata(parent, this, info);
  }

  override createIntermediateState(
    parentState: CstIntermediateState<any>,
    meta: CstConstraintRootMetadata,
  ): CstIntermediateState<CstConstraintNodeRoot<any>, typeof CstConstraintNodeRoot> {
    return new CstIntermediateStateImpl(parentState, meta, new CstIntermediateItems(meta));
  }
}

export class CstConstraintRootMetadata
  extends CstIntermediateMetadata<typeof CstConstraintNodeRoot> {
  override childBehavior<Child extends CstNodeInfo<any>>(
    type: CstIntermediateType<Child>,
    info: Child,
  ): CstIntermediateBehavior {
    const previous = super.childBehavior(type, info);
    return type instanceof CstConstraintNodeType
      ? previous
      : Object.assign(Object.assign(previous, CstConstraintBehavior.prototype), {
        [Base]: previous,
      });
  }
  override findChildType<Info extends CstNodeInfo<any>>(info: Info): CstIntermediateType<Info> {
    if (isInherited(info, CstConstraintNode)) {
      throw "TODO";
    } else {
      return CstNestedNodeType.Default as any;
    }
  }
}

const Base = Symbol();
abstract class CstConstraintBehavior extends CstIntermediateBehavior {
  [Base]: CstIntermediateBehavior;

  constructor(base: CstIntermediateBehavior) {
    super();
    this[Base] = base;
  }

  override childBehavior<Info extends CstNodeInfo<any>>(
    type: CstIntermediateType<Info>,
    info: Info,
  ): CstIntermediateBehavior {
    return type instanceof CstConstraintNodeType ? this[Base] : super.childBehavior(type, info);
  }

  override get defaultChildType(): CstIntermediateType<any> {
    return CstNestedNodeType.Default;
  }
}
