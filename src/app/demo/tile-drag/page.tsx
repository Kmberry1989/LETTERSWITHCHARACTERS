'use client';

import React from 'react';
import GameBoard from '@/components/game/game-board';
import TileRack from '@/components/game/tile-rack';
import { MobileGestureProvider } from '@/components/game/mobile-gesture-context';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import type { Tile, PlacedTile } from '@/lib/game/types';

// Carry-and-snap-back prototype lab. No account, no game, no Firebase:
// the same GameBoard + TileRack the real game uses, driven by local state.
// Drag a tile onto the board to place it. Drag a placed tile back over the
// rack to return it. Drop a tile on empty space and it flies home.
const START_RACK: Tile[] = [
  { letter: 'C', score: 3 },
  { letter: 'A', score: 1 },
  { letter: 'R', score: 1 },
  { letter: 'R', score: 1 },
  { letter: 'Y', score: 4 },
  { letter: 'S', score: 1 },
  { letter: 'T', score: 1 },
];

const BAG: Tile[] = [
  { letter: 'E', score: 1 },
  { letter: 'A', score: 1 },
  { letter: 'I', score: 1 },
  { letter: 'O', score: 1 },
  { letter: 'N', score: 1 },
  { letter: 'L', score: 1 },
  { letter: 'D', score: 2 },
  { letter: 'G', score: 2 },
  { letter: 'B', score: 3 },
  { letter: 'M', score: 3 },
  { letter: 'P', score: 3 },
  { letter: 'H', score: 4 },
];

export default function TileDragDemoPage() {
  const [rack, setRack] = React.useState<(Tile | null)[]>(START_RACK);
  const [placed, setPlaced] = React.useState<Record<string, Tile>>({});
  const [pending, setPending] = React.useState<PlacedTile[]>([]);
  const [selectedTileIndex, setSelectedTileIndex] = React.useState<number | null>(null);
  const [selectedPendingTileKey, setSelectedPendingTileKey] = React.useState<string | null>(null);
  const [draggedTileIndex, setDraggedTileIndex] = React.useState<number | null>(null);
  const [isExchanging, setIsExchanging] = React.useState(false);
  const [exchangeSelection, setExchangeSelection] = React.useState<number[]>([]);
  const [shuffleTick, setShuffleTick] = React.useState(0);

  const cellTaken = (row: number, col: number) =>
    Boolean(placed[`${row}-${col}`]) || pending.some((t) => t.row === row && t.col === col);

  const placeTileAt = (tileIndex: number, row: number, col: number) => {
    const tile = rack[tileIndex];
    if (!tile || cellTaken(row, col)) return;
    setPending((prev) => [...prev, { ...tile, row, col }]);
    setRack((prev) => {
      const next = [...prev];
      next[tileIndex] = null;
      return next;
    });
    setSelectedTileIndex(null);
    setSelectedPendingTileKey(null);
    setDraggedTileIndex(null);
  };

  const handleTileSelect = (index: number) => {
    if (isExchanging) {
      setExchangeSelection((current) =>
        current.includes(index) ? current.filter((i) => i !== index) : [...current, index],
      );
    } else {
      setSelectedTileIndex((current) => (current === index ? null : index));
    }
  };

  const handleCellClick = (row: number, col: number) => {
    if (selectedPendingTileKey) {
      const [fromRow, fromCol] = selectedPendingTileKey.split('-').map(Number);
      if (cellTaken(row, col)) return;
      setPending((prev) =>
        prev.map((tile) => (tile.row === fromRow && tile.col === fromCol ? { ...tile, row, col } : tile)),
      );
      setSelectedPendingTileKey(`${row}-${col}`);
      return;
    }
    if (selectedTileIndex === null) return;
    placeTileAt(selectedTileIndex, row, col);
  };

  const handlePendingTileSelect = (tileToSelect: PlacedTile) => {
    setSelectedTileIndex(null);
    setSelectedPendingTileKey((current) =>
      current === `${tileToSelect.row}-${tileToSelect.col}` ? null : `${tileToSelect.row}-${tileToSelect.col}`,
    );
  };

  const handlePendingTileMove = (fromRow: number, fromCol: number, toRow: number, toCol: number) => {
    if (cellTaken(toRow, toCol)) return;
    setPending((prev) =>
      prev.map((tile) => (tile.row === fromRow && tile.col === fromCol ? { ...tile, row: toRow, col: toCol } : tile)),
    );
    setSelectedPendingTileKey(`${toRow}-${toCol}`);
  };

  const handlePendingTileReturn = (row: number, col: number) => {
    const tile = pending.find((t) => t.row === row && t.col === col);
    if (!tile) return;
    setRack((prev) => {
      const next = [...prev];
      const emptyIdx = next.findIndex((t) => t === null);
      if (emptyIdx !== -1) next[emptyIdx] = { letter: tile.letter, score: tile.score };
      return next;
    });
    setPending((prev) => prev.filter((t) => !(t.row === row && t.col === col)));
    setSelectedPendingTileKey(null);
  };

  const handleRecallAll = () => {
    setRack((prev) => {
      const next = [...prev];
      for (const tile of pending) {
        const emptyIdx = next.findIndex((t) => t === null);
        if (emptyIdx !== -1) next[emptyIdx] = { letter: tile.letter, score: tile.score };
      }
      return next;
    });
    setPending([]);
    setSelectedPendingTileKey(null);
  };

  const handleShuffle = () => {
    setRack((prev) => {
      const next = [...prev];
      for (let i = next.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [next[i], next[j]] = [next[j], next[i]];
      }
      return next;
    });
    setShuffleTick((current) => current + 1);
  };

  const handlePlay = () => {
    if (pending.length === 0) return;
    setPlaced((prev) => {
      const next = { ...prev };
      for (const tile of pending) next[`${tile.row}-${tile.col}`] = { letter: tile.letter, score: tile.score };
      return next;
    });
    setPending([]);
    setSelectedPendingTileKey(null);
  };

  const handleExchange = () => {
    if (exchangeSelection.length === 0) return;
    setRack((prev) => {
      const next = [...prev];
      for (const index of exchangeSelection) {
        next[index] = BAG[Math.floor(Math.random() * BAG.length)];
      }
      return next;
    });
    setExchangeSelection([]);
    setIsExchanging(false);
  };

  const handleDragStart = (tile: Tile | null, index: number) => {
    if (!tile) return;
    setSelectedTileIndex(index);
    setDraggedTileIndex(index);
  };

  const handleDragEnd = () => setDraggedTileIndex(null);

  const handleDrop = (targetIndex: number) => {
    if (draggedTileIndex === null) return;
    setRack((prev) => {
      const next = [...prev];
      [next[targetIndex], next[draggedTileIndex]] = [next[draggedTileIndex], next[targetIndex]];
      return next;
    });
    setSelectedTileIndex(targetIndex);
    setSelectedPendingTileKey(null);
    setDraggedTileIndex(null);
  };

  const handleBoardDrop = (row: number, col: number, tileIndex?: number | null) => {
    const sourceIndex = typeof tileIndex === 'number' ? tileIndex : draggedTileIndex;
    if (sourceIndex === null || sourceIndex === undefined) return;
    placeTileAt(sourceIndex, row, col);
  };

  return (
    <MobileGestureProvider>
      <div className="mx-auto flex min-h-svh w-full max-w-6xl touch-none select-none flex-col items-center gap-2 px-2 pb-4 pt-4 md:gap-4 md:px-5">
        <p className="text-center text-sm text-muted-foreground">
          Drag a tile onto the board. Drop it on empty space and it snaps home.
        </p>
        <div className="min-h-0 w-full flex-1 self-center md:max-w-[1040px]">
          <GameBoard
            placedTiles={placed}
            pendingTiles={pending}
            onCellClick={handleCellClick}
            onPendingTileSelect={handlePendingTileSelect}
            onPendingTileMove={handlePendingTileMove}
            onPendingTileReturn={handlePendingTileReturn}
            onDrop={handleBoardDrop}
            selectedPendingTileKey={selectedPendingTileKey}
          />
        </div>
        <div className="w-full max-w-[min(100%,44rem)] shrink-0 md:max-w-none">
          <TileRack
            tiles={rack}
            selectedTileIndex={selectedTileIndex}
            isPlayerTurn
            isSubmitting={false}
            isExchanging={isExchanging}
            exchangeSelection={exchangeSelection}
            onTileSelect={handleTileSelect}
            onRecall={handleRecallAll}
            onShuffle={handleShuffle}
            onPlay={handlePlay}
            onChatClick={() => {}}
            onToggleExchange={() => setIsExchanging((v) => !v)}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDrop={handleDrop}
            onBoardPlace={handleBoardDrop}
            onPendingTileReturn={handlePendingTileReturn}
            shuffleTick={shuffleTick}
            replenishedTileIndexes={[]}
          />
        </div>
        {isExchanging && exchangeSelection.length > 0 && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <button id="exchange-tiles-trigger" className="hidden">
                Exchange
              </button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Exchange {exchangeSelection.length} tile(s)?</AlertDialogTitle>
                <AlertDialogDescription>
                  This swaps the selected tiles for new ones from the bag.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleExchange}>Yes, Exchange</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>
    </MobileGestureProvider>
  );
}
