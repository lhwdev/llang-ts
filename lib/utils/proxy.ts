function readonlyError(): never {
  throw new Error("this object is readonly");
}

export function variableWrapper<T extends object>(value: () => T, bind = true): T {
  if (!bind) {
    return new Proxy({}, {
      has: (_, p) => Reflect.has(value(), p),
      get: (_, p, receiver) => Reflect.get(value(), p, receiver),
      set: (_, p, newValue, receiver) => Reflect.set(value(), p, newValue, receiver),
      getOwnPropertyDescriptor: (_, p) => Reflect.getOwnPropertyDescriptor(value(), p),
      ownKeys: (_) => Reflect.ownKeys(value()),
      apply: (_, thisArg, argArray) => Reflect.apply(value() as any, thisArg, argArray),
      construct: (_, argArray, newTarget) => Reflect.construct(value() as any, argArray, newTarget),
      getPrototypeOf: (_) => Reflect.getPrototypeOf(value()),

      isExtensible: (_) => false,
      preventExtensions: (_) => true,
      defineProperty: () => readonlyError(),
      deleteProperty: () => readonlyError(),
      setPrototypeOf: () => readonlyError(),
    }) as T;
  } else {
    const proxied = new Proxy({}, {
      has: (_, p) => Reflect.has(value(), p),
      get: (_, p, receiver) => {
        const backing = value();
        const result = Reflect.get(backing, p, receiver);
        if (typeof result !== "function") return result;

        return {
          [p](this, ...args: any) {
            if (this === proxied) return result.apply(backing, args);
            else return result.apply(this, args);
          },
        }[p as any]; // by doing this, Function.name becomes [p]
      },
      set: (_, p, newValue, receiver) => Reflect.set(value(), p, newValue, receiver),
      getOwnPropertyDescriptor: (_, p) => Reflect.getOwnPropertyDescriptor(value(), p),
      ownKeys: (_) => Reflect.ownKeys(value()),
      apply: (_, thisArg, argArray) => Reflect.apply(value() as any, thisArg, argArray),
      construct: (_, argArray, newTarget) => Reflect.construct(value() as any, argArray, newTarget),
      getPrototypeOf: (_) => Reflect.getPrototypeOf(value()),

      isExtensible: (_) => false,
      preventExtensions: (_) => true,
      defineProperty: () => readonlyError(),
      deleteProperty: () => readonlyError(),
      setPrototypeOf: () => readonlyError(),
    }) as T;
    return proxied;
  }
}

function mergePrototypeChain(top: any, others: any[]): any {
  if (others.length == 0) return top as any;

  const original = Object.getPrototypeOf(top);
  let prototype;
  if (original) {
    prototype = mergePrototypeChain(original, others);
  } else {
    prototype = mergePrototypeChain(others[0], others.slice(1));
  }

  return new Proxy(top, {
    getPrototypeOf: (_) => prototype,
  }) as any;
}

export function mergeProxy<Base extends object, Other extends object>(
  base: Base,
  other: Other,
): Omit<Base, keyof Other> & Other {
  return mergePrototypeChain(other, [base]);
}

export function mergeRecursively<Base extends object, Other extends object>(
  base: Base,
  other: Other,
): Omit<Base, keyof Other> & Other {
  return new Proxy({}, {
    get(cache, p, receiver) {
      if (Object.hasOwn(cache, p)) return Reflect.get(cache, p, receiver);

      if (Object.hasOwn(base, p)) return Reflect.get(base, p, receiver);
      else if (Object.hasOwn(other, p)) return Reflect.get(base, p, receiver);
      else {
        let value;
        if (Reflect.has(base, p)) value = Reflect.get(base, p, receiver);
        else if (Reflect.has(other, p)) value = Reflect.get(other, p, receiver);
        else return undefined;

        if (typeof value === "function") {
          // TODO
        }

        Object.defineProperty(cache, p, { value });
        return value;
      }
    },
  }) as any;
}
