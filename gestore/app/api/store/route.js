import { NextResponse } from 'next/server';
import { Redis } from '@upstash/redis';

const hasRedis = Boolean(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN);
const redis = hasRedis
  ? new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL,
      token: process.env.UPSTASH_REDIS_REST_TOKEN,
    })
  : null;

const STORE_KEY = 'ghep:store:v5';

// Fallback in memoria se le variabili Redis non sono ancora configurate in locale
let memoryStore = null;

const defaultData = {
  products: [
    {
      id: 'prod-1',
      name: 'Selezione Gold',
      description: 'Qualità premium disponibile in diversi tagli',
      image: '',
      prices: [5, 10, 15, 20, 30, 50],
      available: true,
    },
    {
      id: 'prod-2',
      name: 'Selezione Classic',
      description: 'Prodotto classico sempre disponibile',
      image: '',
      prices: [5, 10, 15, 20],
      available: true,
    },
  ],
  orders: [],
  messages: [],
};

async function readStore() {
  if (redis) {
    let data = await redis.get(STORE_KEY);
    if (!data) {
      data = defaultData;
      await redis.set(STORE_KEY, data);
    }
    return data;
  }
  if (!memoryStore) memoryStore = JSON.parse(JSON.stringify(defaultData));
  return memoryStore;
}

async function writeStore(data) {
  if (redis) {
    await redis.set(STORE_KEY, data);
  } else {
    memoryStore = data;
  }
}

export async function GET() {
  try {
    const data = await readStore();
    return NextResponse.json(data);
  } catch (e) {
    return NextResponse.json(defaultData);
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    let data = await readStore();

    if (body.action === 'update_products') {
      data.products = body.products || [];
    } else if (body.action === 'add_order') {
      data.orders = [body.order, ...(data.orders || [])];
    } else if (body.action === 'update_order_status') {
      data.orders = (data.orders || []).map((o) =>
        o.id === body.orderId ? { ...o, status: body.status } : o
      );
    } else if (body.action === 'delete_order') {
      data.orders = (data.orders || []).filter((o) => o.id !== body.orderId);
    } else if (body.action === 'add_message') {
      data.messages = [...(data.messages || []), body.message];
    } else if (body.action === 'clear_chat') {
      if (body.clientId) {
        data.messages = (data.messages || []).filter((m) => m.clientId !== body.clientId);
      } else {
        data.messages = [];
      }
    } else if (body.action === 'verify_pin') {
      const expected = process.env.ADMIN_PIN || '1010';
      return NextResponse.json({ valid: String(body.pin) === String(expected) });
    }

    await writeStore(data);
    return NextResponse.json({ success: true, data });
  } catch (e) {
    return NextResponse.json({ success: false, error: e.message }, { status: 500 });
  }
}
