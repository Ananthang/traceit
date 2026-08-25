import type { SerializedArgument } from '../../../domain/evidence/events/model';

const MAX_DEPTH = 6;
const MAX_MEMBERS = 200;
const MAX_STRING_LENGTH = 16 * 1024; // 16 KiB
const MAX_EVENT_BYTES = 256 * 1024; // 256 KiB event bound (AC-1.9.2)

const SENSITIVE_KEY_PATTERN = /(?:auth|token|secret|password|credential|apiKey|api_key|cookie|csrf|xsrf|bearer|private_key|privateKey)/i;

function isSensitiveKey(key: string): boolean {
  return SENSITIVE_KEY_PATTERN.test(key);
}

interface SerializationContext {
  accumulatedBytes: number;
  seen: WeakSet<any>;
}

export class ConsoleSerializer {
  static serialize(args: any[]): SerializedArgument[] {
    const ctx: SerializationContext = {
      accumulatedBytes: 0,
      seen: new WeakSet()
    };
    return args.map(arg => this.serializeValue(arg, 0, ctx));
  }

  private static serializeValue(val: any, depth: number, ctx: SerializationContext): SerializedArgument {
    if (ctx.accumulatedBytes >= MAX_EVENT_BYTES) {
      return { type: 'object', value: '[Event Size Bound Exceeded (256 KiB)]', truncated: true };
    }

    if (val === null) {
      ctx.accumulatedBytes += 4;
      return { type: 'null', value: 'null' };
    }
    if (val === undefined) {
      ctx.accumulatedBytes += 9;
      return { type: 'undefined', value: 'undefined' };
    }

    const type = typeof val;

    if (type === 'string') {
      const truncated = val.length > MAX_STRING_LENGTH;
      const effectiveStr = truncated ? val.substring(0, MAX_STRING_LENGTH) + '…' : val;
      ctx.accumulatedBytes += effectiveStr.length;
      return { 
        type: 'string', 
        value: effectiveStr,
        ...(truncated && { truncated })
      };
    }

    if (type === 'number' || type === 'boolean') {
      ctx.accumulatedBytes += 8;
      return { type, value: val };
    }

    if (type === 'bigint') {
      const str = val.toString() + 'n';
      ctx.accumulatedBytes += str.length;
      return { type: 'bigint', value: str };
    }

    if (type === 'symbol') {
      const str = val.toString();
      ctx.accumulatedBytes += str.length;
      return { type: 'symbol', value: str };
    }

    if (type === 'function') {
      const str = val.name ? `function ${val.name}()` : 'function()';
      ctx.accumulatedBytes += str.length;
      return { type: 'function', value: str };
    }

    // Must be object from here
    if (ctx.seen.has(val)) {
      ctx.accumulatedBytes += 10;
      return { type: 'object', value: '[Circular]', truncated: true };
    }

    if (depth >= MAX_DEPTH) {
      ctx.accumulatedBytes += 20;
      return { type: 'object', value: '[Max Depth Reached]', truncated: true };
    }

    try {
      ctx.seen.add(val);
    } catch(e) {
       ctx.accumulatedBytes += 16;
       return { type: 'object', value: '[Hostile Proxy]', truncated: true };
    }

    try {
      if (val instanceof Error || Object.prototype.toString.call(val) === '[object Error]') {
        const errorVal = { name: val.name, message: val.message, stack: val.stack };
        ctx.accumulatedBytes += (val.name?.length || 0) + (val.message?.length || 0) + (val.stack?.length || 0) + 20;
        return { 
          type: 'object', 
          value: errorVal
        };
      }

      if (Array.isArray(val)) {
        let truncated = val.length > MAX_MEMBERS;
        const items = [];
        const slice = val.slice(0, MAX_MEMBERS);
        for (const item of slice) {
          if (ctx.accumulatedBytes >= MAX_EVENT_BYTES) {
            truncated = true;
            break;
          }
          const itemRes = this.serializeValue(item, depth + 1, ctx);
          if (itemRes.truncated) truncated = true;
          items.push(itemRes.value);
        }
        return { type: 'object', value: items, ...(truncated && { truncated }) };
      }

      if (val instanceof Set || Object.prototype.toString.call(val) === '[object Set]') {
        const items = [];
        let truncated = false;
        let count = 0;
        for (const item of val) {
          if (count >= MAX_MEMBERS || ctx.accumulatedBytes >= MAX_EVENT_BYTES) {
            truncated = true;
            break;
          }
          const itemRes = this.serializeValue(item, depth + 1, ctx);
          if (itemRes.truncated) truncated = true;
          items.push(itemRes.value);
          count++;
        }
        return { type: 'object', value: { type: 'Set', items }, ...(truncated && { truncated }) };
      }

      if (val instanceof Map || Object.prototype.toString.call(val) === '[object Map]') {
        const entries = [];
        let truncated = false;
        let count = 0;
        for (const [k, v] of val.entries()) {
          if (count >= MAX_MEMBERS || ctx.accumulatedBytes >= MAX_EVENT_BYTES) {
            truncated = true;
            break;
          }
          const keyStr = typeof k === 'string' ? k : String(k);
          if (isSensitiveKey(keyStr)) {
            entries.push([keyStr, '[REDACTED]']);
            ctx.accumulatedBytes += keyStr.length + 10;
          } else {
            const keyRes = this.serializeValue(k, depth + 1, ctx);
            const valRes = this.serializeValue(v, depth + 1, ctx);
            if (keyRes.truncated || valRes.truncated) truncated = true;
            entries.push([keyRes.value, valRes.value]);
          }
          count++;
        }
        return { type: 'object', value: { type: 'Map', entries }, ...(truncated && { truncated }) };
      }

      // DOM Node check without relying on instanceof HTMLElement (which might cross realms)
      if (val && typeof val.nodeType === 'number' && typeof val.nodeName === 'string') {
        const nodeStr = `[DOMNode: ${val.nodeName}]`;
        ctx.accumulatedBytes += nodeStr.length;
        return { type: 'object', value: nodeStr };
      }

      // Plain object serialization (including Symbol-keyed properties per AC-1.9.2 / Finding 3-32)
      const obj: Record<string, any> = {};
      let count = 0;
      let truncated = false;
      
      const stringKeys = Object.getOwnPropertyNames(val);
      const symbolKeys = Object.getOwnPropertySymbols(val);
      const allKeys: (string | symbol)[] = [...stringKeys, ...symbolKeys];
      
      for (const key of allKeys) {
        if (count >= MAX_MEMBERS || ctx.accumulatedBytes >= MAX_EVENT_BYTES) {
          truncated = true;
          break;
        }
        const keyStr = typeof key === 'symbol' ? key.toString() : key;
        
        // Privacy redaction check (Finding 3-19)
        if (isSensitiveKey(keyStr)) {
          obj[keyStr] = '[REDACTED]';
          ctx.accumulatedBytes += keyStr.length + 10;
          count++;
          continue;
        }

        try {
          const itemVal = (val)[key];
          const itemRes = this.serializeValue(itemVal, depth + 1, ctx);
          if (itemRes.truncated) truncated = true;
          obj[keyStr] = itemRes.value;
        } catch (e: any) {
          obj[keyStr] = `[Getter Threw: ${e?.message || 'Error'}]`;
          ctx.accumulatedBytes += 30;
        }
        count++;
      }
      return { type: 'object', value: obj, ...(truncated && { truncated }) };

    } catch (e) {
      return { type: 'object', value: '[Serialization Failed]', truncated: true };
    } finally {
      ctx.seen.delete(val);
    }
  }
}

