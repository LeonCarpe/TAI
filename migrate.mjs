import fs from 'fs';
import { neon } from '@neondatabase/serverless';

const dbUrl = 'postgresql://neondb_owner:npg_QoThF2VERKG5@ep-blue-frost-aemrsx8m.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require';
const sql = neon(dbUrl);

async function runMigration() {
  try {
    const schemaSql = fs.readFileSync('/home/miguel/.gemini/antigravity/brain/248dba03-a93f-47ab-9a17-84dc4b970f95/schema.sql', 'utf8');
    
    // Split by semicolons for individual statements or run all at once. neon() handles multiple statements usually, but we can do it statement by statement to be safe.
    // The @neondatabase/serverless neon function can execute multiple statements.
    
    const statements = schemaSql.split(';').map(s => s.trim()).filter(s => s.length > 0);
    for (const stmt of statements) {
      await sql.query(stmt);
    }
    console.log("Migration executed successfully!");
  } catch (error) {
    console.error("Migration failed:", error);
  }
}

runMigration();
