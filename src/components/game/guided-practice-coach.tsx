'use client';

import { Button } from '@/components/ui/button';

export function GuidedPracticeCoach({
  selectedTileIndex,
  hasPendingTiles,
  onSkip,
}: {
  selectedTileIndex: number | null;
  hasPendingTiles: boolean;
  onSkip: () => void;
}) {
  const instruction = hasPendingTiles
    ? 'Add tiles to build your word, then choose Play. Use Recall to return your tiles to the rack.'
    : selectedTileIndex !== null
      ? 'Choose a square on the board to place your tile. Your opening word must cross the center star.'
      : 'Select a tile from your rack or drag it onto the board. If you cannot make a word, you can exchange tiles.';

  return (
    <section aria-label="Practice guidance" className="flex shrink-0 items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-slate-900 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-50">
      <div className="min-w-0 flex-1">
        <h2 className="text-xs font-bold uppercase tracking-wide">Practice guide</h2>
        <p role="status" aria-live="polite" className="text-sm leading-snug">{instruction}</p>
      </div>
      <Button variant="ghost" size="sm" className="shrink-0" onClick={onSkip}>Skip guide</Button>
    </section>
  );
}
