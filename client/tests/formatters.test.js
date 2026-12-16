import { describe, expect, it } from 'vitest';
import { formatMoney, getSeverityStyle } from '../src/utils/formatters.js';

describe('formatters', () => {
  it('formats BDT currency with taka symbol', () => {
    expect(formatMoney(12500, 'BDT')).toBe('৳12,500');
  });

  it('returns distinct severity styles', () => {
    expect(getSeverityStyle('Severe').stroke).toBe('#EF4444');
    expect(getSeverityStyle('Moderate').stroke).toBe('#F59E0B');
    expect(getSeverityStyle('Minor').stroke).toBe('#10B981');
  });
});
