import { detailedError } from "../../../common/error.ts";
import { CstNode } from "../../../cst/CstNode.ts";
import type { CstNodeInfo } from "../../../cst/CstNodeInfo.ts";
import type { Token } from "../../../token/Token.ts";
import { fmt } from "../../../utils/format.ts";
import { CstIntermediateItems } from "../CstIntermediateItems.ts";
import type { CstIntermediateState } from "../CstIntermediateState.ts";
import { CstIntermediateStateImpl } from "../CstIntermediateStateImpl.ts";
import { CstIntermediateTypeImpl } from "../CstIntermediateTypeImpl.ts";

export class CstNestedNodeType<out Info extends CstNodeInfo<any>>
  extends CstIntermediateTypeImpl<Info> {
  static Default = new CstNestedNodeType(CstNode);

  override createIntermediateState(
    parentState: CstIntermediateState<any>,
    meta: this["MetadataType"],
  ): CstIntermediateNestedState<Info> {
    return new CstIntermediateNestedState(parentState, meta, new CstIntermediateItems(meta));
  }
}

class CstIntermediateNestedState<Info extends CstNodeInfo<any>>
  extends CstIntermediateStateImpl<InstanceType<Info>, Info> {
  override reportToken(token: Token): void {
    throw detailedError`
      Cannot parse token inside nested node of constraint node. To parse code in 'normal mode', \\
      wrap with ${fmt.code`scope.node(() => ...)`}.
      - ${fmt.brightYellow`token`}: ${token}
      - ${fmt.brightYellow`wrong example`}: ${fmt.code`constraintNode((scope) => myNode())`}
      - ${fmt.brightYellow`right example`}: ${fmt
      .code`constraintNode((scope) => scope.node(() => myNode()))`}
    `;
  }
}
