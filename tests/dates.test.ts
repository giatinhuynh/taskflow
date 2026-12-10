import { describe, expect, it } from 'vitest';
import { isIsoDate, isOverdue } from '../src/domain/date.js';

describe('due dates', () => {
  it('treats a clearly past due date as overdue', () => {
    expect(isOverdue('2020-01-01', new Date('2024-06-15T12:00:00Z'))).toBe(true);
  });

  it('treats a clearly future due date as not overdue', () => {
    expect(isOverdue('2999-12-31', new Date('2024-06-15T12:00:00Z'))).toBe(false);
  });

  // Local times on purpose: the rule is the local calendar day, whatever the time zone.
  it('keeps a task due today on time for the whole local day', () => {
    expect(isOverdue('2024-06-15', new Date(2024, 5, 15, 0, 0, 0))).toBe(false);
    expect(isOverdue('2024-06-15', new Date(2024, 5, 15, 11, 0, 0))).toBe(false);
    expect(isOverdue('2024-06-15', new Date(2024, 5, 15, 23, 59, 59))).toBe(false);
  });

  it('makes a task overdue once its local day has ended', () => {
    expect(isOverdue('2024-06-15', new Date(2024, 5, 16, 0, 0, 0))).toBe(true);
  });

  it('accepts real calendar days and rejects impossible ones', () => {
    expect(isIsoDate('2024-02-29')).toBe(true);
    expect(isIsoDate('2023-02-29')).toBe(false);
    expect(isIsoDate('2024-13-01')).toBe(false);
  });

  it('rejects malformed date strings', () => {
    expect(isIsoDate('31-12-2025')).toBe(false);
    expect(isIsoDate('2025-1-5')).toBe(false);
    expect(isIsoDate('')).toBe(false);
  });
});
