'use server';

import { sql } from '@/lib/db';
import { auth } from '@/lib/auth/server';
import { headers } from 'next/headers';

export interface TopicProgress {
  readPercent: number;
  notes: string | null;
  bookmarks: any[]; // JSON array
}

export async function getTopicProgress(topicId: string): Promise<TopicProgress | null> {
  const { data: session } = await auth.getSession({
    fetchOptions: {
      headers: await headers()
    }
  });

  if (!session?.user) {
    return null;
  }

  const rows = await sql`
    SELECT read_percent, notes, bookmarks 
    FROM topic_progress 
    WHERE user_id = ${session.user.id} AND topic_id = ${topicId}
  `;

  if (rows.length === 0) {
    return {
      readPercent: 0,
      notes: null,
      bookmarks: []
    };
  }

  return {
    readPercent: rows[0].read_percent,
    notes: rows[0].notes,
    bookmarks: rows[0].bookmarks || [],
  };
}

export async function saveTopicProgress(topicId: string, progress: TopicProgress) {
  const { data: session } = await auth.getSession({
    fetchOptions: {
      headers: await headers()
    }
  });

  if (!session?.user) {
    throw new Error('Not authenticated');
  }

  // Convert array to JSON string for the DB
  const bookmarksJson = JSON.stringify(progress.bookmarks);

  await sql`
    INSERT INTO topic_progress (
      user_id, topic_id, read_percent, notes, bookmarks
    ) VALUES (
      ${session.user.id}, ${topicId}, ${progress.readPercent}, ${progress.notes}, ${bookmarksJson}::jsonb
    )
    ON CONFLICT (user_id, topic_id) DO UPDATE SET
      read_percent = EXCLUDED.read_percent,
      notes = EXCLUDED.notes,
      bookmarks = EXCLUDED.bookmarks,
      updated_at = NOW()
  `;
}
