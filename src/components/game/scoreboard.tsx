'use client';
import { useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { resolveAvatarImage } from '@/lib/avatar-catalog';
import { Badge } from '../ui/badge';
import { ChevronDown, ChevronUp } from 'lucide-react';

type Player = {
  displayName: string;
  score: number;
  avatarId: string;
  photoURL?: string | null;
  avatarPosterUrl?: string | null;
};

type ScoreboardProps = {
  players: Player[];
  isPlayerTurn: boolean;
  currentPlayerName: string;
  gameStatus: 'active' | 'pending' | 'finished';
};

const defaultPlayers: Player[] = [
  { displayName: 'WordWizard', score: 125, avatarId: 'user-1' },
  { displayName: 'Alex', score: 98, avatarId: 'user-2' },
];

function getStatusPresentation(isPlayerTurn: boolean, gameStatus: ScoreboardProps['gameStatus']) {
  if (gameStatus === 'finished') {
    return { text: 'Game Over', variant: 'destructive' as const };
  }

  return isPlayerTurn
    ? { text: 'Your Turn', variant: 'default' as const }
    : { text: "Opponent's Turn", variant: 'secondary' as const };
}

function ScoreValue({ label, score }: { label: string; score: number }) {
  return (
    <div className="min-w-0 flex-1 text-center">
      <div className="truncate text-[0.62rem] font-bold uppercase leading-tight tracking-wide text-muted-foreground">{label}</div>
      <div className="text-base font-bold leading-tight tabular-nums text-primary">{score}</div>
    </div>
  );
}

export function MobileScoreTurnStrip({ players, isPlayerTurn, currentPlayerName, gameStatus }: ScoreboardProps) {
  const [scoresExpanded, setScoresExpanded] = useState(false);
  const player = players.find((candidate) => candidate.displayName === currentPlayerName) || players[0];
  const opponent = players.find((candidate) => candidate.displayName !== currentPlayerName) || players[1];
  const status = getStatusPresentation(isPlayerTurn, gameStatus);

  return (
    <div className="mobile-score-turn-strip w-full md:hidden" role="group" aria-label="Game scores and turn status">
      <div className="mobile-score-turn-strip__full flex min-h-11 items-center justify-between gap-2 rounded-xl border bg-card/95 px-3 py-1 shadow-sm">
        <ScoreValue label="You" score={player.score} />
        <Badge variant={status.variant} className="shrink-0 whitespace-nowrap text-[0.62rem]">{status.text}</Badge>
        <ScoreValue label="Opponent" score={opponent.score} />
      </div>

      <div className="mobile-score-turn-strip__compact items-center justify-between gap-2 rounded-xl border bg-card/95 px-2 py-0.5 shadow-sm">
        <Badge variant={status.variant} className="shrink-0 whitespace-nowrap text-[0.62rem]">{status.text}</Badge>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 shrink-0 gap-1 px-2 text-xs"
          aria-expanded={scoresExpanded}
          aria-controls="mobile-game-score-details"
          onClick={() => setScoresExpanded((expanded) => !expanded)}
        >
          {scoresExpanded ? 'Hide scores' : 'Show scores'}
          {scoresExpanded ? <ChevronUp aria-hidden="true" className="h-3.5 w-3.5" /> : <ChevronDown aria-hidden="true" className="h-3.5 w-3.5" />}
        </Button>
      </div>

      <div
        id="mobile-game-score-details"
        hidden={!scoresExpanded}
        className="mobile-score-turn-strip__details items-center justify-between gap-2 rounded-b-xl border border-t-0 bg-card/95 px-3 py-1 shadow-sm"
        role="region"
        aria-label="Player scores"
      >
        <ScoreValue label="You" score={player.score} />
        <ScoreValue label="Opponent" score={opponent.score} />
      </div>
    </div>
  );
}

export default function Scoreboard({ players = defaultPlayers, isPlayerTurn, currentPlayerName, gameStatus }: ScoreboardProps) {
  const player1 = players.find(p => p.displayName === currentPlayerName) || players[0];
  const player2 = players.find(p => p.displayName !== currentPlayerName) || players[1];

  const player1AvatarImage = resolveAvatarImage(player1);
  const player2AvatarImage = resolveAvatarImage(player2);
  const status = getStatusPresentation(isPlayerTurn, gameStatus);

  return (
    <Card className="shadow-sm">
      <CardContent className="relative flex items-center justify-between gap-4 p-2 sm:p-4">
          <div className="flex flex-1 items-center justify-start gap-3 text-left">
            <Avatar>
              {player1AvatarImage && <AvatarImage src={player1AvatarImage} alt={player1.displayName} />}
              <AvatarFallback>{player1.displayName.charAt(0)}</AvatarFallback>
            </Avatar>
            <div>
              <div className="font-medium">{player1.displayName}</div>
              <div className="font-bold text-lg text-primary">{player1.score}</div>
            </div>
          </div>
          
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1">
            <div className="font-bold text-2xl text-muted-foreground">VS</div>
            <Badge variant={status.variant}>
                {status.text}
            </Badge>
          </div>

          <div className="flex flex-1 items-center justify-end gap-3 text-right">
            <div>
              <div className="font-medium">{player2.displayName}</div>
              <div className="font-bold text-lg text-primary">{player2.score}</div>
            </div>
             <Avatar>
              {player2AvatarImage && <AvatarImage src={player2AvatarImage} alt={player2.displayName} />}
              <AvatarFallback>{player2.displayName.charAt(0)}</AvatarFallback>
            </Avatar>
          </div>
      </CardContent>
    </Card>
  );
}
