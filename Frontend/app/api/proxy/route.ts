import { NextRequest, NextResponse } from 'next/server';

// อนุญาตเฉพาะ host ปลายทางที่กำหนด เพื่อความปลอดภัย
const ALLOWED_HOSTS = new Set([
  'api.ultra7.uk',
]);

function isAllowedTarget(target: URL): boolean {
  return ALLOWED_HOSTS.has(target.host);
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const rawUrl = searchParams.get('url');

    if (!rawUrl) {
      return NextResponse.json({ success: false, message: 'missing url parameter' }, { status: 400 });
    }

    let targetUrl: URL;
    try {
      targetUrl = new URL(rawUrl);
    } catch {
      return NextResponse.json({ success: false, message: 'invalid url parameter' }, { status: 400 });
    }

    if (!isAllowedTarget(targetUrl)) {
      return NextResponse.json({ success: false, message: 'target host not allowed' }, { status: 403 });
    }

    // เตรียม headers ที่ปลอดภัย ไม่ส่งต่อ Origin เพื่อหลีกเลี่ยง CORS ปลายทาง
    const forwardHeaders: Record<string, string> = {
      'Accept': 'application/json, text/plain, */*',
      'User-Agent': 'MG-Lotto-Frontend-Proxy/1.0',
    };

    // ส่งคำขอไปยังปลายทาง
    const response = await fetch(targetUrl.toString(), {
      method: 'GET',
      headers: forwardHeaders,
      // ไม่ส่ง credentials/cookies
      cache: 'no-store',
      redirect: 'follow',
    });

    const contentType = response.headers.get('content-type') || 'application/json';
    const status = response.status;

    // พยายามส่งต่อ payload ตามชนิดข้อมูล
    if (contentType.includes('application/json')) {
      const data = await response.json().catch(() => ({}));
      return NextResponse.json(data, { status });
    }

    const text = await response.text();
    return new NextResponse(text, {
      status,
      headers: { 'content-type': contentType },
    });
  } catch (error: any) {
    console.error('❌ Proxy error:', error);
    return NextResponse.json({ success: false, message: 'proxy error', detail: String(error?.message || error) }, { status: 500 });
  }
}


