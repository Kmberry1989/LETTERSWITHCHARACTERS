'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useUser } from '@/firebase';

export default function PracticePage() {
  const router = useRouter();
  const { user, isUserLoading, userError } = useUser();
  const startedFor = useRef<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const startPractice = useCallback(async (uid: string) => {
    if (startedFor.current === uid) return;
    startedFor.current = uid;
    setError(null);

    try {
      const response = await fetch('/api/games/bot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ difficulty: 'Easy' }),
      });
      const result = await response.json().catch(() => null);
      if (response.status === 409 && result?.code === 'ACTIVE_BOT_GAME' && typeof result?.details?.gameId === 'string') {
        router.replace(`/game?game=${encodeURIComponent(result.details.gameId)}`);
        return;
      }
      if (!response.ok || typeof result?.gameId !== 'string') {
        throw new Error(result?.error || 'Could not start practice. Please try again.');
      }
      router.replace(`/game?game=${encodeURIComponent(result.gameId)}&guided=1`);
    } catch (cause) {
      startedFor.current = null;
      setError(cause instanceof Error ? cause.message : 'Could not start practice. Please try again.');
    }
  }, [router]);

  useEffect(() => {
    if (isUserLoading || userError) return;
    if (!user) {
      router.replace('/?intent=guided-practice');
      return;
    }
    void startPractice(user.uid);
  }, [isUserLoading, user, userError, router, startPractice]);

  const message = userError ? 'Your session could not be loaded. Please sign in again.' : error;
  return (
    <main className="game-screen-pattern flex min-h-[100svh] items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader><CardTitle>Guided practice</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <p role="status" aria-live="polite">{message || 'Preparing your game with Bitty Botty…'}</p>
          {message && (
            <div className="flex flex-wrap gap-2">
              {user && !userError && <Button onClick={() => void startPractice(user.uid)}>Try again</Button>}
              <Button asChild variant="outline"><Link href={userError ? '/?intent=guided-practice' : '/dashboard'}>{userError ? 'Sign in' : 'Dashboard'}</Link></Button>
            </div>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
