import { neon } from '@neondatabase/serverless';
import fs from 'fs';

async function run() {
  if (!process.env.DATABASE_URL) throw new Error('No DB URL');
  const sql = neon(process.env.DATABASE_URL);
  const schema = fs.readFileSync('/home/miguel/.gemini/antigravity/brain/248dba03-a93f-47ab-9a17-84dc4b970f95/schema.sql', 'utf8');
  console.log('Running schema...');
  const statements = schema.split(';').filter(s => s.trim().length > 0);
  for (const s of statements) {
     try {
       await sql`${sql.unsafe(s)}`;
       console.log('Success chunk');
     } catch(e) {
       console.error('Error on chunk:', e.message);
     }
  }
  console.log('Done');
}
run();
