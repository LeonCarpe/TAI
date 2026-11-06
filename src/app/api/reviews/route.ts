import { NextRequest, NextResponse } from 'next/server';

const reviews: any[] = [];

export async function POST(req: NextRequest) {
  try {
    const { rating, comment } = await req.json();

    if (!rating || rating < 1 || rating > 5) {
      return NextResponse.json({ error: 'Invalid rating' }, { status: 400 });
    }

    const review = {
      id: crypto.randomUUID(),
      rating,
      comment: comment || '',
      createdAt: new Date().toISOString(),
    };

    reviews.push(review);
    console.log('New review:', review);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json(reviews);
}
