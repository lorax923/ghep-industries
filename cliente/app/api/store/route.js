import { NextResponse } from 'next/server';
import * as S from '../../lib/server';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const json = (data, status = 200) => NextResponse.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
const fail = (e) => json({ error: e.message || 'Errore del server' }, e.status || 500);
const NODB = 'Database non collegato: ordini e messaggi non possono essere salvati. Avvisa il gestore.';

export async function GET(request) {
  try {
    const sp = new URL(request.url).searchParams;
    if (sp.get('action') === 'health') return json({ version: S.VERSION, db: await S.dbHealth() });
    if (!S.redis) return json({ error: NODB }, 503);

    if (sp.get('action') === 'products') return json({ products: await S.listProducts({ soloDisponibili: true }) });

    const clientId = sp.get('clientId');
    if (!S.okId(clientId)) return json({ error: 'Dispositivo non valido.' }, 400);

    const orderId = sp.get('orderId');
    if (orderId) {
      const o = await S.getOrder(orderId);
      if (!o || o.clientId !== clientId) return json({ error: 'Ordine non trovato.' }, 404);
      return json({ messages: await S.listMessages(o.id, Number(sp.get('since')) || 0) });
    }

    const idx = S.K.cl(clientId);
    const ids = (await S.redis.lrange(idx, 0, -1)) || [];
    const orders = (await S.loadOrders(ids, idx)).reverse();
    return json({ orders });
  } catch (e) {
    return fail(e);
  }
}

export async function POST(request) {
  try {
    if (!S.redis) return json({ error: NODB }, 503);
    const b = await request.json();
    if (!S.okId(b.clientId)) return json({ error: 'Dispositivo non valido.' }, 400);

    if (b.type === 'register') return json({ device: await S.registerDevice(b.clientId, b.name) });
    if (b.type === 'order') {
      return json({ order: await S.createOrder({ clientId: b.clientId, name: b.name, items: b.items, note: b.note }) }, 201);
    }
    if (b.type === 'message') {
      const o = await S.getOrder(b.orderId);
      if (!o || o.clientId !== b.clientId) return json({ error: 'Ordine non trovato.' }, 404);
      return json({ message: await S.addMessage(o, 'cliente', b.text, b.image) }, 201);
    }
    return json({ error: 'Richiesta non valida.' }, 400);
  } catch (e) {
    return fail(e);
  }
}
