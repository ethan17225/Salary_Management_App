import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

type RouteContext = {
  params: Promise<{ path: string[] }>;
};

async function proxy(req: Request, { params }: RouteContext): Promise<Response> {
  const { path } = await params;
  if (
    path.length === 0 ||
    path.some((seg) => !seg || seg === '.' || seg === '..' || seg.includes('/') || seg.includes('\\'))
  ) {
    return Response.json({ error: 'Invalid API path.' }, { status: 400 });
  }
  let res: Response;
  try {
    res = await db.proxy(path.map(encodeURIComponent).join('/'), req);
  } catch {
    return Response.json(
      { error: "ChequeMate can't reach its server. Try again." },
      { status: 503 }
    );
  }
  const headers = new Headers();
  for (const k of ['content-type', 'content-disposition', 'cache-control', 'location']) {
    const v = res.headers.get(k);
    if (v) headers.set(k, v);
  }
  const setCookies =
    typeof res.headers.getSetCookie === 'function' ? res.headers.getSetCookie() : [];
  for (const cookie of setCookies) {
    headers.append('set-cookie', cookie);
  }
  const body = res.status === 204 || res.status === 304 ? null : await res.arrayBuffer();
  return new Response(body, { status: res.status, headers });
}

export { proxy as GET, proxy as POST, proxy as PUT, proxy as PATCH, proxy as DELETE };
