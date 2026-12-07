import { NextResponse } from 'next/server';
import * as S from '../../lib/server';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const PIN = process.env.ADMIN_PIN || '1010';
const json = (data, status = 200) => NextResponse.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
const fail = (e) => json({ error: e.message || 'Errore del server' }, e.status || 500);
const NODB = 'Database non collegato: ordini e messaggi non vengono salvati. Collega Upstash Redis al progetto e fai il Redeploy.';
const autorizzato = (request) => request.headers.get('x-admin-pin') === PIN;

export async function GET(request) {
  try {
    const sp = new URL(request.url).searchParams;
    if (sp.get('action') === 'health') return json({ version: S.VERSION, db: await S.dbHealth() });
    if (!autorizzato(request)) return json({ error: 'PIN errato.' }, 401);
    if (sp.get('action') === 'auth') return json({ ok: true });
    if (!S.redis) return json({ error: NODB }, 503);

    if (sp.get('action') === 'config') {
      const c = await S.getConfig();
      return json({ clientUrl: c.clientUrl || process.env.NEXT_PUBLIC_CLIENT_URL || '' });
    }

    if (sp.get('action') === 'products') return json({ products: await S.listProducts() });

    const orderId = sp.get('orderId');
    if (orderId) {
      const o = await S.getOrder(orderId);
      if (!o) return json({ error: 'Ordine non trovato.' }, 404);
      return json({ messages: await S.listMessages(o.id, Number(sp.get('since')) || 0) });
    }

    const ids = ((await S.redis.lrange(S.K.orders, -300, -1)) || []);
    const orders = (await S.loadOrders(ids, S.K.orders)).reverse();
    return json({ orders, devices: await S.countDevices() });
  } catch (e) {
    return fail(e);
  }
}

export async function POST(request) {
  try {
    if (!autorizzato(request)) return json({ error: 'PIN errato.' }, 401);
    if (!S.redis) return json({ error: NODB }, 503);
    const b = await request.json();

    if (b.type === 'message') {
      const o = await S.getOrder(b.orderId);
      if (!o) return json({ error: 'Ordine non trovato.' }, 404);
      return json({ message: await S.addMessage(o, 'distributore', b.text, b.image) }, 201);
    }
    if (b.type === 'product') return json({ product: await S.saveProduct(b.product || {}) });
    if (b.type === 'config') return json(await S.setConfig({ clientUrl: b.clientUrl }));
    return json({ error: 'Richiesta non valida.' }, 400);
  } catch (e) {
    return fail(e);
  }
}

// Cancella subito un ordine (con chat e foto) oppure un prodotto del menu
export async function DELETE(request) {
  try {
    if (!autorizzato(request)) return json({ error: 'PIN errato.' }, 401);
    if (!S.redis) return json({ error: NODB }, 503);
    const sp = new URL(request.url).searchParams;
    if (sp.get('productId')) { await S.deleteProduct(sp.get('productId')); return json({ ok: true }); }
    const id = sp.get('orderId');
    const o = id ? await S.getOrder(id) : null;
    if (o) await S.destroyOrder(o);
    return json({ ok: true });
  } catch (e) {
    return fail(e);
  }
}
