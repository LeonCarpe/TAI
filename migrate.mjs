import fs from 'fs';
import { neon } from '@neondatabase/serverless';

const dbUrl = 'postgresql://neondb_owner:npg_QoThF2VERKG5@ep-blue-frost-aemrsx8m.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require';
const sql = neon(dbUrl);

async function runMigration() {
  try {
    const schema = `
  create table if not exists public.flashcard_progress (
    id uuid default gen_random_uuid() primary key,
    user_id text not null,
    flashcard_id text not null,
    interval integer not null default 0,
    repetitions integer not null default 0,
    ease_factor real not null default 2.5,
    next_review_date date not null default current_date,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
    unique(user_id, flashcard_id)
  );

  create table if not exists public.test_history (
    id uuid default gen_random_uuid() primary key,
    user_id text not null,
    mode text not null,
    score_percent integer not null,
    net_score real not null,
    total_questions integer not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
  );

  create table if not exists public.topic_progress (
    id uuid default gen_random_uuid() primary key,
    user_id text not null,
    topic_id text not null,
    read_percent integer default 0,
    notes text,
    bookmarks jsonb default '[]'::jsonb,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
    unique(user_id, topic_id)
  );

  create table if not exists public.failed_questions (
    id uuid default gen_random_uuid() primary key,
    user_id text not null,
    question_id text not null,
    last_failed_at timestamp with time zone default timezone('utc'::text, now()) not null,
    resolved boolean default false,
    unique(user_id, question_id)
  );
`;
    
    // Split by semicolons for individual statements or run all at once. neon() handles multiple statements usually, but we can do it statement by statement to be safe.
    // The @neondatabase/serverless neon function can execute multiple statements.
    
    const statements = schema.split(';').map(s => s.trim()).filter(s => s.length > 0);
    for (const stmt of statements) {
      await sql.query(stmt);
    }
    console.log("Migration executed successfully!");
  } catch (error) {
    console.error("Migration failed:", error);
  }
}

runMigration();
