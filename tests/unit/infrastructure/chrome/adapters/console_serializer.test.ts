import { describe, test, expect } from 'vitest';
import { ConsoleSerializer } from '../../../../../src/infrastructure/chrome/adapters/console_serializer';

describe('ConsoleSerializer', () => {
  test('serializes primitives', () => {
    const res = ConsoleSerializer.serialize(['test', 42, true, null, undefined]);
    expect(res).toEqual([
      { type: 'string', value: 'test' },
      { type: 'number', value: 42 },
      { type: 'boolean', value: true },
      { type: 'null', value: 'null' },
      { type: 'undefined', value: 'undefined' },
    ]);
  });

  test('serializes bigint and symbol', () => {
    const sym = Symbol('foo');
    const big = BigInt(9007199254740991);
    const res = ConsoleSerializer.serialize([sym, big]);
    expect(res).toEqual([
      { type: 'symbol', value: 'Symbol(foo)' },
      { type: 'bigint', value: '9007199254740991n' },
    ]);
  });

  test('truncates strings over 16KB', () => {
    const long = 'a'.repeat(20000);
    const res = ConsoleSerializer.serialize([long]);
    expect(res[0]!.truncated).toBe(true);
    expect((res[0]!.value as string).length).toBe(16 * 1024 + 1); // +1 for ellipsis
    expect((res[0]!.value as string).endsWith('…')).toBe(true);
  });

  test('handles arrays and bounds them to 200 members', () => {
    const arr = new Array(300).fill(1);
    const res = ConsoleSerializer.serialize([arr]);
    expect(res[0]!.truncated).toBe(true);
    expect((res[0]!.value as any[]).length).toBe(200);
  });

  test('handles objects and handles getters that throw', () => {
    const obj = {
      good: 1,
      get bad() { throw new Error('Hostile!'); }
    };
    const res = ConsoleSerializer.serialize([obj]);
    expect(res[0]!.value).toEqual({
      good: 1,
      bad: '[Getter Threw: Hostile!]'
    });
  });

  test('handles cyclic references gracefully without throwing', () => {
    const obj: any = {};
    obj.self = obj;
    const res = ConsoleSerializer.serialize([obj]);
    expect(res[0]!.value).toEqual({
      self: '[Circular]'
    });
  });

  test('stops at depth 6', () => {
    const d1 = { d2: { d3: { d4: { d5: { d6: { d7: {} } } } } } };
    const res = ConsoleSerializer.serialize([d1]);
    expect(res[0]!.value).toEqual({
      d2: { d3: { d4: { d5: { d6: { d7: '[Max Depth Reached]' } } } } }
    });
  });
});
