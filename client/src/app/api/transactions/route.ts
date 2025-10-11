import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const address = searchParams.get('address');
  const offset = searchParams.get('offset') || '0';

  if (!address) {
    return NextResponse.json({ error: 'Address required' }, { status: 400 });
  }

  const url = `https://api.testnet.hiro.so/extended/v2/addresses/${address}/transactions?limit=20&offset=${offset}`;

  try {
    console.log('API Route fetching:', url);
    
    const response = await fetch(url, {
      headers: {
        'Accept': 'application/json',
      },
      cache: 'no-store',
    });

    if (!response.ok) {
      console.error('API fetch failed:', response.status);
      return NextResponse.json({ error: 'Failed to fetch transactions' }, { status: response.status });
    }

    const data = await response.json();
    console.log('API Route success, total:', data.total);
    
    return NextResponse.json(data);
  } catch (error) {
    console.error('API Route error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}