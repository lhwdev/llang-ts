import type { CstConstraintNodeInfo } from "../../constraint/CstConstraintNode.ts";
import { CstIntermediateTypeImpl } from "../CstIntermediateTypeImpl.ts";

export class CstConstraintNodeType<out Info extends CstConstraintNodeInfo<any>>
  extends CstIntermediateTypeImpl<Info> {}
