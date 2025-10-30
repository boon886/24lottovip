import { NextResponse } from 'next/server';
import { API_ORIGIN } from '@/utils/apiConfig';

export async function POST(request: Request) {
  try {
    const { lud, pid, name } = await request.json();

    if (!lud && !pid) {
      return NextResponse.json({ success: false, message: 'ต้องระบุอย่างน้อย lud หรือ pid' }, { status: 400 });
    }

    const tasks: Array<Promise<any>> = [];
    const result: any = { success: true };

    if (lud) {
      const ensureUser = fetch(`${API_ORIGIN}/users/ensure`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: lud, name: name || lud })
      })
        .then(async (res) => {
          if (!res.ok) throw new Error(`ensure user HTTP ${res.status}`);
          const data = await res.json();
          result.user = data.user || data.data || null;
        });
      tasks.push(ensureUser);
    }

    if (pid) {
      const getPeriod = fetch(`${API_ORIGIN}/lottery/periods/${encodeURIComponent(pid)}`)
        .then(async (res) => {
          if (!res.ok) throw new Error(`get period HTTP ${res.status}`);
          const data = await res.json();
          result.period = data;
        });
      tasks.push(getPeriod);
    }

    await Promise.all(tasks);

    return NextResponse.json(result, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error?.message || 'Internal error' }, { status: 500 });
  }
}


