import { NextRequest, NextResponse } from 'next/server';
import { getClientByDomain } from './lib/api';

export async function middleware(request: NextRequest) {
  const host = request.headers.get('host') || '';
  const pathname = request.nextUrl.pathname;

  // Skip internal Next.js routes and static files (but allow .xml files like sitemap.xml)
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname === '/favicon.ico'
  ) {
    return NextResponse.next();
  }

  // ✅ Allow .xml files (sitemap.xml) to be processed by middleware
  // Skip other static files with extensions (.png, .jpg, .css, .js, etc.)
  const hasExtension = /\.(png|jpg|jpeg|gif|webp|svg|css|js|json|woff|woff2|ttf|eot)$/i.test(pathname);
  if (hasExtension) {
    return NextResponse.next();
  }

  // ✅ Check if first path segment looks like a MongoDB ObjectId (24 hex chars)
  const firstSegment = pathname.split('/')[1];
  const isObjectId = /^[0-9a-fA-F]{24}$/.test(firstSegment);

  if (isObjectId && firstSegment) {
    // Direct client ID in URL path — serve the page, but mark it noindex so
    // search engines only keep the clean public URL (https://{host}/{slug})
    // in their index. The page's canonical tag also points at the clean URL.
    console.log(`[Middleware] Using client ID from path: ${firstSegment}`);
    const response = NextResponse.next();
    response.headers.set('X-Robots-Tag', 'noindex, follow');
    return response;
  }

  // Otherwise, try to get client by domain
  const client = await getClientByDomain(host);

  if (!client) {
    console.log(`[Middleware] No client found for domain: ${host}`);
    return new Response('Blog not found', { status: 404 });
  }

  // Conventional SEO endpoints live at the domain root: serve this client's
  // sitemap/robots from the clientId-scoped routes.
  if (pathname === '/sitemap.xml') {
    const url = request.nextUrl.clone();
    url.pathname = `/${client.clientId}/sitemap.xml`;
    console.log(`[Middleware] Rewriting /sitemap.xml to ${url.pathname}`);
    return NextResponse.rewrite(url);
  }
  if (pathname === '/robots.txt') {
    const url = request.nextUrl.clone();
    url.pathname = `/${client.clientId}/robots.txt`;
    console.log(`[Middleware] Rewriting /robots.txt to ${url.pathname}`);
    return NextResponse.rewrite(url);
  }

  // Rewrite to client-specific route
  const url = request.nextUrl.clone();
  url.pathname = `/${client.clientId}${pathname}`;
  console.log(`[Middleware] Rewriting ${pathname} to ${url.pathname}`);

  return NextResponse.rewrite(url);
}

export const config = {
  matcher: '/((?!_next/static|favicon.ico).*)',
};