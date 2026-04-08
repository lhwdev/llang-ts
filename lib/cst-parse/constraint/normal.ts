import type { CstNode } from "../../cst/CstNode.ts";
import {
  CstConstraintNode,
  type CstConstraintNodeInfo,
  CstConstraintNodeProps,
} from "./CstConstraintNode.ts";

export class CstNormalNode<Node> extends CstConstraintNode {
  declare private $special_constraint_noConstraint: void;

  constructor(readonly value: Node) {
    super();
  }
}

export class CstNormalNodeProps<Node extends CstNode> extends CstConstraintNodeProps {
  constructor(readonly node: () => Node | null) {
    super();
  }
}

export type CstNormalNodeInfo<Node extends CstNode> = CstConstraintNodeInfo<
  CstNormalNode<Node>,
  CstNormalNodeProps<Node>
>;
