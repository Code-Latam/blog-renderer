import { NextResponse } from 'next/server';

// Served at https://{client-host}/robots.txt via the middleware rewrite.
export async function GET() {
  const body = [
    'User-agent: *',
    'Allow: /',
    '',
  ].join('\n');

  return new NextResponse(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}