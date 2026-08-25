/**
 * @vitest-environment jsdom
 */
import { describe, test, expect } from 'vitest';
import { deriveTargetDescriptor } from '../../../src/policy/interaction';

describe('interaction policy', () => {
  test('derives descriptor for standard element', () => {
    const btn = document.createElement('button');
    btn.setAttribute('role', 'button');
    btn.setAttribute('aria-label', 'Click me');
    
    expect(deriveTargetDescriptor(btn)).toEqual({
      nodeName: 'BUTTON',
      role: 'button',
      accessibleName: 'Click me'
    });
  });

  test('excludes password values', () => {
    const input = document.createElement('input');
    input.type = 'password';
    input.value = 'secret123';
    
    const desc = deriveTargetDescriptor(input);
    expect(desc.type).toBe('password');
    expect(desc.value).toBeUndefined(); // value is redacted
  });

  test('truncates long accessible names', () => {
    const div = document.createElement('div');
    div.setAttribute('aria-label', 'a'.repeat(200));
    
    const desc = deriveTargetDescriptor(div);
    expect(desc.accessibleName?.length).toBe(100);
  });
});
