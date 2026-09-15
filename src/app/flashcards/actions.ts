'use server';

import { sql } from '@/lib/db';
import { auth } from '@/lib/auth/server';
import { headers } from 'next/headers';

export interface SM2Progress {
  interval: number;
  repetitions: number;
  easeFactor: number;
  nextReviewDate: string;
}

export async function getFlashcardProgress() {
  const { data: session } = await auth.getSession({
    fetchOptions: {
      headers: await headers()
    }
  });

  if (!session?.user) {
    return null; // Not authenticated
  }

  const rows = await sql`
    SELECT flashcard_id, interval, repetitions, ease_factor, next_review_date 
    FROM flashcard_progress 
    WHERE user_id = ${session.user.id}
  `;

  const progressMap: Record<string, SM2Progress> = {};
  for (const row of rows) {
    progressMap[row.flashcard_id] = {
      interval: row.interval,
      repetitions: row.repetitions,
      easeFactor: row.ease_factor,
      // Date to ISO string, only keep YYYY-MM-DD
      nextReviewDate: new Date(row.next_review_date).toISOString(),
    };
  }

  return progressMap;
}

export async function saveFlashcardProgress(flashcardId: string, progress: SM2Progress) {
  const { data: session } = await auth.getSession({
    fetchOptions: {
      headers: await headers()
    }
  });

  if (!session?.user) {
    throw new Error('Not authenticated');
  }

  // Upsert the progress
  await sql`
    INSERT INTO flashcard_progress (
      user_id, flashcard_id, interval, repetitions, ease_factor, next_review_date
    ) VALUES (
      ${session.user.id}, ${flashcardId}, ${progress.interval}, ${progress.repetitions}, ${progress.easeFactor}, ${progress.nextReviewDate}
    )
    ON CONFLICT (user_id, flashcard_id) DO UPDATE SET
      interval = EXCLUDED.interval,
      repetitions = EXCLUDED.repetitions,
      ease_factor = EXCLUDED.ease_factor,
      next_review_date = EXCLUDED.next_review_date,
      updated_at = NOW()
  `;
}
