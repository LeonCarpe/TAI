import { NextRequest, NextResponse } from 'next/server';
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

export async function POST(req: NextRequest) {
  try {
    const { rating, comment } = await req.json();

    if (!rating || rating < 1 || rating > 5) {
      return NextResponse.json({ error: 'Invalid rating' }, { status: 400 });
    }

    const query = `
      INSERT INTO reviews (rating, comment, created_at)
      VALUES ($1, $2, NOW())
      RETURNING id, rating, comment, created_at
    `;

    const result = await pool.query(query, [rating, comment || '']);
    const review = result.rows[0];

    console.log('New review:', review);

    // Notifica a Telegram
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;
    if (botToken && chatId) {
      const stars = '⭐'.repeat(rating);
      const text = `Nueva reseña de TAI Oposición 🎉\n${stars}\n${comment ? `"${comment}"` : '(sin comentario)'}`;
      fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: chatId, text }),
      }).catch(console.error);
    }

    return NextResponse.json({ success: true, id: review.id });
  } catch (error: any) {
    console.error('Review error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET() {
  try {
    const query = `
      SELECT id, rating, comment, created_at
      FROM reviews
      ORDER BY created_at DESC
    `;

    const result = await pool.query(query);
    return NextResponse.json(result.rows);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
