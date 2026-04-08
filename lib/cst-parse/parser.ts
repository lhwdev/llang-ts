import { yellow } from "../utils/ansi.ts";
import type { CstNode } from "../cst/CstNode.ts";
import type { CstNodeInfo } from "../cst/CstNodeInfo.ts";
import { CstParserSymbol } from "./inlineNode.ts";
import {
  currentGroup,
  intrinsicBeginGroup,
  intrinsicEndGroup,
} from "./intermediate/currentGroup.ts";

abstract class CstParserClass<Node extends CstNode, Fn extends (...args: any[]) => any> {
  get [CstParserSymbol](): true {
    return true;
  }

  abstract readonly info: CstNodeInfo<Node>;

  abstract readonly invoke: Fn;
}

export const CstParser = CstParserClass;
export type CstParser<Node extends CstNode, Fn extends (...args: any) => any> =
  & CstParserClass<Node, Fn>
  & Fn;

export interface ParserOptions {
  name?: string;
}

export function rawParserInit(
  info: CstNodeInfo<any>,
  impl: (...args: any) => any,
  options: ParserOptions = {},
) {
  function parserName(option: string | undefined, info: CstNodeInfo<any>): string {
    const extractName = () => {
      const name = info.name;
      if (!name.length) return "";
      return name[0].toLowerCase() + name.slice(1);
    };
    return yellow(option ?? extractName());
  }

  Object.defineProperty(impl, "name", { value: parserName(options.name, info) });
}

export function parser<Params extends any[], Node extends CstNode>(
  info: CstNodeInfo<Node>,
  impl: (...args: Params) => Node,
  options?: ParserOptions,
): CstParser<Node, ((...args: Params) => Node)> {
  rawParserInit(info, impl, options);
  const invoke = (...args: Params): Node => {
    const parent = currentGroup();
    const child = parent.beginChild(info);
    intrinsicBeginGroup(child);
    try {
      child.hintParserArguments(args);
      const skip = child.skipCurrent();
      if (skip) return skip;

      const node = impl(...args);
      return child.end(node);
    } catch (e) {
      const result = child.endWithError(e);
      if (!result) throw e;
      return result;
    } finally {
      intrinsicEndGroup(parent);
    }
  };
  const parser = new class extends CstParser<Node, ((...args: Params) => Node)> {
    override info = info;
    override get invoke(): (...args: Params) => Node {
      return this as any;
    }
  }();
  return Object.setPrototypeOf(Object.assign(invoke, parser), Object.getPrototypeOf(parser));
}

export function nullableParser<Params extends any[], Node extends CstNode>(
  info: CstNodeInfo<Node>,
  impl: (...args: Params) => Node | null,
  options?: ParserOptions,
): CstParser<Node, ((...args: Params) => Node | null)> {
  rawParserInit(info, impl, options);
  const invoke = (...args: Params): Node | null => {
    const parent = currentGroup();
    const child = parent.beginChild(info);
    intrinsicBeginGroup(child);
    try {
      child.hintParserArguments(args);
      const skip = child.skipCurrent();
      if (skip) return skip;

      child.intrinsics.markNullable();
      const node = impl(...args);
      if (node) {
        return child.end(node);
      } else {
        return child.endWithError(null);
      }
    } catch (e) {
      const result = child.endWithError(e);
      if (!result) throw e;
      return result;
    } finally {
      intrinsicEndGroup(parent);
    }
  };
  const parser = new class extends CstParser<Node, ((...args: Params) => Node | null)> {
    override info = info;
    override get invoke(): (...args: Params) => Node | null {
      return this as any;
    }
  }();
  return Object.setPrototypeOf(Object.assign(invoke, parser), Object.getPrototypeOf(parser));
}
