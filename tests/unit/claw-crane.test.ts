import { describe, expect, it } from 'vitest';
import {
  CLAW_PRIZE_CATALOG,
  getClawFillerBerryReward,
  makeClawCollection,
  normalizeClawProfile,
  selectClawStock,
} from '@/lib/claw-crane';

describe('claw crane economy and collection', () => {
  it('migrates legacy credits and removes duplicate/unknown prizes', () => {
    const profile = normalizeClawProfile({ clawCredits: 3, ownedClawPrizeIds: ['pebble', 'pebble', 'unknown'] });
    expect(profile.clawTokens).toBe(3);
    expect(profile.ownedClawPrizeIds).toEqual(['pebble']);
  });

  it('stocks only unowned prizes deterministically', () => {
    const stockA = selectClawStock(['pebble'], 1907, 12);
    const stockB = selectClawStock(['pebble'], 1907, 12);
    expect(stockA).toEqual(stockB);
    expect(stockA).not.toContain('pebble');
    expect(new Set(stockA).size).toBe(stockA.length);
  });

  it('marks the full catalog complete only after every prize is owned', () => {
    const ids = CLAW_PRIZE_CATALOG.map((prize) => prize.id);
    expect(makeClawCollection({ ownedClawPrizeIds: ids }).complete).toBe(true);
    expect(makeClawCollection({ ownedClawPrizeIds: ids.slice(0, -1) }).complete).toBe(false);
  });

  it('awards deterministic low berry amounts for filler prizes', () => {
    const ballReward = getClawFillerBerryReward('play-123', 'ball');
    const cubeReward = getClawFillerBerryReward('play-123', 'cube');
    expect(ballReward).toBeGreaterThanOrEqual(3);
    expect(ballReward).toBeLessThanOrEqual(8);
    expect(cubeReward).toBeGreaterThanOrEqual(5);
    expect(cubeReward).toBeLessThanOrEqual(12);
    expect(getClawFillerBerryReward('play-123', 'ball')).toBe(ballReward);
  });
});

describe('claw profile numeric recovery', () => {
  it.each([Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY])('rejects non-finite balances and counters (%s)', (invalid) => {
    const profile = normalizeClawProfile({ clawTokens: invalid, clawStats: { plays: invalid, wins: invalid, misses: invalid, collectionCompletedAt: null } });
    expect(profile.clawTokens).toBe(0);
    expect(profile.clawStats).toMatchObject({ plays: 0, wins: 0, misses: 0 });
    expect(normalizeClawProfile({ clawCredits: invalid }).clawTokens).toBe(0);
  });
  it('preserves valid balances, legacy credits and whole nonnegative counters', () => {
    expect(normalizeClawProfile({ clawTokens: 50.9 }).clawTokens).toBe(50);
    expect(normalizeClawProfile({ clawCredits: 27 }).clawTokens).toBe(27);
    expect(normalizeClawProfile({ clawTokens: -4 }).clawTokens).toBe(0);
  });
});
