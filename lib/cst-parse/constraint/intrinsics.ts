import type { CstNodeConstructor } from "../../cst/CstNodeInfo.ts";
import { CstParseIntrinsicKey } from "../intermediate/CstParseIntrinsics.ts";
import { currentGroup } from "../intermediate/currentGroup.ts";
import type {
  CstConstraintNode,
  CstConstraintNodeInfo,
  CstConstraintNodeProps,
} from "./CstConstraintNode.ts";
import type { CstLazyNode } from "./CstLazyNode.ts";

/**
 * Inside ConstraintNode, `getContext().intrinsics[IntrinsicConstraintNode]` should return
 * {@link ConstraintIntrinsics}.
 */
export const ConstraintNodeIntrinsics = new CstParseIntrinsicKey<ConstraintIntrinsics>(
  "ConstraintNodeIntrinsics",
);

export interface ConstraintIntrinsics {
  constraintNodeItem<Node extends CstConstraintNode>(
    info: CstConstraintNodeInfo<Node>,
  ): CstLazyNode<Node>;
}

function constraintIntrinsics(): ConstraintIntrinsics {
  return currentGroup().intrinsics.intrinsic(ConstraintNodeIntrinsics);
}

export function constraintNodeItem<Node extends CstConstraintNode>(
  info: CstConstraintNodeInfo<Node>,
): CstLazyNode<Node> {
  return constraintIntrinsics().constraintNodeItem(info);
}

export function constraintNodeInfo<
  Info extends CstNodeConstructor<CstConstraintNode>,
  Props extends CstConstraintNodeProps,
>(
  nodeInfo: Info,
  constraint: Props,
): Info & { constraint: Props } {
  return class extends nodeInfo {
    static override name = `${nodeInfo.name}*`;
    static constraint = constraint;
  };
}
