import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'edge';

/**
 * NAMED EXPORT: POST (Requerido para Telemetry Ingestion)
 */
export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    console.log('[PERF-METRIC]', {
      ...data,
      timestamp: new Date().toISOString()
    });
    return new NextResponse(null, { status: 204 });
  } catch (e) {
    return NextResponse.json({ error: 'Telemetry Error' }, { status: 400 });
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS'
    },
  });
}
